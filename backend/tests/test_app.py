"""本地 API 与前端发布路径的公开契约。"""

import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

from backend.app import create_app


class WorkbenchWebTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.dist = Path(self.directory.name)

    def test_api_available_before_first_frontend_build(self):
        with TestClient(create_app(self.dist)) as client:
            self.assertEqual(client.get("/api/health").json(), {"status": "ok"})
            schema = client.get("/api/openapi.json").json()
            self.assertIn("/api/health", schema["paths"])
            self.assertEqual(client.get("/api/missing").status_code, 404)
            self.assertEqual(client.get("/lifesci-maturity/").status_code, 503)

    def test_build_and_portal_routes(self):
        (self.dist / "index.html").write_text("<title>workbench</title>", encoding="utf-8")
        (self.dist / "example.js").write_text("export default 1;", encoding="utf-8")
        with TestClient(create_app(self.dist), follow_redirects=False) as client:
            for lang in ("en", "zh"):
                self.assertEqual(client.get(f"/lifesci-maturity/?lang={lang}").text, "<title>workbench</title>")
            asset = client.get("/lifesci-maturity/example.js")
            self.assertEqual(asset.text, "export default 1;")
            self.assertIn("javascript", asset.headers["content-type"])
            self.assertEqual(client.get("/lifesci-maturity/missing.js").status_code, 404)
            for path in ("/", "/en/"):
                response = client.get(path)
                self.assertEqual(response.status_code, 302)
                self.assertEqual(response.headers["location"], "https://genai-demo.cn" + path)
            self.assertEqual(client.get("/favicon.ico").status_code, 204)
