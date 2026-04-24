# one-thought 目录重组与 uv 迁移设计

日期：`2026-04-24`

## 1. 背景

当前仓库已经具备一个可运行的 `one-thought` MVP，但目录结构仍然是：

- `apps/web`
- `apps/api`
- 根目录 `content/`
- 根目录 `data/`

这套结构可以开发，但不符合本项目下一阶段的目标：

- 前端目录明确固定为 `frontend/`
- 后端目录明确固定为 `backend/`
- 后端内容与存档随服务端一起收口
- Python 运行与依赖管理统一切到 `uv`

本设计只解决这一次“目录与运行模型迁移”，不扩展产品功能。

## 2. 目标

本次迁移完成后，项目应满足以下目标：

1. 前端代码全部位于 `frontend/`
2. 后端代码、内容数据、存档数据全部位于 `backend/`
3. 后端依赖通过 `uv` 管理，并使用 `uv run` 执行命令
4. 根目录脚本继续可用，但本质上只是转发到 `frontend/` 和 `backend/`
5. 前端功能、API 路由、剧情结构、存档结构保持不变

## 3. 非目标

本次迁移明确不做以下事情：

- 不改前端技术栈
- 不引入 `pnpm`、`turbo`、workspace 管理器
- 不改后端 API 设计
- 不引入 PostgreSQL
- 不新增剧情、编辑器、用户系统
- 不顺手重构业务逻辑

## 4. 方案选型

本次采用的方案是：

- 前端继续保持独立 `npm` 项目
- 后端迁移到 `backend/` 后，用 `uv` 管理 Python 环境
- 根目录保留轻量脚本，用于降低日常启动成本

选择这一方案的原因：

- 变更范围最小，风险最可控
- 不打断现有前端构建链
- 后端部署结构更自包含
- 后续若接入数据库、对象存储、编辑器，都以 `backend/` 为边界扩展更自然

## 5. 目标目录结构

迁移完成后的仓库结构如下：

```text
one-thought/
|- frontend/
|  |- package.json
|  |- package-lock.json
|  |- src/
|  |- public/
|  `- ...
|- backend/
|  |- pyproject.toml
|  |- uv.lock
|  |- app/
|  |- content/
|  |  |- stories/
|  |  `- story_cards/
|  `- data/
|     `- saves/
|- docs/
|- README.md
`- package.json
```

对应迁移关系：

- `apps/web` -> `frontend`
- `apps/api` -> `backend`
- `content` -> `backend/content`
- `data` -> `backend/data`

## 6. 运行模型

### 6.1 前端

前端仍然是一个独立的 `npm` 项目。

推荐运行方式：

```bash
cd frontend
npm install
npm run dev
```

根目录保留转发命令：

```bash
npm run dev:web
npm run build:web
npm run lint:web
```

### 6.2 后端

后端不再使用 `pip install -e ...` 方式，而是使用 `uv`。

推荐运行方式：

```bash
cd backend
uv sync
uv run python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

校验命令统一改为：

```bash
cd backend
uv run python -m compileall app
uv run python app/scripts/validate_content.py
```

根目录保留转发命令：

```bash
npm run dev:api
npm run check:api
npm run test:content
```

## 7. 根目录脚本约定

根目录 `package.json` 保留统一入口，但只承担命令转发职责。

建议脚本如下：

```json
{
  "scripts": {
    "dev:web": "npm --prefix frontend run dev",
    "build:web": "npm --prefix frontend run build",
    "lint:web": "npm --prefix frontend run lint",
    "dev:api": "uv run --directory backend python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000",
    "check:api": "uv run --directory backend python -m compileall app",
    "test:content": "uv run --directory backend python app/scripts/validate_content.py"
  }
}
```

这保证了：

- 使用者仍可在仓库根目录操作
- 前后端目录边界清晰
- 后端所有执行都由 `uv` 接管

## 8. 代码层变更边界

### 8.1 后端路径解析

后端当前读取剧情内容和存档时，必须改为相对 `backend/` 自解析，不再默认从仓库根目录寻找：

- `backend/content/story_cards`
- `backend/content/stories`
- `backend/data/saves`

因此需要检查并调整：

- 配置文件中的基础目录解析逻辑
- 内容加载服务
- 存档加载服务
- 内容校验脚本

### 8.2 前端

前端本身不需要业务级重构。

只需要修正：

- 目录迁移后的本地脚本路径
- 文档中的运行说明
- 若存在对旧目录的硬编码引用则同步修正

Vite API 代理仍然可以继续指向：

```text
http://localhost:8000
```

### 8.3 文档

以下文档必须同步：

- `README.md`
- `docs/one-thought-execution-plan.md`
- 如有需要，补充迁移后的运行说明

## 9. 数据迁移约定

本次迁移包含已有内容与存档的物理位置变更。

迁移要求：

1. 现有剧情 JSON 必须全部迁移到 `backend/content/`
2. 现有故事卡 JSON 必须全部迁移到 `backend/content/story_cards/`
3. 已有本地存档必须迁移到 `backend/data/saves/`
4. 后端接口行为保持不变，迁移后前端不需要修改请求协议

如果仓库中存在旧路径残留，应清理到只保留新结构，避免双路径并存。

## 10. 验收标准

迁移完成后，以下结果必须全部成立：

1. `frontend` 构建通过
2. `frontend` lint 通过
3. `backend` 内容校验通过
4. `backend` 编译检查通过
5. `uv run` 可以成功启动 FastAPI
6. `GET /api/health` 正常返回
7. `GET /api/stories` 正常返回
8. `GET /api/story-cards/season-01` 正常返回
9. 本地存档能在新目录下被读取
10. 根目录脚本仍然可用

## 11. 风险与控制

### 风险 1：路径迁移后内容读取失效

控制方式：

- 所有路径统一从 `backend` 基础目录推导
- 不保留旧目录路径作为隐式 fallback

### 风险 2：`uv` 切换后命令分裂

控制方式：

- 所有 README 与根脚本统一写成 `uv run`
- 不混用 `pip install -e` 和 `uv sync`

### 风险 3：迁移后文档与实际结构不一致

控制方式：

- 在同一轮变更中更新 README、执行方案、根脚本
- 用真实命令重新验收，而不是只改路径文本

## 12. 实施原则

实施时遵循以下原则：

1. 先迁目录，再修路径，再跑验收
2. 不改变产品功能与接口语义
3. 不把这次迁移扩展成额外架构重构
4. 所有“完成”结论都必须以真实命令输出为依据

## 13. 设计结论

本次迁移的最终结论是：

- `one-thought` 采用 `frontend/ + backend/` 双目录结构
- 后端内容与数据全部收口到 `backend/`
- Python 环境与命令执行统一使用 `uv`
- 根目录保留轻量转发命令以维持使用体验

这为下一阶段的编辑器、数据库接入和部署治理提供稳定边界，但本次只交付结构迁移本身。
