# 生物医药 AI 成熟度工作台

工作台根据中英文问卷、治理规则和权重生成成熟度报告，也能模拟不同部门对整体结果的影响。React 负责页面和评分，FastAPI 提供本地接口和演示服务。

第一次接手时，先按入门文档安装依赖、启动两个开发服务。工作台页面和代理健康检查能打开后，按文档索引选择要改的功能。[doc/01_工程入门与结构.md](doc/01_工程入门与结构.md) · [doc/README.md](doc/README.md)

## 本地演示

安装依赖后，在项目根目录执行以下命令。第一行构建当前前端，第二行启动完整工作台。已有最新构建时可以直接执行第二行。

```powershell
.\.venv\Scripts\python.exe Prepare_Local.py
.\.venv\Scripts\python.exe Run_Local.py
```

改完如何验证、怎样固定端口以及常见故障的处理方法见验证指南。[doc/02_验证构建与排障.md](doc/02_验证构建与排障.md)

可编辑工程迁移时的原站版本、对照场景和结果保存在验收报告中。[reports/acceptance.html](reports/acceptance.html)
