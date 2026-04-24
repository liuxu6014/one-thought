# one-thought 项目执行方案

版本：`v0.2`
日期：`2026-04-24`
关联文档：[one-thought-content-spec.md](./one-thought-content-spec.md)

## 1. 目标

基于内容规范文档，将 `one-thought` 从概念推进到一个可演示、可试玩、可扩写的产品原型。

本阶段的交付重点不是一次性完成全部产品能力，而是稳定完成四件事：

1. 建立可复用的剧情引擎骨架
2. 固化统一的内容 Schema
3. 跑通前后端 MVP
4. 形成可继续扩写到 50 个身份题材的生产底座

## 2. 当前实施范围

### 已纳入本阶段

- `frontend/` 玩家端 Web MVP
- `backend/` FastAPI 内容与存档服务
- `backend/content/` 内容层与 Schema 校验
- `backend/data/saves/` 本地文件存档
- 结局复盘与后悔药机制
- 3 条可试玩样板剧情
- 首季 12 张剧情身份卡
- 执行文档与运行规范

### 暂不纳入本阶段

- 可视化编辑器
- PostgreSQL
- 登录注册
- 多端同步
- 广告与商业化
- 分析后台

## 3. 当前目录结构

```text
one-thought/
|- frontend/      React + TypeScript + Tailwind + Zustand + Framer Motion
|- backend/       FastAPI + Pydantic + uv
|- docs/
`- package.json   根目录转发脚本
```

后端内部结构：

```text
backend/
|- app/
|- content/
|  |- stories/
|  `- story_cards/
|- data/
|  `- saves/
|- pyproject.toml
`- uv.lock
```

## 4. 系统分层

### 4.1 Frontend

职责：

- 展示剧情大厅、场景、选项与复盘页
- 管理世界账本与人格账本状态
- 处理后悔药回退
- 调用 API 获取故事、读取与保存存档

关键位置：

- `frontend/src/App.tsx`
- `frontend/src/store/game-store.ts`
- `frontend/src/lib/engine.ts`
- `frontend/src/components/*`

### 4.2 Backend

职责：

- 提供内容读取接口
- 提供存档读写接口
- 校验内容 JSON 结构
- 作为后续 PostgreSQL 和编辑器的承接层

关键位置：

- `backend/app/main.py`
- `backend/app/api/routes.py`
- `backend/app/services/content_store.py`
- `backend/app/services/save_store.py`
- `backend/app/config.py`

### 4.3 Content

职责：

- 以 JSON 描述故事卡、场景、选项、属性变化与结局条件
- 保持内容与代码分离
- 支撑未来批量扩写

关键位置：

- `backend/content/story_cards/season-01.json`
- `backend/content/stories/*.json`

## 5. 已落地能力

### M1 核心骨架

- 前后端可独立启动
- 可拉取故事卡与完整故事内容
- 可开始一局剧情

### M2 单局循环

- 支持 7-8 次关键选择
- 支持后悔药回退
- 支持世界账本与人格账本双轨推进

### M3 结局复盘

- 支持结局判定
- 支持时间线复盘
- 支持“原话 -> 世界痕迹 -> 下一步压力入口”回看

### M4 内容批量化底座

- 3 条样板剧情
- 首季 12 张身份卡
- 统一故事 JSON 结构

## 6. 技术方案

### Frontend

- React 19
- TypeScript
- Zustand
- Framer Motion
- Tailwind CSS
- Vite

原则：

- 剧情引擎尽量写成纯函数
- 状态集中在 store
- 不在前端硬编码剧情内容

### Backend

- FastAPI
- Pydantic
- `uv`

原则：

- 内容与存档都从 `backend/` 内部自解析
- 命令统一用 `uv run`
- 后续可平滑切换到数据库，但当前先保持本地文件方案

## 7. 运行方式

### 前端

```bash
cd frontend
npm install
npm run dev
```

### 后端

```bash
cd backend
uv sync
uv run python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 根目录便捷命令

```bash
npm run dev:web
npm run dev:api
npm run build:web
npm run lint:web
npm run check:api
npm run test:content
npm run test:api
```

## 8. 下一阶段扩展顺序

建议顺序：

1. 扩写更多剧情样板，补到 8-10 条可试玩故事
2. 引入 PostgreSQL 存档与账号体系
3. 建立编辑器后端模型
4. 再实现可视化编辑器

## 9. Definition of Done

当前阶段完成的定义：

- `frontend/` 构建通过
- `frontend/` lint 通过
- `backend/` 内容校验通过
- `backend/` 编译检查通过
- `uv run` 可正常启动 API
- `/api/health`、`/api/stories`、`/api/story-cards/season-01` 正常返回
- 已迁移存档可从 `backend/data/saves/` 读取
