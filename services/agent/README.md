# GEDO Agent（`services/agent`）

> 状态：**最新** · 最后核实 2026-12-10（main@bd86f2a）。

这个目录**不是独立运行的服务**。它是一个被 backend 直接 import 的代码包：
定时调度、主动关怀类 agent、任务队列和事件总线都在 backend 进程里运行。
Docker 镜像构建时也会把它一起拷进 backend 镜像（见 `services/backend-api/Dockerfile`）。

因此本地开发时必须先在这里装依赖（`node-cron`、`pg-boss`、`pg`）：

```bash
cd services/agent && npm ci
```

## backend 实际用到的部分

| 模块 | 作用 | backend 中的入口 |
|---|---|---|
| `src/scheduler.mjs` | 基于 node-cron 的进程内定时任务注册（`ENABLE_SCHEDULER=false` 可关闭，`SCHEDULER_TZ` 指定时区） | `server.mjs` 注册 daily-plan、task-actions、记忆整合、import-janitor |
| `src/agents/DailyPlanner.mjs` | 早安计划生成（纯函数） | `src/services/daily-plan.service.mjs` |
| `src/triggers/cron.mjs` | 用 pg-boss 注册 stuck-detector（09:00）、care-agent（10:00）、reflector-week（周日 20:00）、reflector-month（月末 20:00） | `server.mjs` 启动后动态 import |
| `src/agents/StuckDetector.mjs`、`CareAgent.mjs`、`Reflector.mjs` | 卡点诊断、情绪/日期关怀、周/月复盘，结果写入主动消息 | 由上面的 pg-boss 任务调用 |
| `src/queue/pgboss.mjs` | pg-boss 封装 | 同上 |
| `src/triggers/listenNotify.mjs` | 打卡完成事件总线（PostgreSQL LISTEN/NOTIFY） | `server.mjs` 的 checkin 接口调用 `emitCheckInDone` |

这些 agent 通过参数拿到 backend 的 `store` 实例，**直接读写 backend 的存储**，
并不经过 HTTP API。

### 有没有 `DATABASE_URL` 的区别

| | 设置了 `DATABASE_URL` | 未设置（默认，含 Docker 自托管） |
|---|---|---|
| pg-boss 任务 | 真实 pg-boss，按 cron 表达式执行 | 内存队列：**忽略 cron 表达式**，进程启动后每 24 小时触发一次 |
| 事件总线 | PostgreSQL LISTEN/NOTIFY | 进程内 EventEmitter |

`ENABLE_PGBOSS_DAILY_PLAN=true` 时 daily-plan 改由 pg-boss 调度；默认由 node-cron 负责。

## 独立的客户端类（backend 未使用）

`PlannerAgent`、`RecallAgent` 是通过 HTTP 调用 backend API 的客户端类，
backend 自身不 import 它们，可用于脚本或外部集成：

```javascript
import { PlannerAgent, RecallAgent, OpenAIProvider } from './services/agent/src/index.mjs';

const llm = new OpenAIProvider(process.env.OPENAI_API_KEY); // 默认模型 'gpt-4'
const planner = new PlannerAgent(userJwt, llm);
const recall = new RecallAgent(userJwt, llm);

await planner.clarifyGoal('我想半年内月薪涨30%');
await recall.recallUpcomingDates(7);
```

- 后端地址取 `API_BASE_URL`（默认 `http://localhost:8787`）。
- `OpenAIProvider` / `MockLLMProvider` 是 `src/index.mjs` 里的示例实现；自定义 provider
  只需实现 `chat(messages)` 并返回 `{ content }`。
- `npm start`（`node src/index.mjs`）只会用 `MockLLMProvider` 初始化这两个类并退出，
  没有常驻进程。

## 环境变量

| 变量 | 用途 |
|---|---|
| `ENABLE_SCHEDULER` | `false` 时不启动 node-cron 任务（测试用） |
| `SCHEDULER_TZ` | 定时任务时区 |
| `DATABASE_URL` | pg-boss 与 LISTEN/NOTIFY 的连接；未设置则走内存实现 |
| `ENABLE_PGBOSS_DAILY_PLAN` | `true` 时 daily-plan 交给 pg-boss |
| `API_BASE_URL`、`GEDO_API_TOKEN` | 仅独立客户端类与 `npm start` 示例使用 |
