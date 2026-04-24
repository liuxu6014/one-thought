# one-thought

`one-thought` 是一个围绕基层权力、组织责任与真实两难展开的互动叙事决策游戏原型。玩家在 7-8 次关键选择中，一边看到“世界如何被我改变”，一边在结局复盘时惊觉“我已经变成了什么样的人”。

当前仓库落地的是可运行的 `MVP`：

- 前端：`frontend/`，React + TypeScript + Zustand + Tailwind + Framer Motion
- 后端：`backend/`，FastAPI + Pydantic + `uv`
- 内容层：`backend/content/` 下的声明式剧情 JSON
- 存档层：`backend/data/saves/` 下的本地文件存档

## 文档入口

- 内容规范：[docs/one-thought-content-spec.md](./docs/one-thought-content-spec.md)
- 项目执行方案：[docs/one-thought-execution-plan.md](./docs/one-thought-execution-plan.md)
- 迁移设计：[docs/superpowers/specs/2026-04-24-frontend-backend-uv-migration-design.md](./docs/superpowers/specs/2026-04-24-frontend-backend-uv-migration-design.md)

## 已实现范围

- 3 条可试玩样板剧情
- 首季 12 张身份剧情卡
- 世界账本 / 人格账本双轨状态
- 后悔药回退机制
- 结局触发与复盘页
- 原声回放、世界痕迹、下一步压力入口
- 存档 / 读档 API

## 目录结构

```text
.
|- frontend/
|  |- src/
|  |- public/
|  `- package.json
|- backend/
|  |- app/
|  |- content/
|  |  |- stories/
|  |  `- story_cards/
|  |- data/
|  |  `- saves/
|  |- pyproject.toml
|  `- uv.lock
`- docs/
```

## 本地运行

前置环境：

- Node.js 22+
- Python 3.12+
- `uv`

安装与启动：

```bash
cd frontend
npm install
cd ../backend
uv sync
cd ..
npm run dev:web
npm run dev:api
```

默认地址：

- Web: `http://localhost:5173`
- API: `http://localhost:8000`

## 常用命令

```bash
npm run build:web
npm run lint:web
npm run check:api
npm run test:content
npm run test:api
```

## 当前 MVP 边界

当前仓库没有实现以下正式能力：

- 可视化剧本编辑器
- PostgreSQL 正式接入
- 账号体系与多端同步
- 数据分析后台
- 商业化接口

当前重点仍然是把“内容规范 + 引擎骨架 + 可试玩剧情”保持在一个稳定、可扩展、可验证的基础上。
