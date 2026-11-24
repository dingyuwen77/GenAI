# GenAI 工程约定

工作目录为 `E:\work\07_GenAI\code\GenAI`。本工程用于已获许可的个人学习和本地演示。启动方式、开发文档和测试入口见 [README.md](README.md)。

- 日常功能在 `frontend/src/` 和 `backend/` 修改。前端构建产物由 [frontend/package.json](frontend/package.json) 定义的脚本生成。开发文档入口为 [doc/README.md](doc/README.md)，按当前需求同步相关源码、测试和负责解释该行为的文档。
- 整理目录、拆分模块、调整构建或接入后端时，以当前授权原站版本的中英文内容、页面布局、图标字体、交互计算和打印格式为验收依据。用户明确指定要改的功能按该需求开发，其余既有页面和行为继续回归。
- 原有问卷在浏览器内完成评分，刷新清空答卷。变更题目、评分、语言或数据留存行为时，按用户批准的需求同步验证这些行为。重建时使用本项目源代码与锁文件。
- 日常回归默认测当前工程。需要比较初始版本时，显式使用 [tools/verify_reproduction.py](tools/verify_reproduction.py) 的原站对照模式。测试结果使用新的输出目录，任务临时文件位于项目内。大量写入前核对项目盘和缓存盘，只清理已确认归属的材料。
- 通用工作规则从本地 `E:\work\Agent_Skills` 的根 AGENTS、ENTRY 和 Router 加载。主线程由 GPT-6.2 Astra xhigh 统筹，代码开发和测试按任务委派给 [.codex/agents/sol_developer.toml](.codex/agents/sol_developer.toml) 的具名角色，主线程配置见 [.codex/config.toml](.codex/config.toml)。
