# 并行开发手册（worktree-space）

> 本文是模板集，不是教程。每节一段可直接复制的文本，`<...>` 是占位符。
> 前提：仓库 `D:\dsh_work\养护系统复刻` 已在 `main` 且工作区干净。

## 0. 固定参数

| 项 | 值 |
| --- | --- |
| 源仓库 | `D:/dsh_work/养护系统复刻` |
| 容器根 | `D:\dsh_work\worktree-space` |
| 任务目录 | `<容器根>\养护系统复刻\<task-name>` |
| 分支 | `task/<task-name>` |
| 验收门槛 | `none` |
| 前端端口 | 主仓库 5173，任务从 5174 起 |
| 后端端口 | 主仓库 8088，任务从 8089 起 |
| pnpm | `node C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.cjs` |

## 1. 流程

```
① 写规格（可选，需求长时）      docs/spec-<task-name>.md 并提交 main
② 建空间 + 派会话              wts_worktree_space create + prompt
③ 任务会话干活                 在任务目录里改、验证、提交 task/<task-name>
④ 收尾合并                     wts_worktree_space done merge:true
⑤ 汇总                         三个都合完后，写一份总 handoff + docs/README.md 条目
```

---

## 2. 模板 A：极简派活（给指挥会话，一屏以内需求）

```text
建任务 <task-name>：<一句话需求>
```

---

## 3. 模板 B：标准派活（给指挥会话，需求已写成规格文件）

```text
建任务 <task-name>，按下面执行：

规格：docs/spec-<task-name>.md（唯一需求来源，已提交 main）
范围：<要改的文件/目录>
不要动：frontend/src/config/modules.js、其他任务目录
验收：vite build 通过；<页面> 在 5174 打开，<关键交互> 符合预期；控制台 0 错误
交付：handoff/<YYYYMMDD-HHMMSS>-<task-name>.md + docs/README.md 末尾追加一条
约束：只提交 task/<task-name>，不合并、不动 main；需要拍板先问
```

---

## 4. 模板 C：空白会话自建自派（完整，粘进新会话即用）

```text
你要在一个已有前端/后端仓库上用 git worktree 开一条并行任务。按顺序执行，不要手动跑 git worktree。

一、先装载工具
调用 load_worktree_space（一次即可），它会挂载 wts_worktree_space 和 wts_session_tool。

二、项目背景（既定事实，不要再问）
- 仓库：D:\dsh_work\养护系统复刻（main 分支，工作区应干净）
- 技术栈：前端 Vue 3 + Element Plus + ECharts + Vite（frontend/）；后端 Spring Boot 3 + H2（backend/）
- 任务空间容器根：D:\dsh_work\worktree-space
- 验收门槛：none
- 每个 worktree 的 frontend 依赖要单独装：
  node C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.cjs install
- 前端端口从 5174 起，后端从 8089 起
- 不要直接改 frontend/src/config/modules.js（tools/gen.py 的生成物）

三、先检查基线
cd /d/dsh_work/养护系统复刻 && git status --short
输出不为空就停下来报告，不要自行提交或 stash。

四、任务
任务名：<task-name>
规格：<docs/spec-<task-name>.md 或本节内联需求>
范围：<页面/文件/数据层>
不要动：<其它模块、生成物、别的任务目录>

五、用 create 一步建空间并派会话
调用 wts_worktree_space：
  action: "create"
  sourceRoot: "D:/dsh_work/养护系统复刻"
  task: "<task-name>"
  acceptanceKind: "none"
  prompt: <第六节简报原文>

六、交给任务会话的简报（写全，那个会话没有你的上下文）
---
<粘贴模板 D>
---

七、回报
create 成功后给出：任务目录绝对路径、分支名、会话 id、跟进方式。
不要自己再开第二个会话干同一件事。
```

---

## 5. 模板 D：任务会话简报（写进 create 的 prompt）

