# 文档梳理报告（2026-12）

> 状态：**快照** · 2026-12-10 · 基于 `main@bd86f2a`。记录这一轮梳理时的发现与处理，之后不再更新。

## 1. 范围与方法

- 范围：本仓库全部 Markdown 文档、`openapi.yaml`、两个 `env.example`、`docker-compose.yml`、
  CI 配置，以及代码注释中引用的文档。
- 背景：本仓库从闭源仓抽取（2026-07-12，`v0.1.0`），之后只有一次代码同步（上游 `@38bc723`）和一次
  README 修正。多数文档写于抽取前，部分直接沿用了闭源仓 / 云版的内容。
- 核实方式：逐条对照代码；实际运行了下列命令（第 5 节），没有只凭阅读下结论的地方会注明。

## 2. 结论

1. **Docker 快速开始照做会失败**：README 让人把配置写进 `services/backend-api/.env`，但 compose
   只从 shell 或根目录 `.env` 取变量，`JWT_SECRET` 缺失直接报错。已改。
2. **Docker 部署的数据没有落到卷上**：compose 把 `gedo_data` 挂在 `/app/data`，但没设
   `GEDO_DATA_DIR`，后端实际写在容器层的 `/services/backend-api/data`，重建容器即丢失。
   这是配置 bug，已在单独提交 `fix(compose)` 中补一行，README 增加了旧实例的备份迁移步骤。
3. **「`LLM_PROVIDER=ollama` 可全离线」不成立**：对话路由只认 anthropic / openai。已在
   README、后端 README、配置参考中改为正确做法（`GEDO_LLM_BASE_URL` + `GEDO_SOVEREIGN_MODE`）。
4. **两份文档整体过时，已归档**：web README 的 Stripe 计费（云版，本仓库无对应代码）、
   db README 的 Postgres 设计（未接入运行时，维度和变量都写错）。
5. **API 文档只覆盖约 1/5**：`openapi.yaml` 32 个路径，实际 165 个。新增自动生成的路由清单。

## 3. 逐份文档核实结果

| 文档 | 发现的问题 | 处理 |
|---|---|---|
| `README.md` | ① Docker 配置位置错误，`docker compose up` 报 `JWT_SECRET` 缺失；② `LLM_PROVIDER=ollama` 离线说法不成立；③ 开发步骤未要求 `GEDO_EDITION=oss` / `NEXT_PUBLIC_GEDO_EDITION=oss`（两个模板默认都是 cloud，web 首页会 404）；④ 称数据在 `gedo_data` 卷，实际不在；⑤ 未提 OpenAI、社交登录 build args 等在 Docker 下的配置位置 | 已改（中英文两部分） |
| `CONTRIBUTING.md` | 开发步骤缺 `services/agent` 的 `npm ci`（后端启动即 import agent 代码）；缺 OSS 版本变量；没有文档同步要求 | 已改；新增「改代码同步改文档」和「重新生成路由清单」规则 |
| `SECURITY.md` | 公开端点限流描述与代码一致（`/public/v1/persona/*` 与 `/public/mcp` 均按 IP+slug 限流） | 无需改 |
| `CODE_OF_CONDUCT.md` | — | 无需改 |
| `services/backend-api/README.md` | 只写了 3 个环境变量；`node src/server.mjs` 未说明须在本目录运行；未提 agent 依赖、测试、定时任务 | 重写 |
| `services/backend-api/db/README.md` | 声称「配置 `DATABASE_URL` 后端自动使用 Postgres」，实际运行时只用文件存储，`src/db/*` 无人引用；向量写 1536 维，实际 1024；连接变量写错 | 原文归档到 `docs/history/2026-05_db-postgres-design.md`，原位置重写为现状说明 |
| `services/backend-api/openapi.yaml` | 32 个路径都仍存在，但实际有 165 个 | 文件头加状态注释；新增 `docs/reference/api-routes.md` |
| `services/agent/README.md` | 只写了 Planner/Recall 两个客户端类（后端并不使用）；称「Agent 不直接访问数据库，都走 API」，而实际被后端调用的 agent 直接用后端 store；漏掉调度、pg-boss、内存队列忽略 cron 的行为 | 重写 |
| `web/README.md` | create-next-app 模板 + 云版 Stripe 说明；本仓库没有 `web/app/api/*`、`/pricing`；价格已过时；Docker 示例用运行时 `--env-file` 传 `NEXT_PUBLIC_*`（构建期变量，无效） | Stripe 部分归档到 `docs/history/2026-07_web-stripe-billing.md`，原位置重写 |
| `specs/gmp/v0.1/README.md` | 链接到闭源仓文档 `GEDO_AI_深度分析与改进方案.md`；「GEDO.AI」链接指向 `https://github.com/`；LICENSE 相对路径错；`ajv-cli` 校验命令实际报错（schema 是 2020-12）；未说明参考实现与规范的差异 | 修正链接和校验命令（已实测）；文末加「参考实现现状」，规范正文未动 |
| `services/backend-api/test/longmem/leaderboard.md` | 评测脚本自动追加的结果表，不是手写文档 | 在文档地图中标为自动生成 |
| `services/backend-api/src/persona/templates/*.md` | 运行时 prompt 模板 | 标为「不是文档」 |

