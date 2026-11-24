import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const backend = "http://127.0.0.1:8000";
const proxy = {
  "/api": backend,
  "^/(?:en/|favicon\\.ico)?(?:\\?.*)?$": backend,
};

export default defineConfig({
  base: "/lifesci-maturity/",
  plugins: [react()],
  build: {
    // 保留发布版 CSS 的颜色精度、选择器以及自定义属性写法。
    cssMinify: false,
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy,
  },
  preview: {
    host: "127.0.0.1",
    proxy,
  },
});
