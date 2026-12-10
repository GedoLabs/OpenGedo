# 配置参考（环境变量）

> 状态：**最新** · 最后核实 2026-12-10（main@bd86f2a）。
> 以代码中实际读取的 `process.env.*` 为准；`services/backend-api/env.example` 与
> `web/.env.example` 是模板，其中有云版专用和已失效的条目（见文末）。

## 1. 变量从哪里来（Docker 部署最容易踩坑）

`docker compose` **不会**读取 `services/backend-api/.env`。三类来源的优先级如下：

| 来源 | 覆盖哪些变量 | 何时生效 |
|---|---|---|
| 当前 shell 或**仓库根目录的 `.env`**（compose 变量替换） | 仅 `docker-compose.yml` 中 `backend.environment` 列出的 10 个：`GEDO_EDITION`(固定 oss)、`GEDO_DATA_DIR`(固定 `/app/data`)、`PORT`、`ENABLE_LLM`、`JWT_SECRET`、`CORS_ORIGIN`、`PUBLIC_BASE_URL`、`ANTHROPIC_API_KEY`、`LLM_PROVIDER`、`OLLAMA_BASE_URL` | `docker compose up -d` |
| `services/backend-api/.env` | 其余所有后端变量 | 该文件在 `docker compose build` 时被 `COPY` 进镜像，**改后要重建**：`docker compose up -d --build` |
| `docker-compose.yml` 中 `app.build.args` | web 的 `NEXT_PUBLIC_*`（目前只传了 `NEXT_PUBLIC_GEDO_EDITION=oss` 和 `BACKEND_ORIGIN`） | 重建 web 镜像 |

要点：

- `JWT_SECRET` 在 compose 中是必填（`${JWT_SECRET:?}`），不在 shell / 根 `.env` 里设置会直接报
  `required variable JWT_SECRET is missing a value`。
- compose 会把上述 10 个变量**显式设成某个值**（未设置时为空串或默认值），而后端加载 `.env`
  时不覆盖已存在的变量，所以这些变量写在 `services/backend-api/.env` 里**无效**。
  唯一例外是 `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`：空串会被 `src/lib/load-env.mjs`
  清掉，`.env` 中的值能生效。
- 仓库根目录没有 `.dockerignore`，`services/backend-api/.env` 会被打进 backend 镜像。
  自用没问题，但**不要把这个镜像推到公共仓库**。
- 社交登录的 `NEXT_PUBLIC_GOOGLE_CLIENT_ID` 等需要加到 `app.build.args` 再重建，
  web 的 `Dockerfile` 已声明了对应的 `ARG`。

本地开发（不用 Docker）时，后端读 `services/backend-api/.env`（`npm run dev`），
web 读 `web/.env.local`，没有上述问题。

## 2. 后端变量（`services/backend-api`）

### 必需

| 变量 | 说明 |
|---|---|
| `GEDO_EDITION` | `oss` 或 `cloud`，**代码默认 cloud**，`env.example` 里也写的 cloud。自托管必须是 `oss`（compose 已固定） |
| `JWT_SECRET` | 会话签名密钥，用长随机串 |
| `ANTHROPIC_API_KEY` 或 `OPENAI_API_KEY` | 至少一个，否则 LLM 功能不可用（服务仍能启动） |

### LLM

| 变量 | 说明 |
|---|---|
| `LLM_PROVIDER` | 对话主通道：`anthropic`（默认）或 `openai`/`gpt`。**其他值（包括 `ollama`）都按 anthropic 处理** |
| `ANTHROPIC_MODEL`、`ANTHROPIC_BASE_URL`、`ANTHROPIC_MAX_TOKENS`、`ANTHROPIC_TIMEOUT_MS` | Anthropic 参数 |
| `OPENAI_MODEL`、`OPENAI_BASE_URL`、`OPENAI_EMBED_MODEL`、`OPENAI_MAX_TOKENS` | OpenAI 参数 |
| `GEDO_LLM_BASE_URL`、`GEDO_LLM_MODEL`、`GEDO_LLM_API_KEY`、`GEDO_LLM_MAX_TOKENS` | 本地/自有模型端点（OpenAI 兼容，如 Ollama 的 `/v1`）。设置后多数结构化任务优先走它 |
| `GEDO_SOVEREIGN_MODE` | `1` 时屏蔽所有外部 LLM 端点，只用上面的本地端点 |
| `TASK_ROUTE_<TASK_ID>` | 覆盖某个任务的通道顺序，任务表见 `src/llm/tasks.mjs` |
| `HTTPS_PROXY` / `ALL_PROXY`、`ANTHROPIC_PROXY`、`OPENAI_PROXY` | LLM 请求代理（Node 自带 fetch 不读系统代理）。单家变量优先，设 `off` 强制直连 |
| `ENABLE_LLM` | `false` 时关闭 LLM 调用（测试用） |
| `GEDO_SHADOW_RATE`、`GEDO_SHADOW_CONCURRENCY` | 影子模式：按比例异步双跑本地端点，只记日志，默认关 |

### 记忆与向量

