# GEDO — Open-Source Personal Growth OS

[English] | 中文见下方

**GEDO** is a self-hostable personal growth system: an AI companion with a real,
layered memory (智忆), goal planning & execution (OKR / todo breakdown), a life-dimension
map (Life Flower), daily reflection, and a publishable **digital persona** that can chat
with visitors on your behalf — all running on **your** server, with **your** LLM key.

This repository is the open-source core of [gedo.ai](https://gedo.ai)
(open-core model — the hosted cloud edition layers billing, mobile apps and
managed operations on top of this codebase).

## Highlights

- **Memory OS** — episode capture, consolidation, entity codex, hybrid retrieval
  (BM25 + local embeddings + rerank), eight-dimension life assessment.
- **Companion chat** — GenUI cards, daily brief, daily question, reviews & reflections.
- **Goals & execution** — goal clarify → plan → decompose → daily plan → check-ins.
- **Digital persona** — publish a public page (`/p/<slug>`), embeddable widget, and an
  MCP endpoint so other AI tools can talk to your persona.
- **Capability exchange** — personal memory MCP server (PAT-scoped), connector
  directory, confirm-before-write capture queue.
- **Source import** — NotebookLM-style import center (files / chat exports) with a
  review queue.
- **Privacy-first defaults** — local Ollama embeddings, zero telemetry in OSS builds,
  full data export (`.gmp` open format).

## Quickstart (Docker)

Requirements: Docker + Docker Compose and one LLM key (Anthropic recommended; OpenAI also works).

```bash
git clone https://github.com/GedoLabs/OpenGedo.git && cd OpenGedo
# docker compose reads variables from the shell or from a .env file in the REPO ROOT
echo "JWT_SECRET=$(openssl rand -hex 32)" > .env
echo "ANTHROPIC_API_KEY=<your key>" >> .env
docker compose up -d
```

Open http://localhost:3000 — you land on the login page; registration is open
(no invite code in OSS builds).

Where configuration goes (details: [docs/reference/configuration.md](docs/reference/configuration.md)):

- **Root `.env`** — only the variables listed under `backend.environment` in
  `docker-compose.yml`: `JWT_SECRET`, `ANTHROPIC_API_KEY`, `LLM_PROVIDER`,
  `OLLAMA_BASE_URL`, `PUBLIC_BASE_URL` (also used as the CORS origin), `ENABLE_LLM`.
  Setting these in `services/backend-api/.env` has no effect under Docker.
- **`services/backend-api/.env`** — everything else (copy from `env.example`). It is
  copied into the backend image at build time, so run `docker compose up -d --build`
  after changing it, and don't publish that image.

Optional:

- **Local embeddings** (semantic memory recall): run Ollama on the host with
  `ollama pull bge-m3`, then add `OLLAMA_BASE_URL=http://host.docker.internal:11434`
  to the root `.env` (on Linux, use the host's IP or add an `extra_hosts` entry).
  Without it, recall falls back to keyword (BM25) search.
- **OpenAI instead of Claude**: `OPENAI_API_KEY` in `services/backend-api/.env` and
  `LLM_PROVIDER=openai` in the root `.env`.
- **Local / offline LLM**: `LLM_PROVIDER=ollama` does **not** switch chat to Ollama.
  Set `GEDO_LLM_BASE_URL` (an OpenAI-compatible endpoint such as
  `http://host.docker.internal:11434/v1`) and `GEDO_LLM_MODEL` in
  `services/backend-api/.env`; add `GEDO_SOVEREIGN_MODE=1` to block all external LLM calls.
- **Social login**: `GOOGLE_CLIENT_IDS` / `APPLE_CLIENT_IDS` in `services/backend-api/.env`,
  plus the matching `NEXT_PUBLIC_*` values as `app.build.args` in `docker-compose.yml`.
  Unset = buttons hidden.
- **Email** (password reset etc.): `RESEND_API_KEY` in `services/backend-api/.env`.
  Unset = emails silently skip.
- **Restricted regions**: Node's fetch ignores the system proxy; set `ANTHROPIC_PROXY`
  or `HTTPS_PROXY` in `services/backend-api/.env` (see `env.example`).

## Development (no Docker)

```bash
# the backend imports services/agent (scheduler, agents) — install both
cd services/agent && npm ci
cd ../backend-api && npm ci && cp env.example .env
#   edit .env: GEDO_EDITION=oss (the template says cloud), JWT_SECRET, ANTHROPIC_API_KEY
npm run dev                                                    # :8787
# web (another terminal, from the repo root)
cd web && npm ci && echo "NEXT_PUBLIC_GEDO_EDITION=oss" > .env.local && npm run dev   # :3000
```

Without `NEXT_PUBLIC_GEDO_EDITION=oss` the web app builds as `cloud`, and `/` returns
404 because the marketing site is not part of this repository.

## Upgrades & your data

- All state lives in plain files under the backend data dir (`GEDO_DATA_DIR`; in Docker,
  `/app/data` on the `gedo_data` volume). Upgrading = pull new code,
  `docker compose up -d --build`; the store adds missing collections automatically at boot.
- **Upgrading a Docker install created before 2026-12**: the old `docker-compose.yml` did
  not set `GEDO_DATA_DIR`, so data was written inside the container
  (`/services/backend-api/data`), not on the volume, and is lost when the container is
  recreated. Back it up first:
  `docker compose cp backend:/services/backend-api/data ./gedo-data-backup`, upgrade, then
  `docker compose cp ./gedo-data-backup/. backend:/app/data && docker compose restart backend`.
- Your memories are portable: `GET /v1/memory/export.gmp` exports everything in
  the open **GMP** format (spec in [`specs/gmp/`](specs/gmp/), Apache-2.0).
- PostgreSQL is **not** used at runtime yet: a schema and migrations ship in
  `services/backend-api/db/` for a future store adapter (see its README). The file
  store is fine for personal / small-team scale.

## Edition switch

This codebase builds two editions from the same source:

| | OSS (this repo, self-hosted) | Cloud (gedo.ai) |
|---|---|---|
| `GEDO_EDITION` / `NEXT_PUBLIC_GEDO_EDITION` | `oss` | `cloud` (code default) |
| Registration | open | invite/capacity managed |
| Billing / quotas | none (unlimited) | subscription tiers |
| Telemetry | none | first-party page beacon |
| Marketing pages / paywall | absent | present |

Cloud-only route handlers stay behind `isCloud()` guards and return 404 in OSS builds.

## Documentation

Start at [docs/README.md](docs/README.md): a map of every document in this repository,
marking which are current and which are historical. Highlights:

- [docs/reference/api-routes.md](docs/reference/api-routes.md) — every backend route (generated from code)
- [docs/reference/configuration.md](docs/reference/configuration.md) — environment variables and where to set them
- Module READMEs: [backend](services/backend-api/README.md) · [agent](services/agent/README.md) ·
  [web](web/README.md) · [db](services/backend-api/db/README.md) · [GMP spec](specs/gmp/v0.1/README.md)

## License

- Code: **AGPL-3.0-only** (see [LICENSE](LICENSE)). © 2026 GEDO PTE. LTD.
- The GMP memory-pack specification under [`specs/gmp/`](specs/gmp/) is licensed
  **Apache-2.0** (see its own LICENSE) so anyone can implement it freely.
- Contributions require a CLA (see [CONTRIBUTING.md](CONTRIBUTING.md)) because the
  same code also ships in the commercial cloud edition.

---

# GEDO — 开源个人成长系统

GEDO 是一套可自主部署的成长系统：带分层长期记忆的 AI 智伴（智忆）、目标规划与执行
（OKR/待办拆解）、生命之花八维图谱、每日一问与复盘，以及可对外发布的**数字分身**
（公开页 + 嵌入挂件 + MCP 端点）。全部跑在**你自己的服务器**上，用**你自己的 LLM key**。

本仓库是 [gedo.ai](https://gedo.ai) 的开源核心（open-core 模式：官方云版在同一套
代码上叠加计费、移动端与托管运维）。

## 快速开始

需要 Docker 和一个 LLM key（推荐 Anthropic，OpenAI 也可）。

```bash
git clone https://github.com/GedoLabs/OpenGedo.git && cd OpenGedo
# docker compose 只从当前 shell 或「仓库根目录的 .env」读取变量
echo "JWT_SECRET=$(openssl rand -hex 32)" > .env
echo "ANTHROPIC_API_KEY=<你的 key>" >> .env
docker compose up -d
```

打开 http://localhost:3000，会进入登录页；开放注册（开源版无邀请码）。

配置放哪里（详见 [docs/reference/configuration.md](docs/reference/configuration.md)）：

- **根目录 `.env`**：只放 `docker-compose.yml` 里 `backend.environment` 列出的变量
  （`JWT_SECRET`、`ANTHROPIC_API_KEY`、`LLM_PROVIDER`、`OLLAMA_BASE_URL`、`PUBLIC_BASE_URL`、
  `ENABLE_LLM`）。这几个写在 `services/backend-api/.env` 里在 Docker 下不生效。
- **`services/backend-api/.env`**：其余变量（从 `env.example` 复制）。它在构建时被拷进
  backend 镜像，改后要 `docker compose up -d --build`，且不要公开发布该镜像。

可选项：本地向量召回把 `OLLAMA_BASE_URL` 写进根 `.env`；纯本地/离线模型不是
`LLM_PROVIDER=ollama`（它不会让对话走 Ollama），而是在 `services/backend-api/.env` 设置
`GEDO_LLM_BASE_URL` + `GEDO_LLM_MODEL`，需要完全不出网再加 `GEDO_SOVEREIGN_MODE=1`；
受限地区在 `services/backend-api/.env` 配 `ANTHROPIC_PROXY`。

## 本地开发（不用 Docker）

```bash
cd services/agent && npm ci          # 后端会 import agent 代码，必须先装
cd ../backend-api && npm ci && cp env.example .env
#   编辑 .env：GEDO_EDITION=oss（模板默认 cloud）、JWT_SECRET、ANTHROPIC_API_KEY
npm run dev                                                    # :8787
# 另开一个终端，在仓库根目录：
cd web && npm ci && echo "NEXT_PUBLIC_GEDO_EDITION=oss" > .env.local && npm run dev   # :3000
```

未设置 `NEXT_PUBLIC_GEDO_EDITION=oss` 时 web 按 cloud 构建，访问 `/` 会 404（营销站不在本仓库）。

## 升级与数据

- 数据都是 `GEDO_DATA_DIR` 下的普通文件（Docker 中为 `gedo_data` 卷上的 `/app/data`）；升级 =
  拉代码后 `docker compose up -d --build`，存储结构启动时自动补齐。
- **2026-12 之前用 Docker 部署的实例**：旧版 compose 没有设置 `GEDO_DATA_DIR`，数据写在容器内
  `/services/backend-api/data`，没有落到卷上，重建容器即丢失。升级前先备份：
  `docker compose cp backend:/services/backend-api/data ./gedo-data-backup`，升级后执行
  `docker compose cp ./gedo-data-backup/. backend:/app/data && docker compose restart backend`。
- 记忆可随身带走：`GET /v1/memory/export.gmp` 按开放的 GMP 格式（Apache-2.0，
  见 `specs/gmp/`）导出全部数据。
- 运行时**尚未使用** PostgreSQL；`services/backend-api/db/` 里的表结构与迁移是为后续存储适配准备的。

## 文档

从 [docs/README.md](docs/README.md) 开始：它列出仓库里每一份文档，并标明哪些是最新、哪些是历史。

## 许可

代码为 **AGPL-3.0-only**（© 2026 GEDO PTE. LTD.）；`specs/gmp/` 规范为 Apache-2.0。
贡献需签署 CLA（原因见 CONTRIBUTING.md：同一代码亦用于商业云版的双许可）。