## 4. 本次未改、需要改代码或在闭源仓处理的事项

这些文件与闭源仓共用（`docker-compose.yml`、CI、`env.example` 的注释里写明「两仓同步」），在这里改会在下次同步时冲突或被覆盖，
所以只记录，建议在上游改后再同步过来。`fix(compose)` 是唯一例外，因为它会导致数据丢失。

| # | 位置 | 问题 | 建议 |
|---|---|---|---|
| 1 | 仓库根目录缺 `.dockerignore`（backend 镜像以根目录为构建上下文） | `services/backend-api/.env`（含密钥）和本地 `services/backend-api/data/`（含用户数据）都会被 `COPY` 进镜像；`services/backend-api/.dockerignore` 因上下文不同而不生效 | 新增 `services/backend-api/Dockerfile.dockerignore` 或根 `.dockerignore`，排除 `**/data/`；`.env` 改用 compose 的 `env_file:` 在运行时注入 |
| 2 | `docker-compose.yml` | 没有把社交登录的 `NEXT_PUBLIC_*` 作为 `app.build.args` 传入，README 中「设置即可显示按钮」在 Docker 下做不到 | 增加对应 build args（Dockerfile 已声明 `ARG`） |
| 3 | `services/backend-api/env.example:21`、`web/.env.example:6` | 版本默认 `cloud`，开源用户照抄就是云版行为 | 开源仓模板改为 `oss`，或在同步脚本中替换 |
| 4 | `services/backend-api/env.example:9,86` | 「本地 Ollama：`LLM_PROVIDER=ollama`」误导 | 改为 `GEDO_LLM_BASE_URL` / `GEDO_SOVEREIGN_MODE` |
| 5 | `services/backend-api/env.example:48,111-114,138` | `USE_POSTGRES`、`R2_*`、`PGBOSS_SCHEMA` 无代码读取 | 删除或注明未实现 |
| 6 | `services/backend-api/src/lib/edition.mjs:4-5` | 注释仍写「开源拆分推迟，不要设 `GEDO_EDITION=oss`」，与已发布的开源版矛盾 | 更新注释 |
| 7 | `env.example:5`、`web/.env.example:4`、`web/lib/edition.ts:4`、`docker-compose.yml:3`、`.github/workflows/ci.yml:1` | 仓库名仍写 `Gedolabs/gedo`，现为 `GedoLabs/OpenGedo` | 统一替换 |
| 8 | 代码注释引用 8 份只在闭源仓的文档：`docs/GEDO_TWIN_LORA_PLAN.md`（`server.mjs:468`、`lib/entitlements.mjs:48`、`persona/twin*.mjs`、`web/lib/apiClient.ts:671`）、`docs/task-automation.md`（`lib/store.mjs:548`、`services/task-action.service.mjs:4`）、`docs/GEDO_PERSONA_ROLLOUT_PLAN.md`（`llm/shadow.mjs:3`、`persona/spec.mjs:4`）、`docs/EXTERNAL_INTEGRATIONS_PLAN.md`（`test/billing-revenuecat.test.mjs:4`）、`docs/PRICING_AND_STORE_LAUNCH.md`（`web/.env.example:35`）、`docs/legal/LEGAL_PACKAGE_2026-07.md`（`web/app/[locale]/privacy/page.tsx:6`）、`docs/PHASE_2026-07_内核升级面向用户方案.md`（`web/app/components/account/TwinSection.tsx:5`）、`scripts/env-config-guide.md`（`scripts/setup-dev-env.sh:35`） | 开源读者无法打开 | 同步时把可公开的设计文档一起带过来放进 `docs/`，否则在注释中去掉路径、写明结论 |
| 9 | `scripts/setup-dev-env.sh` | 不安装 `services/agent` 依赖；提示编辑 Stripe/SIM；提到 Cursor Secrets | 改成开源仓适用的步骤 |
| 10 | `scripts/migrate-json-to-postgres.mjs:18` | 写死 `services/backend-api/data/store.json`，不读 `GEDO_DATA_DIR` | 复用 `src/lib/data-dir.mjs` |
| 11 | `CONTRIBUTING.md` 的 CLA | 文中说「CLA bot 会在首个 PR 提示」，仓库里没有 CLA 配置文件；可能是 GitHub App，无法从仓库确认 | 确认 App 已安装；没有的话改写这一条 |
| 12 | 整个仓库 | 代码停留在 2026-07-12 的同步点。例如：本仓库个人记忆 MCP 为 `version 1.0.0`、5 个工具、GMP v0.1；而线上 gedo.ai 的记忆 MCP 声明的契约版本已是 1.8，并引用 GMP v0.2（`https://gedo.ai/specs/gmp/v0.2`），本仓库没有 v0.2 规范 | 从闭源仓再做一次同步（包括 v0.2 规范，若计划公开）；同步后按 `docs/README.md` 维护规则第 4 条复核文档 |

