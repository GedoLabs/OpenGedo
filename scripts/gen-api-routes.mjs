#!/usr/bin/env node
/**
 * 从 services/backend-api/src/server.mjs 提取全部 HTTP 路由，生成
 * docs/reference/api-routes.md（该文件不要手改，改代码后重新运行本脚本）。
 *
 * 用法（仓库根目录）：
 *   node scripts/gen-api-routes.mjs           # 重写 docs/reference/api-routes.md
 *   node scripts/gen-api-routes.mjs --stdout  # 只打印，不写文件
 *
 * 识别的写法（与 server.mjs 现有风格一致）：
 *   if (method === 'GET' && pathname === '/v1/x')
 *   if (method === 'GET' && pathname.startsWith('/v1/x/'))
 *   if (method === 'POST' && /^\/v1\/x\/[^/]+\/y$/.test(pathname))
 *   const m = /^\/v1\/x\/([^/]+)$/.exec(pathname);  if (method === 'PATCH' && m)
 * 新增路由若换了写法，这里需要同步扩展，否则会漏在清单外。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SERVER = path.join(ROOT, 'services/backend-api/src/server.mjs');
const OUT = path.join(ROOT, 'docs/reference/api-routes.md');

const lines = fs.readFileSync(SERVER, 'utf8').split('\n');
const METHOD_RE = /method === '(GET|POST|PUT|PATCH|DELETE)'/g;

/** /^\/v1\/x\/([^/]+)(\/a|\/b)?$/ 的源码 → ['/v1/x/{id}', '/v1/x/{id}/a', '/v1/x/{id}/b'] */
function expandRegex(src) {
  let p = src.replace(/^\^/, '').replace(/\$$/, '').replace(/\\\//g, '/');
  p = p.replace(/\(\[\^\/\]\+\)/g, '{id}').replace(/\[\^\/\]\+/g, '{id}');
  const opt = /\(((?:\/[\w/-]+\|?)+)\)\?$/.exec(p);
  if (!opt) return [{ path: p, suffix: null }];
  const base = p.slice(0, opt.index);
  return [{ path: base, suffix: '' }, ...opt[1].split('|').map(s => ({ path: base + s, suffix: s }))];
}

const methodsOn = s => [...s.matchAll(METHOD_RE)].map(m => m[1]);

// 1) const xxxMatch = /^...$/.exec(pathname);
const matchVars = new Map();
lines.forEach(l => {
  const m = /const (\w+) = \/(\^[^ ]+\$)\/\.exec\(pathname\)/.exec(l);
  if (m) matchVars.set(m[1], expandRegex(m[2]));
});

// 2) 路由判断行
const hits = []; // { path, methods, line }
lines.forEach((raw, i) => {
  const s = raw.trim();
  if (!s.startsWith('if (')) return;
  const variants = [];
  for (const m of s.matchAll(/pathname === '([^']+)'/g)) variants.push({ path: m[1], suffix: null });
  for (const m of s.matchAll(/pathname\.startsWith\('([^']+)'\)/g)) variants.push({ path: `${m[1]}*`, suffix: null });
  for (const m of s.matchAll(/\/(\^\\\/[^ ]+\$)\/\.test\(pathname\)/g)) variants.push(...expandRegex(m[1]));
  for (const [v, vs] of matchVars) {
    if (new RegExp(`\\b${v}\\b(?!\\[)`).test(s) && !s.includes('.exec(')) variants.push(...vs.map(x => ({ ...x, matchVar: v })));
  }
  if (!variants.length) return;

  const same = methodsOn(s);
  if (same.length) {
    for (const v of variants) if (v.suffix === null || v.suffix === '') hits.push({ path: v.path, methods: same, line: i + 1 });
    return;
  }
  // 行内无 method：在块内（括号配平）找 method 分派，可带 xxxMatch[2] === '/suffix' 条件
  let depth = 0;
  for (let j = i; j < Math.min(i + 120, lines.length); j++) {
    const lj = lines[j];
    if (j > i) {
      const ms = methodsOn(lj);
      if (ms.length) {
        const suf = /\[2\] === '([^']+)'/.exec(lj);
        const none = /!\w+\[2\]/.test(lj);
        for (const v of variants) {
          const fits = v.suffix === null || (suf ? v.suffix === suf[1] : none ? v.suffix === '' : true);
          if (fits) hits.push({ path: v.path, methods: ms, line: i + 1 });
        }
      }
    }
    depth += (lj.match(/{/g) || []).length - (lj.match(/}/g) || []).length;
    if (j > i && depth <= 0) break;
  }
});

