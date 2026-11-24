"""在本地构建上执行浏览器回归。--compare-origin 额外对照指定版本的原站。"""

import argparse
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
from functools import reduce
from hashlib import sha256
from importlib.metadata import version
from itertools import product
import json
import math
import os
from operator import add
from pathlib import Path
import platform
import re
import socket
import subprocess
import sys
from tempfile import TemporaryDirectory
import traceback
from urllib.parse import urljoin, urlsplit

from PIL import Image, ImageChops
from playwright.sync_api import Error as PlaywrightError, expect, sync_playwright
import pymupdf


ROOT = Path(__file__).resolve().parents[1]
ONLINE = "https://genai-demo.cn/lifesci-maturity/"
QUESTIONS = tuple(f"item-{dimension}{n}" for dimension in "tdug" for n in range(1, 4))
REDLINES = tuple(f"item-r{n}" for n in range(1, 7))
PRESETS = ([25, 25, 25, 25], [30, 30, 25, 15], [20, 25, 25, 30], [20, 25, 30, 25])
FIXED_CLOCK = datetime(2026, 11, 24, 2, tzinfo=timezone.utc)
SHANGHAI = timezone(timedelta(hours=8))

SNAPSHOT = r"""() => {
    const root = document.getElementById('root');
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    const pseudo = [];
    const get = (node, keys) => Object.fromEntries(keys.map(key => [key, getComputedStyle(node)[key]]));
    while (walker.nextNode()) textNodes.push(walker.currentNode.data);
    for (const node of root.querySelectorAll('*')) {
        if (node.namespaceURI !== 'http://www.w3.org/1999/xhtml') continue;
        for (const selector of ['::before', '::after', '::marker']) {
            const content = getComputedStyle(node, selector).content;
            if (content !== 'none' && content !== 'normal') {
                pseudo.push([node.tagName, node.className, selector, content]);
            }
        }
    }
    return {
        language: document.documentElement.lang,
        location: [location.pathname, location.search, location.hash],
        title: document.title,
        visibleText: root.innerText,
        textNodes,
        controls: Array.from(root.querySelectorAll('button,a,input,select,option,details,summary'), node => ({
            tag: node.tagName, text: node.textContent, className: node.className,
            visible: node.getClientRects().length > 0 && getComputedStyle(node).visibility === 'visible',
            disabled: node.disabled, value: node.value, checked: node.checked,
            selected: node.selected, open: node.open,
            href: node.getAttribute('href'), aria: node.getAttribute('aria-label'),
            ariaPressed: node.getAttribute('aria-pressed'), title: node.title,
        })),
        svg: Array.from(root.querySelectorAll('svg'), node => ({
            markup: node.outerHTML,
            style: get(node, ['display', 'visibility', 'width', 'height', 'color', 'fill', 'stroke', 'strokeWidth']),
        })),
        pseudo,
        geometry: [window.innerWidth, window.innerHeight, window.devicePixelRatio, document.documentElement.scrollWidth,
            document.documentElement.scrollHeight],
    };
}"""

QUESTION_BANK = r"""ids => ids.map(id => {
    const node = document.getElementById(id);
    return {id, title: node.querySelector('.indicator-name,.redline-title').textContent,
        text: node.textContent,
        options: Array.from(node.querySelectorAll('button'), option => option.textContent)};
})"""

FONT_TARGETS = r"""() => {
    const categories = new Map();
    const walker = document.createTreeWalker(document.getElementById('root'), NodeFilter.SHOW_TEXT);
    const target = (node, name, text, isolated) => {
        if (categories.has(name) && (categories.get(name).isolated || !isolated)) return;
        const positions = [];
        for (let element = node; element && element.id !== 'root'; element = element.parentElement) {
            const index = Array.from(element.parentElement.children).indexOf(element) + 1;
            positions.unshift(':nth-child(' + index + ')');
        }
        const css = getComputedStyle(node);
        categories.set(name, {selector: '#root > ' + positions.join(' > '), text, isolated,
            family: css.fontFamily, weight: css.fontWeight, size: css.fontSize, lineHeight: css.lineHeight,
            spacing: css.letterSpacing, variation: css.fontVariationSettings});
    };
    while (walker.nextNode()) {
        const text = walker.currentNode.data;
        const node = walker.currentNode.parentElement;
        if (!text.trim() || !node.getClientRects().length || getComputedStyle(node).visibility !== 'visible') continue;
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        const box = range.getBoundingClientRect();
        if (!box.height || !box.width) continue;
        const weight = Number(getComputedStyle(node).fontWeight) >= 600 ? 'bold' : 'regular';
        const han = /\p{Script=Han}/u.test(text), latin = /[A-Za-z]/.test(text);
        const digits = /[0-9]/.test(text), emoji = /\p{Extended_Pictographic}/u.test(text);
        if (han) target(node, 'Han-' + weight, text, !latin && !digits && !emoji);
        if (latin) target(node, 'Latin-' + weight, text, !han && !digits && !emoji);
        if (digits) target(node, 'Digits-' + weight, text, !han && !latin && !emoji);
        if (emoji) target(node, 'Emoji-' + weight, text, !han && !latin && !digits);
    }
    return Object.fromEntries(categories);
}"""

STORAGE = """async () => ({
    localStorage: Object.entries(localStorage).sort(), sessionStorage: Object.entries(sessionStorage).sort(),
    cookies: document.cookie, indexedDB: await indexedDB.databases(),
    caches: await caches.keys(), serviceWorkers: (await navigator.serviceWorker.getRegistrations()).length,
})"""
EMPTY_STORAGE = {"localStorage": [], "sessionStorage": [], "cookies": "", "indexedDB": [],
                 "caches": [], "serviceWorkers": 0}


def json_write(path, value, *, compact=False):
    """以 UTF-8 保存原样文本和机器可读证据。"""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=None if compact else 2) + "\n", encoding="utf-8")