```text
必读（仓库内，按顺序）：
1. README.md
2. docs/README.md 最后一轮条目
3. handoff/ 下与本次最相关的一份（重点看「环境」「已知的坑」）
4. <规格文件路径>

任务：<按规格执行 / 内联需求>

范围：<要改的文件>
不要动：<生成物、其它模块、别的任务目录>

验收：
- vite build 通过（TMP/TEMP 指到 _tmp/tmp_esb）
- 页面在 5174 打开，<关键交互> 符合预期，截图到 _shots/
- 控制台 0 错误
- 后端如需编译走 tools/build_backend.sh，但脚本里 SRC 写死主仓库，先改成任务目录

交付：
- handoff/<YYYYMMDD-HHMMSS>-<task-name>.md（见模板 E）
- docs/README.md 末尾追加一条同格式条目

约束：
- 只提交 task/<task-name> 分支，不合并、不动 main
- 需要业务拍板先问，不要自行决定
- 提交信息用 "<task-name>: <做了什么>"
```

---

## 6. 模板 E：单任务 handoff

```markdown
# 交接：<任务名>（<日期时间>）

## 一句话
这轮做了什么，结果如何。

## 改了什么
| 文件 | 变化 |
| --- | --- |
| <路径> | <行为> |

## 为什么这样改
约束、被排除的方案、与既有实现的关系。

## 怎么验证的
命令、截图（_shots/xxx.png）、结果、控制台错误数。

## 已知边界 / 待确认
- <未覆盖的情况>
- <需要业务拍板的问题>
```

---

## 7. 模板 F：多任务汇总 handoff（合并后写）

```markdown
# 交接：<主题>——三个并行任务汇总（<日期时间>）

## 一句话
并行完成 A / B / C，已全部合并进 main，当前提交 <hash>。

## 各任务
| 任务 | 分支 | 改的文件 | 行为变化 | 验证 |
| --- | --- | --- | --- | --- |
| A | task/xxx-a | … | … | … |
| B | task/xxx-b | … | … | … |
| C | task/xxx-c | … | … | … |

## 合并顺序与冲突
先合 A → C → B；B 与 C 同改 <文件>，冲突点在 <函数/区块>，按 <口径> 解决。

## 交互影响
- A 改的数据口径是否影响 C 的看板
- 共用的 mock 字段是否被两处重复定义
- 端口/环境是否互相依赖

## 统一验证
合并后在 main 上：vite build、<关键页面>、控制台。

## 遗留待确认
- <业务问题>
- <未处理的边界>

## 单任务文档
- handoff/<A>.md
- handoff/<B>.md
- handoff/<C>.md
```

---

## 8. 速查

| 场景 | 命令 / 做法 |
| --- | --- |
| 确认当前分支 | `git branch --show-current` |
| 看空间列表 | `wts_worktree_space action:"list"` |
| 看任务会话 | `wts_session_tool action:"status" sessionId:"<id>"` |
| 装依赖 | 在任务目录的 `frontend/` 下跑 pnpm（见第 0 节） |
| 前端起服务 | `node node_modules/vite/bin/vite.js --port 5174 --strictPort --host 127.0.0.1` |
| 构建 | `TMP=D:/dsh_work/养护系统复刻/_tmp/tmp_esb TEMP=<同路径> node node_modules/vite/bin/vite.js build` |
| 收尾 | `wts_worktree_space action:"done" task:"<task-name>" merge:true deleteBranch:true` |
| 看合并前差异 | `git log --oneline main..task/<task-name>` |

## 9. 合并前 checklist

- [ ] 任务分支已提交，工作区干净
- [ ] `vite build` 通过
- [ ] 关键页面截图在 `_shots/`
- [ ] `handoff/<任务>.md` 已写
- [ ] `docs/README.md` 已追加条目
- [ ] 没有改 `frontend/src/config/modules.js`
- [ ] 三个任务若同改一个文件，合并顺序已定
