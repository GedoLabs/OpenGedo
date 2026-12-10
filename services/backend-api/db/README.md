# 数据库目录（PostgreSQL + pgvector，尚未接入运行时）

> 状态：**最新** · 最后核实 2026-12-10（main@bd86f2a）。
> 2026-05 的原设计说明已归档到
> [docs/history/2026-05_db-postgres-design.md](../../../docs/history/2026-05_db-postgres-design.md)。

## 先说结论

**当前后端不读写 PostgreSQL。** 所有数据都在 `GEDO_DATA_DIR`（默认
`services/backend-api/data/`，Docker 下是 `gedo_data` 卷）里的 JSON / JSONL 文件中：

| 数据 | 位置 | 代码 |
|---|---|---|
| 用户、目标、任务、会话等业务数据 | `data/store.json` | `src/lib/store.mjs` |
| 长期记忆（L1–L4） | `data/memories/{uid}/profile.json`、`working.json`、`episodes/*.jsonl` | `src/memory/store/FileMemoryStore.mjs` |
| 行为规则（L5） | `data/memories/{uid}/procedural.json` | `src/gmp/procedural-store.mjs` |
| 埋点（仅云版） | `data/analytics/*.jsonl` | `src/lib/analytics-store.mjs` |

本目录和 `src/db/` 是为后续的 `PgMemoryStore` 准备的：业务代码只通过
`getMemoryStore()`（`src/memory/store/index.mjs`）访问记忆，换成 Postgres 时只改工厂，
不动业务代码。`src/db/connection.mjs` 和 `src/db/repositories/*` 目前没有被任何业务代码引用。

## 目录内容

| 文件 | 说明 |
|---|---|
| `schema.sql` | 基础表：users、memories、skills、goals、plan_nodes、tasks、check_ins、adjustments、reflections、life_wheel_weights、proactive_messages、procedural_rules、push_subscriptions 等。`memories.embedding` 为 `vector(1024)`（bge-m3）。 |
| `migrations/2026_05_l*.sql` | L1–L5 分层记忆的增量表（identity_profile、semantic_profile、working_memory、memory_relations 等），每个都有对应的 `_down.sql`。 |
| `migrate.mjs` | 按文件名顺序执行 `migrations/` 中的 up（或逆序执行 down）。 |
| `../src/db/schema-v2.sql` | 会话、消息、用户偏好、头像状态表（另一份草案，未被 `migrate.mjs` 执行）。 |

## 命令

```bash
cd services/backend-api
npm run db:dry-run                              # 只打印将执行的 SQL
DATABASE_URL=postgres://... npm run db:migrate  # 执行 up migrations
DATABASE_URL=postgres://... npm run db:rollback # 执行 down migrations
```

`migrate.mjs` 读 `DATABASE_URL`；未设置时打印 SQL 后退出。`migrations/` 依赖
`schema.sql` 中的基础表，全新库需要先执行 `psql -f db/schema.sql`。

## 与 Postgres 相关的环境变量（容易混淆）

| 变量 | 谁在读 | 作用 |
|---|---|---|
| `DATABASE_URL` | `db/migrate.mjs`；`services/agent` 的 pg-boss 队列与 LISTEN/NOTIFY | 未设置时，agent 退化为内存队列 / 内存事件总线 |
| `POSTGRES_HOST/PORT/DB/USER/PASSWORD/POOL_MAX` | `src/db/connection.mjs`、`scripts/migrate-json-to-postgres.mjs` | 连接池目前无人调用 |
| `USE_POSTGRES` | 无代码读取 | `env.example` 中残留，设置后无效果 |

## 相关脚本

- `scripts/migrate-json-to-postgres.mjs`（仓库根目录，`npm run migrate`）：把
  `services/backend-api/data/store.json` 导入 Postgres。注意它写死了 `data/` 路径，
  不读 `GEDO_DATA_DIR`。