## 5. 实际运行过的核实

| 命令 / 操作 | 结果 |
|---|---|
| `cd services/agent && npm ci`；`cd services/backend-api && npm ci && npx vitest run` | 通过：19 个测试文件、142 个用例，未配置任何 LLM key |
| 后端冒烟：`GEDO_EDITION=oss … npm run dev`，请求 `/healthz`、`/`、`POST /v1/auth/signup`、`POST /v1/waitlist`、未登录 `GET /v1/memory/export.gmp` | 分别为 200、200、200（返回 token，无需邀请码）、404（云版路由）、401 |
| 在 `services/backend-api/.env` 中设 `GEDO_DATA_DIR` 后用 `node src/server.mjs` 启动（模拟镜像的 CMD） | 数据写入指定目录，`.env` 在数据目录确定前已加载 |
| `docker compose config`（未设 `JWT_SECRET`） | `required variable JWT_SECRET is missing a value`，证实原 README 步骤失败 |
| 根目录 `.env` 写入 `JWT_SECRET` 等后 `docker compose config` | 变量正确注入；加上修复后 backend 环境含 `GEDO_DATA_DIR: /app/data` |
| `process.loadEnvFile` 对已存在（含空串）变量的行为 | 不覆盖，证实 compose 设置的变量会压过 `services/backend-api/.env` |
| `cd web && npm ci && npx tsc --noEmit && npm test && NEXT_PUBLIC_GEDO_EDITION=oss npm run build` | 全部通过：2 个测试文件、23 个用例；构建出的页面与 web README 页面表一致 |
| `node specs/gmp/v0.1/validate.mjs`（按新文档步骤安装依赖） | 样本 5 个文件全部通过；原 `npx ajv-cli validate …` 命令报 schema 无法加载 |
| `node scripts/gen-api-routes.mjs` | 165 个路径、193 个方法组合；与另一套独立提取方法逐条比对一致 |
| `node services/agent/src/index.mjs`（`npm start`） | 初始化两个客户端类后退出，无常驻进程 |

## 6. 未能核实的内容

- **没有实际构建和运行 Docker 镜像**（梳理环境无 Docker 守护进程）。Docker 相关结论来自 compose 配置解析、
  Dockerfile 阅读和在宿主机上模拟镜像启动命令；README 中的备份迁移命令（`docker compose cp …`）未实际执行。
- **纯本地 LLM 模式**（`GEDO_LLM_BASE_URL` + `GEDO_SOVEREIGN_MODE=1`）按代码路径推断，没有接 Ollama 实测。
- CLA bot、`security@gedo.ai` / `conduct@gedo.ai` 邮箱是否有效，无法从仓库确认。
