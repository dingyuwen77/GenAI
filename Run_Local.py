"""使用本机回环地址运行由当前源码构建的工作台。"""

import argparse
import socket
import sys
import webbrowser


def main() -> int:
    parser = argparse.ArgumentParser(description="启动本机工作台，按 Ctrl+C 停止。")
    parser.add_argument("--port", type=int, default=0, help="固定端口；默认自动选择")
    parser.add_argument("--no-browser", action="store_true", help="仅打印访问地址")
    args = parser.parse_args()
    if not 0 <= args.port <= 65535:
        parser.error("端口必须在 0 到 65535 之间。")

    try:
        import uvicorn
        from backend.app import APP_PATH, DIST, app
    except ModuleNotFoundError as error:
        print(f"缺少 Python 依赖 {error.name}。请运行 py -m pip install -r backend/requirements.txt。", file=sys.stderr)
        return 1
    if not (DIST / "index.html").is_file():
        print("请先运行 py Prepare_Local.py，从 frontend/src 构建本地演示。", file=sys.stderr)
        return 1

    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as listener:
            listener.bind(("127.0.0.1", args.port))
            listener.listen()
            port = listener.getsockname()[1]
            url = f"http://127.0.0.1:{port}{APP_PATH}/?lang=zh"
            print(f"本地演示：{url}\n按 Ctrl+C 停止。", flush=True)
            if not args.no_browser:
                try:
                    webbrowser.open_new_tab(url)
                except (OSError, webbrowser.Error):
                    print("请将上面的地址粘贴到浏览器。", flush=True)
            config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning", access_log=False)
            uvicorn.Server(config).run(sockets=[listener])
    except KeyboardInterrupt:
        pass
    except OSError as error:
        print(f"启动失败：{error}。省略 --port 可自动选择空闲端口。", file=sys.stderr)
        return 1
    print("服务已停止。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
