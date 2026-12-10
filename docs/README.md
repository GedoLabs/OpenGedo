# 文档地图

> 状态：**最新** · 最后整理 2026-12-10（main@bd86f2a）。
> 本页列出仓库中的每一份文档，标明哪些是最新、哪些是历史。新增或归档文档时同步更新本页。

## 状态标记

| 标记 | 含义 |
|---|---|
| **最新** | 已对照当前代码核实，可以照做。文档开头写有「最后核实」日期和对应提交 |
| **最新 · 自动生成** | 由脚本从代码生成，不要手改 |
| **部分** | 写的内容仍然正确，但只覆盖一部分 |
| **模板** | 配置样例，和闭源仓共用，含云版条目和失效条目 |
| **历史** | 不再维护，只用于追溯。统一放在 [docs/history/](history/) |
| **快照** | 某个时间点的记录（如本次梳理报告），之后不再更新 |

## 先读哪份

| 我想… | 看这里 |
|---|---|
| 用 Docker 部署 | [README.md](../README.md) 快速开始 → [配置参考](reference/configuration.md) |
| 本地开发、跑测试、提 PR | [CONTRIBUTING.md](../CONTRIBUTING.md) |
| 了解后端结构、LLM 通道、定时任务 | [services/backend-api/README.md](../services/backend-api/README.md) |
| 查某个接口 | [reference/api-routes.md](reference/api-routes.md) |
| 实现或导入 `.gmp` 记忆包 | [specs/gmp/v0.1/README.md](../specs/gmp/v0.1/README.md) |

## 全部文档

### 最新

| 文档 | 内容 |
|---|---|
| [README.md](../README.md) | 项目介绍、Docker 快速开始、本地开发、升级与数据、版本开关（中英文） |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | CLA、版本边界（`isCloud()`）、开发环境、提交前检查、文档同步规则 |
| [SECURITY.md](../SECURITY.md) | 漏洞报告方式、自托管安全要点（限流描述已核实） |
| [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) | 行为准则 |
| [docs/README.md](README.md) | 本页 |
| [docs/reference/configuration.md](reference/configuration.md) | 全部环境变量、Docker 下各变量从哪里读取、失效条目 |
| [services/backend-api/README.md](../services/backend-api/README.md) | 后端启动、LLM 通道、目录结构、定时任务、测试 |
| [services/backend-api/db/README.md](../services/backend-api/db/README.md) | Postgres 方案的现状（未接入运行时）与迁移命令 |
| [services/agent/README.md](../services/agent/README.md) | agent 包如何被后端使用、pg-boss 与内存队列差异、独立客户端类 |
| [web/README.md](../web/README.md) | Next.js 应用：版本开关、本地开发、页面结构、构建、Docker |
| [specs/gmp/v0.1/README.md](../specs/gmp/v0.1/README.md) | `.gmp` 记忆包规范 v0.1（本仓库唯一版本）及参考实现现状；同目录 `*.schema.json`、`validate.mjs` |

### 最新 · 自动生成

| 文档 | 生成方式 |
|---|---|
| [docs/reference/api-routes.md](reference/api-routes.md) | `node scripts/gen-api-routes.mjs`，从 `services/backend-api/src/server.mjs` 提取 |
| `services/backend-api/test/longmem/leaderboard.md` | `npm run eval:longmem` 每次运行追加一行结果 |

### 部分

| 文档 | 说明 |
|---|---|
| `services/backend-api/openapi.yaml` | 只描述 2026 年早期约 30 个接口（仍存在），有字段定义；完整路径以 api-routes.md 为准 |

### 模板

| 文件 | 说明 |
|---|---|
| `services/backend-api/env.example` | 后端变量模板。注意：`GEDO_EDITION` 默认 cloud；`USE_POSTGRES`、`R2_*`、`PGBOSS_SCHEMA` 无效；`LLM_PROVIDER=ollama` 的注释有误导。逐项说明见[配置参考](reference/configuration.md) |
| `web/.env.example` | web 变量模板，大部分是云版的 Stripe 与 `/sim` 配置；`NEXT_PUBLIC_GEDO_EDITION` 默认 cloud |

### 历史

见 [docs/history/README.md](history/README.md)：

| 文档 | 原位置 |
|---|---|
| [2026-05_db-postgres-design.md](history/2026-05_db-postgres-design.md) | `services/backend-api/db/README.md` |
| [2026-07_web-stripe-billing.md](history/2026-07_web-stripe-billing.md) | `web/README.md` |

### 快照

| 文档 | 说明 |
|---|---|
| [docs/DOC_AUDIT_2026-12.md](DOC_AUDIT_2026-12.md) | 2026-12 文档梳理报告：发现的问题、已处理项、仍需改代码或在上游处理的事项 |

### 不是文档（运行时或测试用的 Markdown）

- `services/backend-api/src/persona/templates/*.md`：数字分身的 prompt 模板，代码会读取。
- `specs/gmp/v0.1/examples/sample.gmp/adapters/*`：规范样例包的一部分。

## 维护规则

1. **改代码时同步改文档**：改了命令、环境变量、路由或目录结构，同一个 PR 里更新上表中对应的「最新」文档，
   并把文档开头的「最后核实」日期和提交改成当前的。
2. **路由清单**：改了 `server.mjs` 的路由后运行 `node scripts/gen-api-routes.mjs` 并提交结果。
3. **归档而不是删除**：整份内容已不适用时按 [docs/history/README.md](history/README.md) 的规则移入历史区；
   只是部分过时的，原地改成最新内容。
4. **与闭源仓同步后**：本仓库代码来自闭源仓（最近一次同步是 2026-07-12，上游 `@38bc723`）。
   每次同步后重新生成路由清单，并按[梳理报告](DOC_AUDIT_2026-12.md)中的方法复核各「最新」文档。
5. **引用的文档必须在本仓库里**：代码注释和文档中不要链接只存在于闭源仓的 `docs/*.md`。