// 3) 合并同路径，计算鉴权 / 版本标记
const byPath = new Map();
for (const h of hits) {
  const e = byPath.get(h.path) || { path: h.path, methods: new Set(), line: h.line };
  h.methods.forEach(m => e.methods.add(m));
  e.line = Math.min(e.line, h.line);
  byPath.set(h.path, e);
}
const routeLines = [...new Set(hits.map(h => h.line))].sort((a, b) => a - b);
for (const e of byPath.values()) {
  const next = routeLines.find(n => n > e.line) || e.line + 40;
  const block = lines.slice(e.line - 1, next - 1).join('\n');
  e.auth = /requireUser\(/.test(block);
  const head = lines.slice(e.line - 1, e.line + 3).join('\n');
  e.cloudOnly = /isCloud\(\)/.test(head) && /not_found/.test(head);
}

const ORDER = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const groupOf = p => {
  if (p.startsWith('/public/')) return '/public（公开端点）';
  const m = /^\/v1\/([^/]+)/.exec(p);
  return m ? `/v1/${m[1]}` : '根路径 / MCP';
};
const groups = new Map();
for (const e of byPath.values()) {
  const g = groupOf(e.path);
  if (!groups.has(g)) groups.set(g, []);
  groups.get(g).push(e);
}

const pairs = [...byPath.values()].reduce((n, e) => n + e.methods.size, 0);
let md = `# 后端 API 路由清单

> 状态：**最新 · 自动生成**。由 \`node scripts/gen-api-routes.mjs\` 从
> \`services/backend-api/src/server.mjs\` 提取，**请勿手改**；改路由后重新运行脚本。
> 共 ${byPath.size} 个路径、${pairs} 个「方法 + 路径」组合。

说明：

- **JWT 列**：✓ 表示处理函数调用了 \`requireUser\`，需 \`Authorization: Bearer <JWT>\`。
  「—」表示不走 JWT：公开端点、请求体带一次性 token（邮箱验证、退订）、
  \`/mcp\` 用个人访问令牌（PAT），或 webhook 用共享密钥。具体以源码为准。
- **云版**：标记的路由在开源构建（\`GEDO_EDITION=oss\`）中直接返回 404。
- \`*\` 结尾表示按前缀匹配（\`pathname.startsWith\`），\`{id}\` 为路径参数。
- 请求/响应字段请看源码行号处的处理函数；\`services/backend-api/openapi.yaml\`
  只描述了其中一部分早期接口（见 [docs/README.md](../README.md)）。
`;
for (const [g, list] of [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  md += `\n## ${g}\n\n| 方法 | 路径 | JWT | 云版 | server.mjs 行 |\n|---|---|---|---|---|\n`;
  list.sort((a, b) => a.path.localeCompare(b.path));
  for (const e of list) {
    const ms = [...e.methods].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).join(' / ');
    md += `| ${ms} | \`${e.path}\` | ${e.auth ? '✓' : '—'} | ${e.cloudOnly ? '云版' : ''} | ${e.line} |\n`;
  }
}

if (process.argv.includes('--stdout')) {
  process.stdout.write(md);
} else {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, md);
  console.log(`wrote ${path.relative(ROOT, OUT)} — ${byPath.size} paths, ${pairs} method+path pairs`);
}
