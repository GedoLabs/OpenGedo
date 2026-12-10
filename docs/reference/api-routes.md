# 后端 API 路由清单

> 状态：**最新 · 自动生成**。由 `node scripts/gen-api-routes.mjs` 从
> `services/backend-api/src/server.mjs` 提取，**请勿手改**；改路由后重新运行脚本。
> 共 165 个路径、193 个「方法 + 路径」组合。

说明：

- **JWT 列**：✓ 表示处理函数调用了 `requireUser`，需 `Authorization: Bearer <JWT>`。
  「—」表示不走 JWT：公开端点、请求体带一次性 token（邮箱验证、退订）、
  `/mcp` 用个人访问令牌（PAT），或 webhook 用共享密钥。具体以源码为准。
- **云版**：标记的路由在开源构建（`GEDO_EDITION=oss`）中直接返回 404。
- `*` 结尾表示按前缀匹配（`pathname.startsWith`），`{id}` 为路径参数。
- 请求/响应字段请看源码行号处的处理函数；`services/backend-api/openapi.yaml`
  只描述了其中一部分早期接口（见 [docs/README.md](../README.md)）。

## /public（公开端点）

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| POST | `/public/mcp` | — |  | 698 |
| POST | `/public/v1/analytics/beacon` | — | 云版 | 813 |
| GET | `/public/v1/auth/config` | — |  | 797 |
| POST | `/public/v1/persona/{id}/chat` | — |  | 651 |
| POST | `/public/v1/persona/{id}/chat/stream` | — |  | 599 |
| POST | `/public/v1/persona/{id}/finalize` | — |  | 577 |
| POST | `/public/v1/persona/{id}/identify` | — |  | 555 |
| POST | `/public/v1/persona/{id}/verify` | — |  | 520 |
| GET | `/public/v1/persona/*` | — |  | 508 |
| GET | `/public/v1/uploads/*` | — |  | 720 |

## /v1/agent

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| POST | `/v1/agent/daily-plan/run-now` | ✓ |  | 2373 |
| POST | `/v1/agent/task-actions/run-now` | ✓ |  | 2394 |

## /v1/auth

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| POST | `/v1/auth/apple` | — |  | 886 |
| POST | `/v1/auth/forgot-password` | — |  | 905 |
| POST | `/v1/auth/google` | — |  | 867 |
| POST | `/v1/auth/login` | — |  | 854 |
| POST | `/v1/auth/resend-verification` | ✓ |  | 953 |
| POST | `/v1/auth/reset-password` | — |  | 923 |
| POST | `/v1/auth/signup` | — |  | 745 |
| POST | `/v1/auth/verify-email` | — |  | 940 |

## /v1/billing

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| POST | `/v1/billing/revenuecat/webhook` | — | 云版 | 1054 |
| GET | `/v1/billing/status` | ✓ | 云版 | 1009 |
| POST | `/v1/billing/stripe/webhook` | — | 云版 | 1017 |

## /v1/chat

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| POST | `/v1/chat` | ✓ |  | 4111 |
| POST | `/v1/chat/attachments` | ✓ |  | 1329 |
| POST | `/v1/chat/stream` | ✓ |  | 3809 |

## /v1/companion

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/companion/brief` | ✓ |  | 2452 |

## /v1/conversations

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/conversations` | ✓ |  | 4060 |
| DELETE | `/v1/conversations/{id}` | ✓ |  | 4079 |
| GET | `/v1/conversations/{id}/messages` | ✓ |  | 4069 |
| DELETE | `/v1/conversations/{id}/messages/{id}` | ✓ |  | 4091 |

## /v1/ecs

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/ecs/history` | ✓ |  | 3320 |
| POST | `/v1/ecs/record` | ✓ |  | 3311 |

## /v1/email

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET / POST | `/v1/email/unsubscribe` | — |  | 966 |

## /v1/goals

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET / POST | `/v1/goals` | ✓ |  | 3122 |
| PATCH / DELETE | `/v1/goals/{id}` | ✓ |  | 3207 |
| POST | `/v1/goals/{id}/decompose` | ✓ |  | 3443 |
| POST | `/v1/goals/{id}/plan/commit` | ✓ |  | 3548 |
| POST | `/v1/goals/{id}/plan/preview` | ✓ |  | 3471 |
| PATCH | `/v1/goals/{id}/status` | ✓ |  | 3190 |
| POST | `/v1/goals/diagnose` | ✓ |  | 3593 |
| POST | `/v1/goals/woop-generate` | ✓ |  | 3418 |

## /v1/insights

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/insights/stats` | ✓ |  | 3373 |
| GET | `/v1/insights/suggestions` | ✓ |  | 3381 |

## /v1/llm

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/llm/status` | — |  | 4101 |

## /v1/lora

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/lora/dataset` | ✓ |  | 2126 |

