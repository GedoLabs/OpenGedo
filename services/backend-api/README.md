# GEDO Backend API

> 状态：**最新** · 最后核实 2026-12-10（main@bd86f2a）。

Node 20 原生 `http` 服务（不依赖 Web 框架）。所有路由集中在 `src/server.mjs`，
提供鉴权、智忆（记忆）、目标与执行、智伴对话、数字分身、MCP 等接口，默认监听 `:8787`。

## 本地启动

后端会直接 import `services/agent` 里的调度和 agent 代码，**两个目录都要装依赖**：

```bash
cd services/agent && npm ci
cd ../backend-api && npm ci
cp env.example .env      # 然后至少改三项，见下
npm run dev              # = node --env-file-if-exists=.env src/server.mjs
```

`.env` 最少需要：

```bash
GEDO_EDITION=oss            # env.example 默认是 cloud，自托管/开源开发请改成 oss
JWT_SECRET=<随机长字符串>
ANTHROPIC_API_KEY=<key>     # 或 OPENAI_API_KEY=<key> 并设 LLM_PROVIDER=openai
```

验证：

```bash
curl http://localhost:8787/healthz        # {"ok":true,...}
curl http://localhost:8787/v1/llm/status  # 当前生效的 LLM 通道
```

说明：

- 也可以在本目录直接 `node src/server.mjs`：`src/lib/load-env.mjs` 会读取**当前工作目录**下的
  `.env`，所以必须在 `services/backend-api/` 里运行。
- 不配 LLM key 也能启动（日志会提示 `No LLM providers configured`），依赖 LLM 的功能会降级或报错。
- 数据写在 `GEDO_DATA_DIR`（默认 `./data/`）下的 JSON 文件里，不需要数据库。
  Postgres 目前**未接入**，见 [db/README.md](db/README.md)。

## LLM 通道（以代码为准）

| 想要的效果 | 配置 |
|---|---|
| 对话用 Claude（默认） | `ANTHROPIC_API_KEY` |
| 对话用 GPT | `OPENAI_API_KEY` + `LLM_PROVIDER=openai` |
| 结构化任务优先走本地模型 | `GEDO_LLM_BASE_URL`（OpenAI 兼容端点，如 Ollama 的 `http://localhost:11434/v1`）+ `GEDO_LLM_MODEL` |
| 完全不出网（含对话） | 在上一行基础上再设 `GEDO_SOVEREIGN_MODE=1` |
| 语义召回（向量） | 默认 `EMBEDDING_PROVIDER=ollama` + `bge-m3`，读 `OLLAMA_BASE_URL`；不可用时只用 BM25 关键词召回 |

注意：`LLM_PROVIDER=ollama` **不会**让对话走 Ollama。`src/llm/router.mjs` 只识别
`anthropic` / `openai`，其他值都按 `anthropic` 处理；`ollama` 只影响 `MemoryService`
内部的旧 provider（`src/llm/provider.mjs`）。各任务的通道顺序见 `src/llm/tasks.mjs`，
可用 `TASK_ROUTE_<TASK_ID>` 环境变量覆盖。

## 目录速览

| 路径 | 内容 |
|---|---|
| `src/server.mjs` | 全部 HTTP 路由（`if (method && pathname)` 风格）、定时任务注册、启动入口 |
| `src/lib/` | 文件存储 `store.mjs`、版本开关 `edition.mjs`、云版注入点 `cloud-hooks.mjs`、邮件、OAuth、配额等 |
| `src/llm/` | LLM 路由（`router.mjs`）、各家 provider、任务路由表（`tasks.mjs`）、代理（`proxy.mjs`） |
| `src/memory/` | 智忆：存储接口（`store/`）、检索（`retrieval/`：BM25 + 向量 + 时间 + 图，RRF 融合）、整合与身份/叙事引擎（`engines/`） |
| `src/services/` | 业务服务：对话、规划、每日计划、导入、数字分身、推送、计费（云版）等 |
| `src/gmp/` | `.gmp` 记忆包导入/导出，校验用仓库根的 `specs/gmp/v0.1/*.schema.json` |
| `src/mcp/` | 个人记忆 MCP（`/mcp`，PAT 鉴权）、分身公开 MCP（`/public/mcp`）、外部 MCP 客户端 |
| `src/persona/` | 数字分身的人格规格与模板 |
| `db/`、`src/db/` | 尚未接入的 Postgres 方案，见 [db/README.md](db/README.md) |
| `scripts/` | 向量与情景数据的回填脚本 |
| `test/` | vitest 用例；`test/longmem/` 为长期记忆检索评测 |

## 定时任务

服务启动时在进程内注册，`ENABLE_SCHEDULER=false` 可全部关闭，`SCHEDULER_TZ` 指定时区。

| 任务 | 默认时间 | 覆盖变量 | 机制 |
|---|---|---|---|
| daily-plan（早安计划） | `0 7 * * *` | `DAILY_PLAN_CRON` | node-cron |
| task-actions（自动化待办） | `0 8 * * *` | `TASK_ACTION_CRON` | node-cron |
| memory-nightly / weekly / quarterly（记忆整合） | `0 3 * * *` / `0 4 * * 1` / `0 5 1 1,4,7,10 *` | `MEMORY_*_CRON` | node-cron |
| import-janitor（导入任务清理） | `30 3 * * *` | `IMPORT_JANITOR_CRON` | node-cron |
| stuck-detector / care-agent / reflector-week / reflector-month | 见 `services/agent/src/triggers/cron.mjs` | — | pg-boss |

pg-boss 任务需要 `DATABASE_URL`；未设置时退化为内存队列，**不按 cron 表达式执行**，
而是启动后每 24 小时触发一次。详见 [services/agent/README.md](../agent/README.md)。

## 测试与脚本

```bash
npm test                     # vitest；不需要 LLM key，数据写到临时目录（vitest.config.mjs）
npm run test:retrieval       # 只跑检索用例
npm run eval:longmem         # 长期记忆检索评测（dry-run），结果追加到 test/longmem/leaderboard.md
npm run backfill:embeddings  # 切换 embedding 模型/维度后全量重算向量（:dry 为预演）
```

2026-12-10 核实：`npm test` 19 个文件、142 个用例全部通过。

## API 文档

- **完整路由清单**：[docs/reference/api-routes.md](../../docs/reference/api-routes.md)
  （由 `node scripts/gen-api-routes.mjs` 从 `server.mjs` 生成）。
- `openapi.yaml`：只描述了 2026 年早期的约 30 个接口（仍然存在，但远不完整），带请求/响应字段。
- 环境变量：[docs/reference/configuration.md](../../docs/reference/configuration.md)。