def value_digest(value):
    """为相等字段生成可重算的 UTF-8 JSON 摘要。"""
    return sha256(json.dumps(value, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()


def build_files(dist):
    """根据本轮构建生成请求路径与指纹，允许开发者修改源码后重新构建。"""
    if not (dist / "index.html").is_file():
        raise FileNotFoundError("缺少 frontend/dist/index.html，请先运行 py Prepare_Local.py。")
    files = []
    for file in sorted(dist.rglob("*")):
        if file.is_file():
            relative = file.relative_to(dist).as_posix()
            url = "/lifesci-maturity/" + ("" if relative == "index.html" else relative)
            files.append({"url": url, "bytes": file.stat().st_size, "sha256": sha256(file.read_bytes()).hexdigest()})
    return files


@contextmanager
def local_service():
    """通过公开脚本启动独占回环服务，验证关闭后监听已释放。"""
    command = [sys.executable, "-X", "utf8", "-B", str(ROOT / "Run_Local.py"), "--no-browser"]
    with subprocess.Popen(command, cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                          encoding="utf-8") as process:
        url = None
        try:
            first_line = process.stdout.readline()
            match = re.search(r"http://127\.0\.0\.1:\d+/lifesci-maturity/", first_line)
            if not match:
                raise RuntimeError(f"本地启动失败：{first_line.strip()}")
            url = match.group()
            yield url, process.pid
        finally:
            if process.poll() is None:
                if os.name == "nt":
                    # Windows 虚拟环境的入口会启动基础解释器子进程，监听端口由子进程持有。
                    # 在入口仍存活时，以本次独占 PID 为根关闭其进程树。
                    taskkill = Path(os.environ["SystemRoot"]) / "System32" / "taskkill.exe"
                    result = subprocess.run(
                        [str(taskkill), "/PID", str(process.pid), "/T", "/F"],
                        capture_output=True,
                        timeout=10,
                    )
                    if result.returncode != 0 and process.poll() is None:
                        raise RuntimeError(f"无法关闭本地验收进程树 PID {process.pid}")
                else:
                    process.terminate()
                process.wait(timeout=10)
            if url:
                with socket.socket() as probe:
                    probe.settimeout(2)
                    assert probe.connect_ex(("127.0.0.1", urlsplit(url).port)) != 0, "验收启动的回环端口未释放"


class Session:
    """隔离浏览器状态，并按当前会话记录真实导航、实体和异常。"""

    def __init__(self, browser, url, lang, viewport, release, *, offline=False):
        """建立固定环境和网络观测，其后由真实入口挂载应用。"""
        self.url = url
        self.lang = lang
        self.origin = urlsplit(url).netloc
        self.release = release
        self.requests = []
        self.responses = []
        self.blocked = []
        self.failures = []
        self.console = []
        self.errors = []
        self.websockets = []
        self.storage_events = []
        self.read_only_notifications = []
        self.context = browser.new_context(viewport={"width": viewport[0], "height": viewport[1]},
                                           device_scale_factor=1, locale="zh-CN", timezone_id="Asia/Shanghai",
                                           service_workers="block", reduced_motion="reduce")
        if offline:
            self.context.route("**/*", self.prevent_external)
            self.context.route_web_socket("**/*", lambda route: route.close())
        self.page = page = self.context.new_page()
        page.set_default_timeout(5000)
        page.set_default_navigation_timeout(15000)
        page.clock.install(time=FIXED_CLOCK)
        self.cdp = self.context.new_cdp_session(page)
        self.cdp.send("Network.enable")
        self.cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
        self.cdp.send("DOM.enable")
        self.cdp.send("CSS.enable")
        self.cdp.send("DOMStorage.enable")
        origin = f"{urlsplit(url).scheme}://{self.origin}"
        self.cdp.send("Storage.trackIndexedDBForOrigin", {"origin": origin})
        self.cdp.send("Storage.trackCacheStorageForOrigin", {"origin": origin})
        for event in ("DOMStorage.domStorageItemAdded", "DOMStorage.domStorageItemRemoved",
                      "DOMStorage.domStorageItemUpdated", "DOMStorage.domStorageItemsCleared",
                      "Storage.indexedDBContentUpdated", "Storage.indexedDBListUpdated",
                      "Storage.cacheStorageContentUpdated", "Storage.cacheStorageListUpdated"):
            self.cdp.on(event, lambda _details, name=event: self.storage_events.append(name))
        self.cdp.on("Network.responseReceived", self.record_response)
        page.on("request", lambda request: self.requests.append({
            "url": request.url, "type": request.resource_type, "method": request.method,
            "hasBody": request.post_data is not None,
        }))
        page.on("requestfailed", lambda request: self.failures.append({"url": request.url, "error": request.failure}))
        page.on("console", lambda message: self.console.append({"type": message.type, "text": message.text,
                                                                "location": message.location}))
        page.on("pageerror", lambda error: self.errors.append(str(error)))
        page.on("websocket", lambda websocket: self.websockets.append(websocket.url))

    def record_response(self, event):
        """记录实际 HTTP 交换，浏览器内置错误图像不属于 HTTP。"""
        response = event["response"]
        if urlsplit(response["url"]).scheme in ("http", "https"):
            self.responses.append({"url": response["url"], "status": response["status"], "mime": response["mimeType"],
                                   "type": event["type"], "fromDiskCache": response.get("fromDiskCache", False),
                                   "fromServiceWorker": response.get("fromServiceWorker", False),
                                   "setsCookie": "set-cookie" in {header.lower() for header in response["headers"]}})

    def prevent_external(self, route):
        """在断网场景允许同一回环端口的请求，其余在发出前中止。"""
        url = urlsplit(route.request.url)
        if url.scheme == "http" and url.netloc == self.origin:
            route.continue_()
        else:
            self.blocked.append(route.request.url)
            route.abort("internetdisconnected")

    def reopen(self):
        """重新导航到干净页面，并对每个受测浏览器会话校对真实资源。"""
        with self.page.expect_response(lambda response: response.request.resource_type == "script") as script:
            with self.page.expect_response(lambda response: response.request.resource_type == "stylesheet") as css:
                entry = self.page.goto(f"{self.url}?lang={self.lang}")
        expect(self.page.locator(".brand-title")).to_be_visible()
        resources = []
        manifest = {urlsplit(row["url"]).path: row for row in self.release}
        for response, mime_types in ((entry, {"text/html"}), (script.value, {"text/javascript", "application/javascript"}),
                                     (css.value, {"text/css"})):
            assert response is not None and response.status == 200, f"资源响应异常：{response}"
            path = urlsplit(response.url).path
            assert urlsplit(response.url).netloc == self.origin, f"资源来自不同主机：{response.url}"
            content_type = response.headers["content-type"].split(";", 1)[0]
            assert content_type in mime_types, f"资源 MIME 不匹配：{response.url} {content_type}"
            body = response.body()
            checksum = sha256(body).hexdigest()
            assert checksum == manifest[path]["sha256"] and len(body) == manifest[path]["bytes"], response.url
            resources.append({"url": response.url, "sha256": checksum, "mime": content_type, "bytes": len(body)})
        return resources

    def settle(self):
        """等待字体、悬停过渡和发布逻辑内 240 ms 的雷达动画结束。"""
        self.page.mouse.move(0, 0)
        self.page.evaluate("""async () => {
            await document.fonts.ready;
            // 让悬停样式离开，等实际 CSS 过渡结束再读取 SVG 的计算色值。
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            const finite = document.getAnimations().filter(animation => animation.effect.getTiming().iterations !== Infinity);
            await Promise.allSettled(finite.map(animation => animation.finished));
        }""")
        if self.page.locator(".radar-svg").count():
            self.page.clock.run_for(256)
            self.page.evaluate("new Promise(resolve => requestAnimationFrame(resolve))")

    def snapshot(self):
        """保存可见文本、原始文本节点、控件状态和内联 SVG 的文档顺序。"""
        self.settle()
        return self.page.evaluate(SNAPSHOT)

    def fonts(self):
        """记录代表字形元素的实际平台字脸及对应 CSS 排印设置。"""
        targets = self.page.evaluate(FONT_TARGETS)
        root = self.cdp.send("DOM.getDocument", {"depth": 0})["root"]["nodeId"]
        for row in targets.values():
            node = self.cdp.send("DOM.querySelector", {"nodeId": root, "selector": row["selector"]})["nodeId"]
            used = self.cdp.send("CSS.getPlatformFontsForNode", {"nodeId": node})["fonts"]
            row["actual"] = sorted(used, key=lambda font: (font["familyName"], font["postScriptName"]))
        return targets

    def storage(self):
        """记录当前应用源的持久化和会话存储状态。"""
        start = len(self.storage_events)
        state = self.page.evaluate(STORAGE)
        self.page.evaluate("new Promise(resolve => requestAnimationFrame(resolve))")
        end = len(self.storage_events)
        # 对照实验表明首次只读列举会启动空库目录，触发一次列表通知。
        # 只识别查询期间、列表仍为空的一次初始化通知。所有内容/后续列表事件仍参与断言。
        initial_notice = "Storage.indexedDBListUpdated"
        observed = self.storage_events[start:end]
        if not self.read_only_notifications and observed.count(initial_notice) == 1 and state["indexedDB"] == []:
            self.read_only_notifications.append(start + observed.index(initial_notice))
        assert state == EMPTY_STORAGE, {"observedStorage": state}
        return state

    def network(self):
        """确认公开页面只发出允许的无答卷 GET 请求，并留下全部观察结果。"""
        permitted = {urlsplit(row["url"]).path for row in self.release} | {"/favicon.ico"}
        unexpected = [row for row in self.requests if row["method"] != "GET" or row["hasBody"]
                      or urlsplit(row["url"]).netloc != self.origin
                      or urlsplit(row["url"]).path not in permitted
                      or urlsplit(row["url"]).query not in ("", "lang=zh", "lang=en")]
        unexpected_responses = [row for row in self.responses if (row["status"] >= 400 or row["fromDiskCache"]
                                or row["fromServiceWorker"] or row["setsCookie"])]
        storage_writes = [event for index, event in enumerate(self.storage_events) if index not in self.read_only_notifications]
        return {"requests": self.requests.copy(), "responses": self.responses.copy(), "blocked": self.blocked.copy(),
                "requestFailures": self.failures.copy(), "pageErrors": self.errors.copy(), "console": self.console.copy(),
                "websockets": self.websockets.copy(), "storageEvents": self.storage_events.copy(), "storageWrites": storage_writes,
                "readOnlyStorageEventIndices": self.read_only_notifications.copy(), "unexpectedRequests": unexpected,
                "unexpectedResponses": unexpected_responses}


def step(page, index):
    """由侧重用户流程的步骤导航进入问卷、诊断或模拟。"""
    target = page.locator(".step-nav-btn").nth(index)
    target.click()
    expect(target).to_have_class(re.compile(r"\bactive\b"))


def change_language(page, lang):
    """点击真实语言按钮并确认 URL 和文档语种。"""
    pressed = "EN" if lang == "en" else "中文"
    page.get_by_role("button", name=pressed, exact=True).click()
    expect(page.locator("html")).to_have_attribute("lang", "en" if lang == "en" else "zh-CN")
    assert urlsplit(page.url).query == f"lang={lang}", page.url


def expand(page):
    """从分模块页切换到完整问卷视图。"""
    toggle = page.locator(".view-toggle-btn")
    if "expanded" not in (toggle.get_attribute("class") or ""):
        toggle.click()
    expect(page.locator(".indicator-card:visible")).to_have_count(12)
    expect(page.locator(".redline-item:visible")).to_have_count(6)


def select_preset(page, index, raw_weights):
    """通过用户点击和原生键盘修改权重，验证 React 已接收输入。"""
    page.locator(".subsector-pill").nth(index).click()
    if index != 4:
        return
    sliders = page.locator("input[type=range]")
    expect(sliders).to_have_count(4)
    for i, weight in enumerate(raw_weights):
        slider = sliders.nth(i)
        current = int(slider.input_value())
        direction = "ArrowRight" if weight > current else "ArrowLeft"
        for _ in range(abs(weight - current) // 5):
            slider.press(direction)
        expect(slider).to_have_value(str(weight))


def answer(page, levels, governance):
    """逐题从真实按钮作答，以 DOM 分类确认采纳 12 项等级和 6 项红线。"""
    for question, level in zip(QUESTIONS, levels, strict=True):
        if level is not None:
            card = page.locator(f"#{question}")
            card.locator("button.level-option").nth(level - 1).click()
            expect(card).not_to_have_class(re.compile(r"\bcard-unanswered\b"))
    for item, value in zip(REDLINES, governance, strict=True):
        if value is not None:
            card = page.locator(f"#{item}")
            card.locator("button.yn-btn").nth(0 if value else 1).click()
            expect(card).not_to_have_class(re.compile(r"\bstatus-unanswered\b"))


def choose_profile(page, index):
    """从演示折叠区公开加载指定预设画像。"""
    if page.locator(".demo-drawer").get_attribute("open") is None:
        page.locator(".demo-drawer-summary").click()
    page.locator(".demo-chip-btn").nth(index).click()
    expect(page.locator(".step-nav-btn").first).to_contain_text("18/18")


def js_fixed(value, digits):
    """按发布算法的二进制小数和 JavaScript toFixed 的中点规则取舍。"""
    return float(Decimal.from_float(value).quantize(Decimal(10) ** -digits, rounding=ROUND_HALF_UP))


def expected_score(levels, weights, no_count):
    """从发布计算逻辑推导应显示的总分、指数、名义与有效阶段。"""
    dimension = [js_fixed(sum(levels[i:i + 3]) / 3, 1) for i in range(0, 12, 3)]
    normal = [js_fixed(weight / sum(weights) * 100, 1) for weight in weights[:3]]
    # 发布 JS 逐项相加，Python 3.14 的补偿求和会改变浮点中点两侧的舍入结果。
    normal.append(js_fixed(100.0 - reduce(add, normal, 0.0), 1))
    weighted = reduce(add, (avg * weight / 100 for avg, weight in zip(dimension, normal, strict=True)), 0.0)
    score = js_fixed(js_fixed(weighted, 2) * 12, 1)
    index = min(100, max(0, math.floor((score - 12) / 48 * 100 + 0.5)))
    rounded = math.floor(score + 0.5)
    stage = next(i for i, ceiling in enumerate((20, 32, 44, 54, 60), start=1) if rounded <= ceiling)
    return {"score": score, "index": index, "nominalStage": stage, "effectiveStage": 2 if stage >= 3 and no_count >= 2 else stage,
            "noCount": no_count, "dimension": dimension, "weights": normal}


def assert_result(page, expected):
    """把数值预期与诊断页面的用户可见输出直接对照。"""
    expect(page.locator(".step-nav-btn").first).to_contain_text("18/18")
    score = page.locator(".total-score-val").inner_text()
    assert float(score) == expected["score"], {"visible": score, "expected": expected}
    expect(page.locator(".avg-score-pill")).to_contain_text(f"{expected['index']}/100")
    expect(page.locator(".stage-badge").first).to_contain_text(f"L{expected['effectiveStage']}")
    if "dimension" in expected:
        dimension = [float(text.split("/", 1)[0]) for text in page.locator(".dim-bar-val").all_inner_texts()]
        weights = [float(text.rstrip("%")) for text in page.locator(".dim-w-mini").all_inner_texts()]
        assert (dimension, weights) == (expected["dimension"], expected["weights"]), (dimension, weights, expected)
    banner = page.locator(".gov-gate-desc")
    if expected["nominalStage"] != expected["effectiveStage"]:
        expect(banner).to_contain_text(f"L{expected['nominalStage']}")
        expect(banner).to_contain_text(str(expected["noCount"]))
    else:
        expect(banner).to_have_count(0)


def capture(session, *, fonts=False):
    """以一组可独立比较的字段记录当前页面证据。"""
    current = session.snapshot()
    if fonts:
        current["fonts"] = session.fonts()
    return current


def screenshot(session, output):
    """以相同视口顶部状态保存 PNG，避免鼠标悬停造成虚假差异。"""
    session.settle()
    session.page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
    session.page.screenshot(path=output, animations="disabled", caret="hide", scale="css")


def pixels(left, right):
    """以逐像素 RGB 比较计算不同像素数量和最紧边界。"""
    if left.size != right.size:
        return {"sizeMismatch": [left.size, right.size]}
    red, green, blue = ImageChops.difference(left, right).split()
    mask = ImageChops.lighter(ImageChops.lighter(red, green), blue)
    return {"differentPixels": left.width * left.height - mask.histogram()[0], "bbox": mask.getbbox(), "size": left.size}


def png_cmp(left, right):
    """打开实际 PNG 并验证解码后像素。"""
    with Image.open(left) as a, Image.open(right) as b:
        return pixels(a.convert("RGB"), b.convert("RGB"))


def print_report(session, output):
    """保存相同诊断状态的 A4 PDF，再真实点击应用打印按钮。"""
    page = session.page
    step(page, 1)
    page.emulate_media(media="print")
    fonts = session.fonts()
    print_snapshot = session.snapshot()
    page.emulate_media(media="screen")
    page.evaluate("""() => {
        window.printAudit = [];
        for (const event of ['beforeprint', 'afterprint']) {
            window.addEventListener(event, () => window.printAudit.push(event));
        }
        const print = window.print;
        window.print = function() {
            window.printAudit.push('window.print');
            return print.call(window);
        };
    }""")
    page.pdf(path=output, format="A4", scale=1, print_background=True, display_header_footer=False,
             margin={"top": "0mm", "bottom": "0mm", "left": "0mm", "right": "0mm"})
    events = page.evaluate("window.printAudit")
    assert events == ["beforeprint", "afterprint"], events
    step(page, 2)
    page.locator(".btn-header-primary").click()
    page.wait_for_function("window.printAudit.filter(event => event === 'beforeprint').length === 2")
    expect(page.locator(".step-nav-btn").nth(1)).to_have_class(re.compile(r"\bactive\b"))
    return {"nativeEvents": page.evaluate("window.printAudit"), "printSnapshot": print_snapshot, "printFonts": fonts}


def compare_pdf(online, local):
    """逐页比对有效文字、页面边界和 120 DPI 的所有内容像素。"""
    with pymupdf.open(online) as source, pymupdf.open(local) as copy:
        pages = []
        for origin_page, local_page in zip(source, copy):
            source_image = origin_page.get_pixmap(dpi=120)
            local_image = local_page.get_pixmap(dpi=120)
            a = Image.frombytes("RGB", (source_image.width, source_image.height), source_image.samples)
            b = Image.frombytes("RGB", (local_image.width, local_image.height), local_image.samples)
            pages.append({"number": origin_page.number + 1, "textEqual": origin_page.get_text() == local_page.get_text(),
                          "textSha256": [value_digest(origin_page.get_text()), value_digest(local_page.get_text())],
                          "boxEqual": origin_page.rect == local_page.rect, "pixels": pixels(a, b),
                          "drawings": [len(origin_page.get_drawings()), len(local_page.get_drawings())]})
        equal = len(source) > 0 and len(source) == len(copy) and all(
            p["textEqual"] and p["boxEqual"] and p["pixels"].get("differentPixels") == 0 and p["drawings"][0] == p["drawings"][1]
            for p in pages)
        return {"passed": equal, "pageCounts": [len(source), len(copy)], "pages": pages}


def clear_toast(page):
    """记录用户通知并推进原站已定义的 2.6 秒关闭计时器。"""
    toast = page.locator(".toast")
    expect(toast).to_be_visible()
    message = toast.text_content()
    page.clock.fast_forward(2700)
    expect(toast).to_have_count(0)
    return message


def department_journey(session, selected=None, *, full=False):
    """通过表格和下拉选择真实测试部门联动、权重、更改和复原。"""
    page = session.page
    step(page, 2)
    table = page.locator(".matrix-table tbody tr")
    expect(table).to_have_count(6)
    overlay = page.locator("#deptOverlaySelect")
    defaults = table.locator("input[type=number]").evaluate_all("nodes => nodes.map(node => [node.value, node.disabled])")
    evidence = {"default": capture(session, fonts=full)}
    if full:
        evidence["allOverlays"] = []
        evidence["departmentToggles"] = []
        for i in range(6):
            row = table.nth(i)
            check = row.locator("input[type=checkbox]")
            weight = row.locator("input[type=number]")
            expect(check).to_be_checked()
            overlay.select_option(index=i + 1)
            evidence["allOverlays"].append(capture(session))
            row.locator("td").last.click()
            expect(overlay).to_have_value("")
            row.locator("td").last.click()
            assert overlay.input_value(), "点击部门行未打开叠加"
            weight.press("ArrowUp")
            expect(weight).to_have_value(str(int(defaults[i][0]) + 5))
            changed = capture(session)
            check.uncheck()
            expect(weight).to_be_disabled()
            disabled = capture(session)
            check.check()
            expect(weight).to_be_enabled()
            evidence["departmentToggles"].append({"weightChanged": changed, "deselected": disabled})
        for checkbox in table.locator("input[type=checkbox]").all():
            if checkbox.is_enabled() and checkbox.is_checked():
                checkbox.uncheck()
        evidence["minimumSelection"] = capture(session)
        page.locator("main button.view-toggle-btn").click()
        expect(table.locator("input[type=checkbox]:checked")).to_have_count(6)
        assert table.locator("input[type=number]").evaluate_all("nodes => nodes.map(node => [node.value, node.disabled])") == defaults
        evidence["reset"] = capture(session)
    if selected is not None:
        for i in reversed(range(6)):
            if i not in selected:
                table.nth(i).locator("input[type=checkbox]").uncheck()
        if selected:
            # 原公开控件仅显示当前启用的部门，取表格对应的可用选项。
            overlay.select_option(index=1)
        assert table.locator("input[type=checkbox]:checked").count() == len(selected)
        evidence["selected"] = capture(session, fonts=True)
    return evidence


def question_journey(session):
    """覆盖完整逐题清单、分模块导航、0/17/18、答题改选和刷新。"""
    page = session.page
    start = session.storage()
    result = {"initial": capture(session, fonts=True)}
    expect(page.locator(".step-nav-btn").first).to_contain_text("0/18")
    expect(page.locator(".btn-nav:visible").first).to_be_disabled()
    for module in range(4):
        page.locator(".btn-nav.primary:visible").click()
        expect(page.locator(".tab-btn").nth(module + 1)).to_have_class(re.compile(r"\bactive\b"))
        result[f"module-{module + 2}"] = capture(session)
    page.locator(".btn-nav:visible").first.click()
    expect(page.locator(".tab-btn").nth(3)).to_have_class(re.compile(r"\bactive\b"))
    page.locator(".tab-btn").first.click()
    expand(page)
    bank = page.evaluate(QUESTION_BANK, list(QUESTIONS + REDLINES))
    assert len(bank) == 18 and [len(row["options"]) for row in bank] == [5] * 12 + [2] * 6
    result["bank"] = bank
    result["expanded"] = capture(session, fonts=True)
    page.locator(".view-toggle-btn").click()
    expect(page.locator(".indicator-card:visible")).to_have_count(3)
    step(page, 1)
    expect(page.locator(".missing-chip-btn")).to_have_count(18)
    expect(page.locator(".btn-header-primary")).to_have_count(0)
    result["missing18"] = capture(session)
    page.locator(".missing-chip-btn").first.click()
    expect(page.locator(".step-nav-btn").first).to_have_class(re.compile(r"\bactive\b"))
    step(page, 2)
    expect(page.locator(".matrix-table tbody tr")).to_have_count(6)
    result["emptySimulation"] = capture(session, fonts=True)
    step(page, 0)
    expand(page)
    levels = [1, 4, 2, 5, 2, 3, 4, 2, 3, 2, 5, 4]
    governance = [True, False, True, True, False, True]
    answer(page, levels, [*governance[:5], None])
    expect(page.locator(".step-nav-btn").first).to_contain_text("17/18")
    step(page, 1)
    result["missing1"] = capture(session)
    expect(page.locator(".missing-chip-btn")).to_have_count(1)
    page.locator("main .btn-cta-report").click()
    expect(page.locator(".step-nav-btn").first).to_have_class(re.compile(r"\bactive\b"))
    expect(page.locator("#item-r6")).to_be_visible()
    page.locator("#item-r6 .yn-btn").first.click()
    expect(page.locator(".step-nav-btn").first).to_contain_text("18/18")
    page.locator("#section-redline .btn-cta-report").click()
    assert_result(page, expected_score(levels, PRESETS[0], governance.count(False)))
    result["manuallyCompleted"] = capture(session, fonts=True)
    page.locator("main .btn-nav").first.click()
    expect(page.locator(".step-nav-btn").first).to_have_class(re.compile(r"\bactive\b"))
    if page.locator("#item-t1").is_hidden():
        expand(page)
    page.locator("#item-t1 .level-option").last.click()
    levels[0] = 5
    step(page, 1)
    assert_result(page, expected_score(levels, PRESETS[0], governance.count(False)))
    result["changedAnswer"] = capture(session)
    language = "en" if session.lang == "zh" else "zh"
    change_language(page, language)
    assert_result(page, expected_score(levels, PRESETS[0], governance.count(False)))
    result["languageSwitch"] = capture(session, fonts=True)
    step(page, 2)
    overlay = page.locator("#deptOverlaySelect")
    overlay.select_option(index=3)
    step(page, 1)
    assert_result(page, expected_score(levels, PRESETS[0], governance.count(False)))
    result["overlayDiagnostic"] = capture(session)
    change_language(page, session.lang)
    reset_label = "清空重测" if session.lang == "zh" else "Reset All"
    page.get_by_role("button", name=reset_label, exact=True).click()
    expect(page.locator(".step-nav-btn").first).to_contain_text("0/18")
    result["resetToast"] = clear_toast(page)
    result["reset"] = capture(session)
    expand(page)
    answer(page, [2, *([None] * 11)], [None] * 6)
    change_language(page, language)
    expect(page.locator(".step-nav-btn").first).to_contain_text("1/18")
    page.reload()
    expect(page.locator(".step-nav-btn").first).to_contain_text("0/18")
    assert urlsplit(page.url).query == f"lang={language}"
    result["refreshed"] = capture(session)
    result["storage"] = {"initial": start, "final": session.storage()}
    assert result["storage"]["initial"] == result["storage"]["final"], "问卷流程存在存储增量"
    return result


def score_case(session, sample):
    """从空白问卷加载真实输入，验证预设和自定义权重受到应用处理。"""
    page = session.page
    initial = session.storage()
    preset = sample.get("preset", 0)
    evidence = {}
    select_preset(page, preset, sample.get("weights"))
    if "profile" in sample:
        choose_profile(page, sample["profile"])
        evidence["loadToast"] = clear_toast(page)
    else:
        expand(page)
        answer(page, sample["levels"], sample["governance"])
    step(page, 1)
    if "levels" in sample:
        weights = sample["weights"] if preset == 4 else PRESETS[preset]
        expected = expected_score(sample["levels"], weights, sample["governance"].count(False))
        assert_result(page, expected)
        evidence["expected"] = expected
    if "knownExpected" in sample:
        assert_result(page, sample["knownExpected"])
        evidence["expected"] = sample["knownExpected"]
    for text in sample.get("expect", []):
        expect(page.locator("main")).to_contain_text(text)
    evidence["diagnosis"] = capture(session, fonts=bool(sample.get("fonts") or sample.get("print")))
    if sample.get("presetJourney"):
        evidence["presets"] = []
        for index, weights in enumerate([*PRESETS, [15, 30, 25, 35]]):
            select_preset(page, index, weights)
            expected = expected_score(sample["levels"], weights, sample["governance"].count(False))
            assert_result(page, expected)
            evidence["presets"].append({"expected": expected, "result": capture(session)})
    if sample.get("simulation") or "department" in sample:
        evidence["simulation"] = department_journey(session, sample.get("department"), full=sample.get("simulation") == "full")
        if "knownExpected" in sample:
            for value in ("40.8", "25.8", "15.0"):
                expect(page.locator("main")).to_contain_text(value)
        step(page, 1)
        if "expected" in evidence:
            assert_result(page, evidence["presets"][-1]["expected"] if "presets" in evidence else evidence["expected"])
        evidence["diagnosisAfterSimulation"] = capture(session)
    evidence["storage"] = {"initial": initial, "final": session.storage()}
    assert evidence["storage"]["initial"] == evidence["storage"]["final"], "诊断流程存在存储增量"
    return evidence


def threshold_samples():
    """从可输入的 12 题组合中挑选四个进阶阈值两侧最邻近的样本。"""
    patterns = sorted(set(tuple(sorted(values)) for values in product(range(1, 6), repeat=3)))
    by_total = {sum(pattern): pattern for pattern in reversed(patterns)}
    by_score = {}
    for totals in product(by_total, repeat=4):
        values = [level for total in totals for level in by_total[total]]
        score = expected_score(values, PRESETS[0], 0)["score"]
        by_score.setdefault(score, values)
    cases = []
    for edge in (20.5, 32.5, 44.5, 54.5):
        low = max(score for score in by_score if score < edge)
        high = min(score for score in by_score if score >= edge)
        for name, score in (("below", low), ("above", high)):
            cases.append({"id": f"threshold-{edge}-{name}", "levels": by_score[score], "governance": [True] * 6})
    return cases


def matrix_samples():
    """提供互补的画像、治理、部门和边界场景，避免全部验证依附同一预设。"""
    cases = []
    for lang in ("zh", "en"):
        for index in range(6):
            cases.append({"id": f"{lang}-profile-{index + 1}", "lang": lang, "profile": index})
    for profile in cases:
        if profile["profile"] == 1:
            profile.update({"print": True, "simulation": "default", "fonts": True, "expect": ["44/100"]})
            profile["knownExpected"] = {"score": 33, "index": 44, "nominalStage": 3, "effectiveStage": 2, "noCount": 3}
            if profile["lang"] == "zh":
                profile["expect"].extend(["名义得分为 L3", "因 3 项治理红线为“否”", "有效成熟度建议按 L2"])
    for level in (1, 3, 5):
        cases.append({"id": f"uniform-L{level}", "levels": [level] * 12, "governance": [True] * 6})
    for failures in ((0,), (0, 1), (4, 5), (0, 1, 2), (0, 1, 2, 3, 4, 5)):
        values = [i not in failures for i in range(6)]
        cases.append({"id": "governance-no-" + "-".join(str(i + 1) for i in failures), "levels": [5] * 12, "governance": values})
    cases.extend(threshold_samples())
    cases.append({"id": "mixed-weights-and-departments", "levels": [3, 5, 4, 2, 2, 4, 5, 4, 4, 2, 3, 1],
                  "governance": [True, True, False, False, True, True], "presetJourney": True, "simulation": "full", "fonts": True})
    return cases


def read_samples(path):
    """加载独立样本并在启动浏览器前校验公开控件可输入的边界。"""
    samples = json.loads(path.read_text(encoding="utf-8-sig"))
    if not isinstance(samples, list) or not samples:
        raise ValueError("独立样本必须是非空 JSON 数组")
    ids = set()
    for sample in samples:
        key = sample.get("id", "")
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*", key) or key in ids:
            raise ValueError(f"无效或重复的样本 ID：{key!r}")
        ids.add(key)
        if sample.get("lang", "zh") not in ("zh", "en"):
            raise ValueError(f"无效语言：{key}")
        preset = sample.get("preset", 0)
        if type(preset) is not int or preset not in range(5):
            raise ValueError(f"无效分型：{key}")
        if preset == 4 and (len(sample.get("weights", [])) != 4 or
                            any(type(weight) is not int or weight not in range(5, 61, 5) for weight in sample["weights"])):
            raise ValueError(f"自定义权重必须为四个 5 至 60 之间的 5 的倍数：{key}")
        if len(sample.get("levels", [])) != 12 or any(type(level) is not int or level not in range(1, 6) for level in sample["levels"]):
            raise ValueError(f"等级必须为 12 个 1 至 5 之间的整数：{key}")
        if len(sample.get("governance", [])) != 6 or any(type(value) is not bool for value in sample["governance"]):
            raise ValueError(f"红线必须为六个布尔值：{key}")
        selected = sample.get("department")
        if selected is not None and (not selected or len(selected) != len(set(selected)) or
                                     any(type(i) is not int or i not in range(6) for i in selected)):
            raise ValueError(f"选中部门必须为非空且无重复的 0 至 5 序号：{key}")
        viewport = sample.get("viewport", [1440, 900])
        if len(viewport) != 2 or any(type(value) is not int or value <= 0 for value in viewport):
            raise ValueError(f"视口必须为两个正整数：{key}")
        sample.update({"print": True, "screenshot": True, "simulation": "default", "fonts": True})
    return samples


def network_ok(evidence):
    """断言应用用例期间没有页面错误、异常请求、写操作和外部连接。"""
    keys = ("blocked", "requestFailures", "pageErrors", "websockets", "storageWrites", "unexpectedRequests", "unexpectedResponses")
    return all(not evidence[key] for key in keys) and not any(row["type"] == "error" for row in evidence["console"])


def compare_states(source, local, path=""):
    """为首批字面或结构差异保留可定位的字段路径。"""
    if isinstance(source, dict) and isinstance(local, dict):
        issues = []
        for key in sorted(source.keys() | local.keys()):
            field = f"{path}/{key}"
            if key not in source or key not in local:
                issues.append({"field": field, "missingIn": "online" if key not in source else "local"})
            else:
                issues.extend(compare_states(source[key], local[key], field))
            if len(issues) >= 30:
                break
        return issues
    if isinstance(source, list) and isinstance(local, list):
        issues = []
        if len(source) != len(local):
            issues.append({"field": path, "length": [len(source), len(local)]})
        for index, (origin_value, local_value) in enumerate(zip(source, local)):
            issues.extend(compare_states(origin_value, local_value, f"{path}/{index}"))
            if len(issues) >= 30:
                break
        return issues
    if type(source) is type(local) and source == local:
        return []
    if isinstance(source, str) and isinstance(local, str):
        offset = next((i for i, (a, b) in enumerate(zip(source, local)) if a != b), min(len(source), len(local)))
        start = max(0, offset - 60)
        end = offset + 160
        return [{"field": path, "codepointOffset": offset, "online": repr(source[start:end]), "local": repr(local[start:end])}]
    return [{"field": path, "online": repr(source)[:300], "local": repr(local)[:300]}]


def trace_portal(session, follow_external):
    """检查双语门户路由，仅在显式联网对照时跳转到外站。"""
    page = session.page
    portal = page.locator("a.portal-back-pill")
    path = "/en/" if session.lang == "en" else "/"
    expect(portal).to_have_attribute("href", path)
    destination = urljoin(ONLINE, path)
    assert urlsplit(session.url).hostname == "127.0.0.1"
    favicon = page.request.get(urljoin(session.url, "/favicon.ico"))
    assert favicon.status == 204 and not favicon.body()
    if not follow_external:
        redirect = page.request.get(urljoin(session.url, path), max_redirects=0)
        assert redirect.status == 302 and redirect.headers["location"] == destination
        return {"anchor": path, "location": destination, "redirectStatus": redirect.status}
    with page.expect_response(lambda response: response.status == 302 and urlsplit(response.url).path == path) as redirect:
        with page.expect_response(lambda response: response.url == destination and response.request.is_navigation_request()) as reached:
            portal.click(no_wait_after=True)
    assert redirect.value.headers["location"] == destination
    page.wait_for_url(destination, wait_until="commit")
    assert reached.value.status == 200
    return {"anchor": path, "location": destination, "redirectStatus": redirect.value.status,
            "finalUrl": page.url, "finalStatus": reached.value.status,
            "localFaviconStatus": favicon.status, "localFaviconBytes": len(favicon.body())}


def run_case(browser, url, side, sample, folder, release, *, offline=False, follow_portal=False):
    """执行单站用例并确保证据及失败现场在上下文关闭前写出。"""
    folder.mkdir(parents=True, exist_ok=True)
    session = Session(browser, url, sample.get("lang", "zh"), sample.get("viewport", [1440, 900]), release, offline=offline)
    evidence = {"site": side, "input": sample}
    try:
        evidence["resources"] = session.reopen()
        if sample.get("questionJourney"):
            evidence["states"] = question_journey(session)
        elif sample.get("portal"):
            evidence["states"] = {"anchor": session.page.locator("a.portal-back-pill").get_attribute("href")}
        else:
            evidence["states"] = score_case(session, sample)
        if sample.get("screenshot"):
            screenshot(session, folder / f"{side}-diagnosis.png")
            step(session.page, 2)
            screenshot(session, folder / f"{side}-simulation.png")
        if sample.get("print"):
            evidence["states"]["print"] = print_report(session, folder / f"{side}-diagnosis.pdf")
        evidence["network"] = session.network()
        assert network_ok(evidence["network"]), "网络、控制台或缓存断言未通过，详见证据"
        if sample.get("portal") and side == "local":
            evidence["portal"] = trace_portal(session, follow_portal)
        evidence["passed"] = True
    except Exception as error:
        evidence["passed"] = False
        evidence["error"] = str(error)
        evidence["traceback"] = traceback.format_exc()
        evidence.setdefault("network", session.network())
        try:
            screenshot(session, folder / f"{side}-error.png")
        except PlaywrightError:
            pass
        print(f"  {side} 失败 {error}", flush=True)
    finally:
        session.context.close()
        json_write(folder / f"{side}.json", evidence, compact=True)
    return evidence


def pair(browser, local_url, sample, folder, local_release, origin_release):
    """同一组输入在真实 HTTPS 与本机回环各运行一次，再成对比对。"""
    origin = run_case(browser, ONLINE, "online", sample, folder, origin_release)
    local = run_case(browser, local_url, "local", sample, folder, local_release, follow_portal=True)
    result = {"id": sample["id"], "input": sample, "onlinePassed": origin["passed"], "localPassed": local["passed"],
              "differences": [], "stateHashes": {}}
    if origin["passed"] and local["passed"]:
        result["differences"] = compare_states(origin["states"], local["states"])
        for key in sorted(origin["states"].keys() | local["states"].keys()):
            result["stateHashes"][key] = [value_digest(side["states"][key]) if key in side["states"] else None
                                          for side in (origin, local)]
        if sample.get("print"):
            result["pdf"] = compare_pdf(folder / "online-diagnosis.pdf", folder / "local-diagnosis.pdf")
        if sample.get("screenshot"):
            result["screenshots"] = {}
            for state in ("diagnosis", "simulation"):
                diff = png_cmp(folder / f"online-{state}.png", folder / f"local-{state}.png")
                result["screenshots"][state] = diff
    result["passed"] = (origin["passed"] and local["passed"] and not result["differences"]
                        and all(source == copy for source, copy in result["stateHashes"].values())
                        and result.get("pdf", {}).get("passed", True)
                        and all(diff.get("differentPixels") == 0 for diff in result.get("screenshots", {}).values()))
    json_write(folder / "comparison.json", result)
    return result


def launch(playwright, executable, *, offline=False):
    """使用已安装 Chrome，断网测试额外使用空代理覆盖浏览器背景请求。"""
    options = {"channel": "chrome"} if executable is None else {"executable_path": str(executable)}
    if offline:
        options["args"] = ["--proxy-server=http://127.0.0.1:1", "--proxy-bypass-list=127.0.0.1;localhost",
                           "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost"]
    return playwright.chromium.launch(**options)


def offline_run(playwright, executable, local_url, folder, release):
    """在新 Chrome 进程从冷缓存重放三步、存储和实际打印。"""
    folder.mkdir(parents=True, exist_ok=True)
    with launch(playwright, executable, offline=True) as browser:
        guard = Session(browser, local_url, "zh", [1440, 900], release, offline=True)
        try:
            guard.page.goto(ONLINE, timeout=5000)
        except PlaywrightError:
            pass
        else:
            raise AssertionError("断网控制未阻断原站导航")
        finally:
            json_write(folder / "external-negative-control.json", guard.network())
            guard.context.close()
        assert guard.blocked == [ONLINE], guard.blocked
        sample = {"id": "offline-cold", "lang": "zh", "levels": [3, 5, 4, 2, 2, 4, 5, 4, 4, 2, 3, 1],
                  "governance": [True, True, False, False, True, True], "simulation": "default", "print": True}
        evidence = run_case(browser, local_url, "offline", sample, folder, release, offline=True)
        return {"id": sample["id"], "passed": evidence["passed"], "externalNegativeControl": guard.blocked,
                "noDiskCacheOrServiceWorker": not evidence.get("network", {}).get("unexpectedResponses")}


@contextmanager
def isolated_browser_temp():
    """把当次 Chrome 与 Playwright 临时目录置于项目并在退出后回收。"""
    with TemporaryDirectory(prefix=".lifesci-browser-", dir=ROOT) as directory:
        keys = ("TEMP", "TMP", "TMPDIR")
        old = {key: os.environ.get(key) for key in keys}
        try:
            for key in keys:
                os.environ[key] = directory
            yield directory
        finally:
            for key, value in old.items():
                if value is None:
                    os.environ.pop(key, None)
                else:
                    os.environ[key] = value


def main():
    """解析验收范围，启动真实入口并按新鲜执行结果生成退出状态。"""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--suite", choices=("matrix", "independent"), default="matrix")
    parser.add_argument("--sample", type=Path, help="独立样本 JSON 数组")
    parser.add_argument("--out", type=Path, required=True, help="项目内新证据目录")
    parser.add_argument("--case", action="append", help="按 ID 仅重跑相关用例，可重复使用")
    parser.add_argument("--chrome", type=Path, help="可选的 Chrome 可执行文件路径")
    parser.add_argument("--compare-origin", action="store_true", help="联网与固定版本原站做完整状态对照")
    args = parser.parse_args()
    output = args.out.resolve()
    if not output.is_relative_to(ROOT) or output.exists():
        parser.error("--out 必须是项目内尚未存在的目录")
    if args.suite == "independent" and args.sample is None:
        parser.error("独立验收需指定 --sample")
    release = build_files(ROOT / "frontend" / "dist")
    origin_release = None
    if args.compare_origin:
        origin_release = json.loads((ROOT / "tools" / "samples" / "origin-files.json").read_text(encoding="utf-8"))
    if args.suite == "independent":
        samples = read_samples(args.sample)
    else:
        samples = [{"id": f"{lang}-questionnaire", "lang": lang, "questionJourney": True} for lang in ("zh", "en")]
        samples += [{"id": f"{lang}-portal", "lang": lang, "portal": True} for lang in ("zh", "en")]
        samples += matrix_samples()
    run_offline = args.suite == "matrix" and (not args.case or "offline-cold" in args.case)
    if args.case:
        names = {sample["id"] for sample in samples} | ({"offline-cold"} if run_offline else set())
        if unknown := set(args.case) - names:
            parser.error(f"没有匹配的用例：{sorted(unknown)}")
        samples = [sample for sample in samples if sample["id"] in args.case]
    summary = {"suite": args.suite, "compareOrigin": args.compare_origin,
               "recordedAt": datetime.now(SHANGHAI).isoformat(), "release": release,
               "verificationScriptSha256": sha256(Path(__file__).read_bytes()).hexdigest(),
               "localStarterSha256": sha256((ROOT / "Run_Local.py").read_bytes()).hexdigest(),
               "tools": {"python": platform.python_version(), "windows": platform.platform(), "playwright": version("playwright"),
                         "pymupdf": version("PyMuPDF"), "pillow": version("Pillow")},
               "context": {"DPR": 1, "locale": "zh-CN", "timezone": "Asia/Shanghai", "clock": FIXED_CLOCK.isoformat(),
                           "serviceWorkers": "blocked", "print": "Chrome CDP A4, scale 1, zero margins, background, without automatic header/footer"},
               "cases": []}
    output.mkdir(parents=True)
    with isolated_browser_temp() as temporary:
        with local_service() as (local_url, pid), sync_playwright() as playwright:
            summary["localService"] = {"url": local_url, "pid": pid}
            summary["browserTemp"] = temporary
            with launch(playwright, args.chrome) as browser:
                summary["tools"]["chrome"] = browser.version
                for sample in samples:
                    print(sample["id"], flush=True)
                    if args.compare_origin:
                        result = pair(browser, local_url, sample, output / sample["id"], release, origin_release)
                    else:
                        evidence = run_case(browser, local_url, "local", sample, output / sample["id"], release,
                                            offline=True)
                        result = {"id": sample["id"], "passed": evidence["passed"]}
                    summary["cases"].append(result)
                    print("  通过" if result["passed"] else "  存在差异或失败", flush=True)
                    json_write(output / "summary.json", summary)
            if run_offline:
                print("offline-cold", flush=True)
                summary["cases"].append(offline_run(playwright, args.chrome, local_url, output / "offline-cold", release))
        summary["localService"]["portReleased"] = True
    summary["browserTempRemoved"] = not Path(summary["browserTemp"]).exists()
    summary["passed"] = sum(case["passed"] for case in summary["cases"])
    summary["failed"] = len(summary["cases"]) - summary["passed"]
    json_write(output / "summary.json", summary)
    print(f"通过 {summary['passed']}，失败 {summary['failed']}。{output}", flush=True)
    return int(not summary["passed"] or summary["failed"] > 0)


if __name__ == "__main__":
    raise SystemExit(main())