## /v1/mcp

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/mcp/directory` | ✓ |  | 2759 |
| GET | `/v1/mcp/oauth/callback` | — |  | 2766 |
| GET / POST | `/v1/mcp/servers` | ✓ |  | 2795 |
| PATCH / DELETE | `/v1/mcp/servers/{id}` | ✓ |  | 2836 |
| POST | `/v1/mcp/servers/{id}/oauth/start` | ✓ |  | 2836 |
| POST | `/v1/mcp/servers/{id}/test` | ✓ |  | 2836 |
| GET | `/v1/mcp/tools` | ✓ |  | 2884 |

## /v1/me

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/me` | ✓ |  | 979 |
| GET / DELETE | `/v1/me/account` | ✓ |  | 986 |
| GET | `/v1/me/auth-identities` | ✓ |  | 1090 |
| DELETE | `/v1/me/auth-identities/*` | ✓ |  | 1137 |
| POST | `/v1/me/auth-identities/apple` | ✓ |  | 1117 |
| POST | `/v1/me/auth-identities/google` | ✓ |  | 1099 |
| POST | `/v1/me/avatar` | ✓ |  | 1206 |
| GET | `/v1/me/captures` | ✓ |  | 1583 |
| POST | `/v1/me/captures/{id}/decide` | ✓ |  | 1596 |
| POST | `/v1/me/captures/{id}/undo` | ✓ |  | 1646 |
| POST | `/v1/me/captures/decide-batch` | ✓ |  | 1635 |
| POST | `/v1/me/captures/undo-batch` | ✓ |  | 1667 |
| GET / PUT | `/v1/me/digital-persona` | ✓ |  | 1269 |
| POST | `/v1/me/digital-persona/avatar` | ✓ |  | 1303 |
| POST | `/v1/me/digital-persona/publish` | ✓ |  | 1285 |
| POST | `/v1/me/digital-persona/unpublish` | ✓ |  | 1296 |
| POST | `/v1/me/email` | ✓ |  | 1168 |
| GET / POST | `/v1/me/entities` | ✓ |  | 1416 |
| PUT / DELETE | `/v1/me/entities/{id}` | ✓ |  | 1443 |
| GET | `/v1/me/entities/{id}/episodes` | ✓ |  | 1509 |
| POST | `/v1/me/entities/{id}/invite` | ✓ |  | 1481 |
| POST | `/v1/me/entities/{id}/merge` | ✓ |  | 1462 |
| POST | `/v1/me/entities/{id}/summary` | ✓ |  | 1493 |
| GET | `/v1/me/entitlements` | ✓ |  | 1002 |
| GET | `/v1/me/episodes` | ✓ |  | 1711 |
| PATCH / DELETE | `/v1/me/episodes/{id}` | ✓ |  | 1724 |
| GET | `/v1/me/flags` | ✓ |  | 1230 |
| GET | `/v1/me/inbox` | ✓ |  | 1540 |
| POST | `/v1/me/inbox/{id}/decide` | ✓ |  | 1548 |
| POST | `/v1/me/password` | ✓ |  | 1152 |
| GET / POST | `/v1/me/pats` | ✓ |  | 2702 |
| DELETE | `/v1/me/pats/{id}` | ✓ |  | 2748 |
| GET | `/v1/me/pats/audit` | ✓ |  | 2739 |
| GET / PUT | `/v1/me/persona` | ✓ |  | 1237 |
| GET | `/v1/me/persona/sessions` | ✓ |  | 1521 |
| GET | `/v1/me/persona/stats` | ✓ |  | 1534 |
| POST | `/v1/me/profile` | ✓ |  | 1193 |
| GET / POST | `/v1/me/relationships` | ✓ |  | 1366 |
| PUT / DELETE | `/v1/me/relationships/{id}` | ✓ |  | 1390 |
| POST | `/v1/me/relationships/{id}/invite` | ✓ |  | 1405 |

