# GEDO Web（Next.js 应用）

> 状态：**最新** · 最后核实 2026-12-10（main@bd86f2a）。
> 原 README 中的 Stripe 订阅说明属于云版，已归档到
> [docs/history/2026-07_web-stripe-billing.md](../docs/history/2026-07_web-stripe-billing.md)。

Next.js 16 + React 19 + next-intl（en / zh / ja）。同一份代码构建两个版本，由构建期变量
`NEXT_PUBLIC_GEDO_EDITION` 决定：

| | `oss`（本仓库自托管） | `cloud`（gedo.ai，**代码默认值**） |
|---|---|---|
| 营销页（`/`、`/pricing`、`/blog` 等） | 重定向到 `/auth/login` | 由闭源仓提供，本仓库没有这些页面 |
| `/api/stripe/*`、`/api/sim/*` | 404 | 由闭源仓提供 |
| 前端埋点 | 关闭 | 开启 |

本仓库没有营销首页。**本地开发请设 `NEXT_PUBLIC_GEDO_EDITION=oss`**，否则按 cloud
处理，访问 `/` 会 404（直接打开 `/auth/login` 也可以）。

## 本地开发

先按 [services/backend-api/README.md](../services/backend-api/README.md) 启动后端（`:8787`），然后：

```bash
cd web
npm ci
echo "NEXT_PUBLIC_GEDO_EDITION=oss" > .env.local
npm run dev     # http://localhost:3000 → 跳转 /auth/login
```

浏览器请求 `/api/*` 由 `next.config.ts` 转发到 `BACKEND_ORIGIN`（默认
`http://localhost:8787`），去掉 `/api` 前缀。例如 `/api/v1/me` → `http://localhost:8787/v1/me`。

`web/.env.example` 里大部分是云版变量（Stripe、Parallel You `/sim`），自托管不需要。
开源构建会用到的只有：

| 变量 | 说明 |
|---|---|
| `NEXT_PUBLIC_GEDO_EDITION` | `oss` / `cloud`，构建期内联，改后需重新 build |
| `BACKEND_ORIGIN` | 后端地址，供 `/api` 转发和 SSR 取数；Docker 下为 `http://backend:8787` |
| `NEXT_PUBLIC_API_BASE_URL` | 可选，浏览器直连后端时使用；留空走 `/api` 转发 |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`、`NEXT_PUBLIC_APPLE_SERVICES_ID`、`NEXT_PUBLIC_APPLE_REDIRECT_URI` | 社交登录；留空则不显示按钮。后端需在 `GOOGLE_CLIENT_IDS` / `APPLE_CLIENT_IDS` 中列出同样的 ID |
| `NEXT_PUBLIC_SITE_URL` | 可选，站点绝对地址；服务端拿不到 Host 头时用它推导 `/api` 地址 |
| `NEXT_PUBLIC_DEMO_EMAIL` | 可选，仅 `npm run dev` 时在登录页预填的演示账号 |

## 页面结构（`app/[locale]/`）

| 路由 | 内容 |
|---|---|
| `/auth/login`、`/auth/signup`、`/auth/forgot-password`、`/auth/reset-password`、`/auth/verify` | 账号 |
| `/app`、`/app/today`、`/app/companion`、`/app/memory`、`/app/insights`、`/app/avatar`、`/app/settings` | 主应用：今日、智伴、智忆、洞察、数字分身、设置 |
| `/p/[slug]` | 数字分身公开页 |
| `/embed/[slug]` | 可嵌入的分身挂件 |
| `/privacy`、`/terms` | 法律页面 |

版本判断与路径白名单在 `lib/edition.ts`，路由拦截在 `proxy.ts`（Next 16 的 middleware）。

## 检查与构建

与 CI（`.github/workflows/ci.yml` 的 `web` job）一致：

```bash
npx tsc --noEmit
npm test                                   # vitest
NEXT_PUBLIC_GEDO_EDITION=oss npm run build
```

注意 `next.config.ts` 设置了 `typescript.ignoreBuildErrors: true`，`npm run build`
不会因类型错误失败，类型检查只靠 `tsc --noEmit`。

## Docker

推荐用仓库根目录的 `docker compose`（见根目录 README）。单独构建时，`NEXT_PUBLIC_*`
必须作为 **build arg** 传入，运行时传 `--env-file` 对它们无效：

```bash
docker build -t gedo-web \
  --build-arg NEXT_PUBLIC_GEDO_EDITION=oss \
  --build-arg BACKEND_ORIGIN=http://<backend-host>:8787 \
  .
docker run --rm -p 3000:3000 -e BACKEND_ORIGIN=http://<backend-host>:8787 gedo-web
```
