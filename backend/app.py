"""组装 API、门户跳转和 Vite 构建产物。"""

from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, RedirectResponse, Response
from fastapi.staticfiles import StaticFiles

from .api import router


DIST = Path(__file__).resolve().parents[1] / "frontend" / "dist"
APP_PATH = "/lifesci-maturity"


def create_app(dist: Path = DIST) -> FastAPI:
    """即使开发者尚未构建前端，也可以独立启动和测试 API。"""
    app = FastAPI(title="生物医药 AI 成熟度工作台", openapi_url="/api/openapi.json",
                  docs_url=None, redoc_url=None)
    app.include_router(router)

    @app.api_route("/", methods=["GET", "HEAD"], include_in_schema=False)
    @app.api_route("/en/", methods=["GET", "HEAD"], include_in_schema=False)
    def portal(request: Request):
        return RedirectResponse("https://genai-demo.cn" + request.url.path, status_code=302)

    @app.api_route("/favicon.ico", methods=["GET", "HEAD"], include_in_schema=False)
    def favicon():
        return Response(status_code=204)

    if (dist / "index.html").is_file():
        app.mount(APP_PATH, StaticFiles(directory=dist, html=True), name="frontend")
    else:
        @app.get(APP_PATH + "/", include_in_schema=False)
        def build_required():
            return JSONResponse({"detail": "请先运行 py Prepare_Local.py 构建前端。"}, status_code=503)

    return app


app = create_app()