## /v1/memory

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| PATCH | `/v1/memory/{id}` | ✓ |  | 1807 |
| POST | `/v1/memory/analyze` | ✓ |  | 3730 |
| POST | `/v1/memory/capture` | ✓ |  | 1768 |
| GET | `/v1/memory/conflicts` | ✓ |  | 2192 |
| POST | `/v1/memory/conflicts/resolve` | ✓ |  | 2199 |
| POST | `/v1/memory/conflicts/resolve-single` | ✓ |  | 2211 |
| POST | `/v1/memory/consolidate` | ✓ |  | 1934 |
| GET | `/v1/memory/consolidation-logs` | ✓ |  | 2269 |
| GET | `/v1/memory/context` | ✓ |  | 2078 |
| GET | `/v1/memory/dimensions` | ✓ |  | 2063 |
| POST | `/v1/memory/dimensions/recompute` | ✓ |  | 2069 |
| GET / POST | `/v1/memory/episodes` | ✓ |  | 1880 |
| GET | `/v1/memory/export.gmp` | ✓ |  | 2103 |
| POST / PUT | `/v1/memory/goals` | ✓ |  | 2242 |
| GET | `/v1/memory/identity` | ✓ |  | 2023 |
| POST | `/v1/memory/identity/recompute` | ✓ |  | 2035 |
| GET | `/v1/memory/identity/versions` | ✓ |  | 2029 |
| POST | `/v1/memory/import` | ✓ |  | 2157 |
| POST | `/v1/memory/import/external` | ✓ |  | 2461 |
| GET | `/v1/memory/import/jobs/{id}` | ✓ |  | 2496 |
| GET | `/v1/memory/inbox` | ✓ |  | 1685 |
| POST | `/v1/memory/inbox/decide-batch` | ✓ |  | 1696 |
| GET | `/v1/memory/intent` | ✓ |  | 2090 |
| POST | `/v1/memory/migrate` | ✓ |  | 2278 |
| GET | `/v1/memory/narrative` | ✓ |  | 2047 |
| POST | `/v1/memory/narrative/refresh` | ✓ |  | 2054 |
| GET | `/v1/memory/overview` | ✓ |  | 1994 |
| GET / PUT | `/v1/memory/profile` | ✓ |  | 1836 |
| POST | `/v1/memory/reorganize` | ✓ |  | 1965 |
| GET | `/v1/memory/search` | ✓ |  | 1823 |
| GET / POST | `/v1/memory/sources` | ✓ |  | 2508 |
| GET / DELETE | `/v1/memory/sources/{id}` | ✓ |  | 2593 |
| GET | `/v1/memory/sources/{id}/content` | ✓ |  | 2621 |
| GET | `/v1/memory/sources/{id}/raw` | ✓ |  | 2653 |
| POST | `/v1/memory/sources/{id}/retry` | ✓ |  | 2675 |
| GET | `/v1/memory/state/current` | ✓ |  | 2015 |
| GET | `/v1/memory/stats` | ✓ |  | 1983 |
| GET / PUT | `/v1/memory/working` | ✓ |  | 1858 |

## /v1/obstacles

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET / POST | `/v1/obstacles/cards` | ✓ |  | 3232 |
| DELETE | `/v1/obstacles/cards/{id}` | ✓ |  | 3254 |
| POST | `/v1/obstacles/cards/{id}/trigger` | ✓ |  | 3263 |
| GET / POST | `/v1/obstacles/events` | ✓ |  | 3284 |
| POST | `/v1/obstacles/match` | ✓ |  | 3273 |
| GET | `/v1/obstacles/stats` | ✓ |  | 3300 |

## /v1/onboarding

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET / POST | `/v1/onboarding/step` | ✓ |  | 2298 |

## /v1/plan

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| POST | `/v1/plan/daily-generate` | ✓ |  | 3635 |

## /v1/planner

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| POST | `/v1/planner/clarify` | ✓ |  | 2406 |
| POST | `/v1/planner/generate` | ✓ |  | 2417 |

## /v1/proactive

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/proactive/messages` | ✓ |  | 4258 |
| POST | `/v1/proactive/messages/{id}/feedback` | ✓ |  | 4266 |

## /v1/push

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| POST | `/v1/push/subscribe` | ✓ |  | 4237 |
| POST | `/v1/push/unsubscribe` | ✓ |  | 4246 |
| GET | `/v1/push/vapid-public-key` | — |  | 4233 |

## /v1/reflections

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET / POST | `/v1/reflections` | ✓ |  | 3332 |

## /v1/reviews

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/reviews` | ✓ |  | 3352 |
| POST | `/v1/reviews/generate` | ✓ |  | 3359 |

## /v1/settings

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET / PUT | `/v1/settings` | ✓ |  | 3398 |

## /v1/tasks

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET / POST | `/v1/tasks` | ✓ |  | 2905 |
| PATCH / DELETE | `/v1/tasks/{id}` | ✓ |  | 2986 |
| POST | `/v1/tasks/{id}/breakdown` | ✓ |  | 3073 |
| POST | `/v1/tasks/{id}/checkin` | ✓ |  | 3014 |
| POST | `/v1/tasks/batch-adjust` | ✓ |  | 2936 |
| POST | `/v1/tasks/batch-adjust/undo` | ✓ |  | 2965 |
| GET | `/v1/tasks/today` | ✓ |  | 2897 |

## /v1/tree

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/v1/tree/snapshot` | ✓ |  | 3105 |

## /v1/twin

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| POST / DELETE | `/v1/twin/consent` | ✓ |  | 480 |
| POST | `/v1/twin/samples` | ✓ |  | 490 |
| GET | `/v1/twin/status` | ✓ |  | 472 |

## /v1/waitlist

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| POST | `/v1/waitlist` | — | 云版 | 832 |

## 根路径 / MCP

| 方法 | 路径 | JWT | 云版 | server.mjs 行 |
|---|---|---|---|---|
| GET | `/` | — |  | 448 |
| GET | `/healthz` | — |  | 455 |
| POST | `/mcp` | — |  | 710 |