| 变量 | 说明 |
|---|---|
| `GEDO_DATA_DIR` | 数据目录，默认为启动目录下的 `data/`；Docker 中由 compose 固定为 `/app/data`（`gedo_data` 卷）。2026-12 之前的 compose 没设，数据写在容器层，见根目录 README「升级与数据」 |
| `EMBEDDING_PROVIDER`、`EMBEDDING_MODEL`、`EMBEDDING_DIM` | 默认 `ollama` / `bge-m3` / `1024`。换模型或维度后必须 `npm run backfill:embeddings` |
| `OLLAMA_BASE_URL` | Ollama 地址，默认 `http://localhost:11434`；不可用时召回只用 BM25 |
| `EMBEDDING_BASE_URL`、`EMBEDDING_API_KEY` | OpenAI 兼容的云端 embedding |
| `COHERE_API_KEY`、`COHERE_RERANK_MODEL` | 可选重排序 |
| `DIMENSION_MIN_CONFIDENCE`、`ENTITY_SUMMARY_DEBOUNCE_MS` | 记忆引擎参数 |
| `IMPORT_QUEUE_CONCURRENCY` | 资料导入队列并发，默认 1 |

### 定时任务

`ENABLE_SCHEDULER`、`SCHEDULER_TZ`、`DAILY_PLAN_CRON`、`TASK_ACTION_CRON`、
`MEMORY_NIGHTLY_CRON`、`MEMORY_WEEKLY_CRON`、`MEMORY_QUARTERLY_CRON`、`IMPORT_JANITOR_CRON`，
以及 agent 的 `DATABASE_URL`、`ENABLE_PGBOSS_DAILY_PLAN`。默认值见
[services/backend-api/README.md](../../services/backend-api/README.md#定时任务)。

### 注册、登录与邮件

| 变量 | 说明 |
|---|---|
| `CORS_ORIGIN` | 允许的前端源，默认 `http://localhost:3000` |
| `GOOGLE_CLIENT_IDS`、`APPLE_CLIENT_IDS` | 社交登录接受的 client ID 列表；留空则对应接口返回 503 |
| `REQUIRE_INVITE`、`INVITE_CODES`、`OPEN_REG_MAX_USERS` | 邀请码策略。`OPEN_REG_MAX_USERS`（默认 1000）只在云版生效；OSS 默认开放注册 |
| `ENABLE_DEMO_USER`、`DEMO_USER_EMAIL`、`DEMO_USER_PASSWORD` | 非 production 时创建演示账号 |
| `RESEND_API_KEY`、`EMAIL_FROM`、`EMAIL_REPLY_TO`、`EMAIL_ENABLED`、`RESEND_PROXY_URL` | 邮件（未配置时静默跳过） |
| `APP_PUBLIC_URL`、`API_PUBLIC_URL`、`BILLING_MANAGE_URL` | 邮件中链接的基准地址 |

### MCP、推送与其他

| 变量 | 说明 |
|---|---|
| `MCP_ALLOW_PRIVATE`、`MCP_ALLOW_STDIO`、`MCP_PROXY_URL`、`MCP_OAUTH_REDIRECT_URL` | 连接外部 MCP 服务器的安全护栏与代理 |
| `VAPID_PUBLIC_KEY`、`VAPID_PRIVATE_KEY`、`VAPID_SUBJECT` | Web Push；未配置则推送关闭 |
| `FEATURE_CHAT_FIRST_UI`、`FEATURE_GENUI_V1` | 默认开（设 `false` 关闭） |
| `FEATURE_PROACTIVE`、`FEATURE_LAYERED_MEMORY`、`FEATURE_HYBRID_V2`、`FEATURE_PERSONA_AS_MODE` | 默认关（设 `true` 开启） |
| `COMPANION_BRIEF_V2` | `1` 时启用新版智伴简报 |
| `TWIN_MIN_CHARS`、`TWIN_MIN_ITEMS`、`TWIN_STYLE_THRESHOLD` | 数字分身训练样本门槛 |

### 云版专用（OSS 下无效）

`ENTITLEMENT_MODE`、`STRIPE_WEBHOOK_FORWARD_TOKEN`、`REVENUECAT_WEBHOOK_TOKEN`。
OSS 构建中计费与配额全部放开（`src/lib/entitlements.mjs` 返回 `OSS_ENTITLEMENTS`）。

### `env.example` 中已无代码读取的条目

| 变量 | 情况 |
|---|---|
| `USE_POSTGRES`、`PGBOSS_SCHEMA` | 无代码读取，设置无效果 |
| `R2_ACCOUNT_ID`、`R2_ACCESS_KEY_ID`、`R2_SECRET_ACCESS_KEY`、`R2_BUCKET_NAME` | 无代码读取（上传文件存本地 `data/`） |
| `PUBLIC_BASE_URL` | 后端代码不读；在 compose 中它的值被用来设置 `CORS_ORIGIN`，所以对 Docker 部署仍有意义 |
| `POSTGRES_*` | 只有未接入的 `src/db/connection.mjs` 和迁移脚本读取，见 [db/README.md](../../services/backend-api/db/README.md) |

## 3. Web 变量（`web`）

见 [web/README.md](../../web/README.md#本地开发)。`web/.env.example` 中 Stripe、`SIM_*`（Parallel You）
相关变量只用于云版；它把 `NEXT_PUBLIC_GEDO_EDITION` 默认写成 `cloud`，自托管请改为 `oss`。
