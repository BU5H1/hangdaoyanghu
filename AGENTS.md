# AGENTS.md

> 面向刚进入本仓库、没有上下文的 AI Agent。先读本文件，再按需读 `README.md`、`docs/README.md`（逐轮改动台账）、`handoff/` 最新一份交接文档。
> 本文件只写「看代码看不出来、踩过才知道」的东西；能从文件一眼看出的不再重复。

## 1. 项目概览

琼州海峡航道养护**演示系统**（不是生产系统）：Vue 3 + Element Plus + Vite 5 前端，Spring Boot 3.3 + MyBatis-Plus + H2 后端，全部数据为演示编造，未接真实业务。工程骨架复刻自「江苏省航闸养护管理平台」，现已整体换肤为琼州海峡口径。

| 路径 | 性质 | 说明 |
| --- | --- | --- |
| `frontend/src/views/` | 源码 | 78 个 `.vue` 页面；`ListView.vue` 是通用 CRUD 页，其余为手写定制页 |
| `frontend/src/config/menu.js` | 源码（手写） | 侧栏配置与分组顺序 |
| `frontend/src/config/modules.js` | **生成代码** | `tools/gen.py` 产物，26k 行，禁止手改 |
| `frontend/src/router/index.js` | 源码（手写） | 路由、过滤、重定向、登录守卫 |
| `frontend/src/mock/` | 源码 | 演示数据层；新功能默认走这里而不是后端 |
| `frontend/src/api/` | 源码 | axios 封装（`request.js`）与 `crud` 快捷方法 |
| `backend/.../module/<域>/` | **生成代码**（多数） | `controller/entity/mapper/service` 四件套，由 `gen.py` 整体重写 |
| `backend/.../common/` | 源码 | `BaseCrudController`、`R`、`PageResult`、`GlobalExceptionHandler` |
| `backend/.../security/` | 源码 | JWT 拦截器与 `UserContext` |
| `db/schema.sql`、`db/schema-h2.sql`、`db/data.sql` | **生成代码** | 与 `backend/src/main/resources/db/` 同一份 |
| `tools/` | 脚本 | 生成器（`gen.py`/`gen_seed.py`/`gen_docs.py`）、构建（`build.sh`/`build_backend.sh`）、截图（`shot.cjs`） |
| `docs/` | 文档 | `README.md` 逐轮台账（追加式）、`api.md` 与 `database-design.md` 是生成物 |
| `handoff/` | 文档 | 每轮交接文档，新任务开工前读最新一份 |
| `_shots/`、`_tmp/`、`_ref/` | 非源码 | 验证截图 / 临时构建 / 原始参考物料，均在 `.gitignore` 内 |

数据流：页面 → `src/mock/*.js`（多数新功能）或 `src/api` → 后端 `/api/{模块}/*` → `BaseCrudController` → H2 内存库。

## 2. 常用命令

本机 PATH 里**没有** node / python / pnpm / java，用绝对路径：

- node：`C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin/node.exe`（v24.21.0）
- python：`C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe`
- pnpm：`C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.cjs`
- JDK17 / Maven：`D:/guanzhou/.tools/jdk-17.0.2`、`D:/guanzhou/.tools/mvn.sh`（系统 mvn 不要用）

| 目的 | 命令 | 目录 / 前置条件 |
| --- | --- | --- |
| 装前端依赖 | `"<node>" "<pnpm>" install` | `frontend/`；每个 worktree 各装一次 |
| 起前端 | `"<node>" node_modules/vite/bin/vite.js --port 5173 --strictPort --host 127.0.0.1` | `frontend/`；`/api` 已代理到 8088 |
| 编译后端 | `bash tools/build_backend.sh` | 仓库根；会复制到 `D:/guanzhou/yh_build/backend` 编译再回拷 jar |
| 起后端 | `"D:/guanzhou/.tools/jdk-17.0.2/bin/java.exe" -Djava.io.tmpdir=D:/guanzhou/yh_build/tmp -jar maintenance.jar --spring.profiles.active=dev` | `D:/guanzhou/yh_build/backend/target/`；dev 用 H2 内存库 |
| 前端构建 | `cd frontend && mkdir -p _tmp && TMP="$PWD/_tmp" TEMP="$PWD/_tmp" "<node>" node_modules/vite/bin/vite.js build` | 必须设 `TMP/TEMP`，否则 esbuild 临时目录报错 |
| 代码生成 | `cd tools && "<python>" gen.py` | 改 `tools/model_*.py` 后跑；会重写 DDL、Java 四件套、`modules.js` |
| 重新生成种子 | `cd tools && "<python>" gen_seed.py` | 重写 `db/data.sql` 并复制到后端 resources |
| 重新生成文档 | `cd tools && "<python>" gen_docs.py` | 重写 `docs/database-design.md`、`docs/api.md` |
| 无头截图 | `"<node>" tools/shot.cjs --route "/#/onemap" --out "_shots/x.png" --after 2500 --h 1400 --w 1600` | 需本机 Chrome 与 `D:/guanzhou/shiplock_guangdong_demo/node_modules/ws`；自动用 admin/admin123 登录 |

登录账号：`admin / admin123`（另有 `haikou / sanya / yangpu / xuwen`，密码相同）。
测试 / lint / format / CI：**未发现明确约定**——没有 `test` 脚本、没有 `backend/src/test`、没有 eslint/prettier/editorconfig、没有 CI 配置。验证方式见第 6 节。

## 3. 代码规范与约定

- **语言**：注释、文档、页面文案全部中文；提交信息也用中文。
- **前端组件**：单文件组件 + `<script setup>`，样式写在组件内；不要引入 TypeScript（全仓库 JS）。
- **页面两种形态**：通用页挂在 `modules.js` 的模块 key 上（路由 `meta.moduleKey` → `ListView.vue`）；新需求几乎都写成手写 `.vue`。
- **新功能数据**：默认在 `frontend/src/mock/<域>.js` 造演示数据，页面只从这里取数据与规则函数，不硬编码业务值；文件头写清「需求来源 + 为什么先用本地数据」。后端接口就绪后再整体替换该文件的导出。
- **接口层**：统一用 `src/api/index.js` 的 `crud.{page,list,detail,create,update,remove,removeBatch}`；响应体 `{code,data,msg}` 已被 `request.js` 拦截器解包，页面拿到的是 `data` 本身。
- **后端**：每张表一个 `module/<域>/{entity,mapper,service,controller}`，通用增删改查继承 `common/BaseCrudController`；分页参数 `pageNum/pageSize`，过滤后缀 `_like`（模糊）、`_start/_end`（区间），逻辑删除字段 `delFlag`。
- **命名**：模块 key 蛇形（`biz_channel`、`mat_material`、`mro_energy`、`scale_alarm`），路由路径用 key、下划线原样保留；mock 文件用 kebab（`plan-ops.js`）。
- **提交信息**：仓库既有形态（无强制校验）——`feat(<域>): 做了什么`、`fix(<域>): …`、`handoff: …`、`merge: 合并 main 到 task/<名>（冲突处理说明）`，中文描述为主。

## 4. 禁止或谨慎改动的区域

- `frontend/src/config/modules.js`：生成物。改表结构请改 `tools/model_*.py` 后跑 `gen.py`，否则下次生成会被覆盖。
- `backend/src/main/java/.../module/**`：同样由 `gen.py` 无条件重写（entity/mapper/service/controller 全量）。表级业务逻辑放 `common/BaseCrudController`，或新增不参与生成的手写 Controller；改生成模板就同步改 `tools/gen.py`。
- `db/*.sql`、`backend/src/main/resources/db/*.sql`、`docs/api.md`、`docs/database-design.md`：生成物，手改必丢。
- `frontend/src/config/menu.js` + `frontend/src/router/index.js`：手写但强耦合，见第 7 节「菜单与路由」；下线/新增分组必须两边同时处理，且不要动 `modules.js`。
- `frontend/src/views/OneMapView.vue`：`/onemap`（菜单「台账地图联动」）与通配兜底都在用，删除会导致整站默认页与旧链接 404。
- 演示数据（`src/mock/`、`db/data.sql`）是给甲方看的口径，改动要同步 `docs/README.md` 台账，别只改代码。
- `.worktree-space/`、`docs/parallel-dev.md` 当前未跟踪，**未确认是否入库**，不要顺手 `git add`。

## 5. 环境与配置

- 无 `.env` 约定；后端配置在 `backend/src/main/resources/application{,-dev,-prod}.yml`，端口 8088，`/api` 代理自 5173。
- dev profile：H2 内存库 + 启动时执行 `db/schema-h2.sql` 与 `db/data.sql`（`spring.sql.init.mode=always`），**重启即重置数据**；prod 需手工建库导 SQL。
- 令牌：登录后存 `localStorage.yh_token`，请求头 `Authorization: Bearer <token>`，12 小时过期；401 会清 token 并跳 `#/login`。
- 被 gitignore 但本地运行必需：`frontend/node_modules`（pnpm install 生成）、`frontend/dist`、`backend/target`（含 `maintenance.jar`）、`_tmp/`（vite 构建临时目录）、`_shots/`（截图，文档引用但不入库，需要留档时 `git add -f`）。
- 本机路径（`D:/guanzhou/.tools`、`D:/guanzhou/yh_build`）是环境事实，换机器需替换；`tools/build_backend.sh` 与 `tools/build.sh` 都写死了这些路径。

## 6. 验证要求（改完才算完成）

1. **前端改动**：`vite build` 必须 exit 0（按第 2 节的 `TMP/TEMP` 写法）；有 >500 kB chunk 告警属既有现象，可忽略。
2. **UI 改动**：重启 5173（见坑 1）→ 无头截图或真实浏览器把关键交互走一遍 → 截图放 `_shots/`。
3. **后端改动**：`bash tools/build_backend.sh` → 起 jar → `curl` 关键接口确认 `code=200` 且字段齐全。
4. **台账**：在 `docs/README.md` 的 `## 验证记录` 末尾追加一条：标题（日期）+ 改动文件 + 能力 + 验证数字 + 截图清单；只追加，不改历史条目。
5. 多轮任务收尾时写 `handoff/<YYYYMMDD-HHMMSS>-<主题>.md`（含环境、改动、验证、已知边界），并在 `## 截图（_shots/）` 表补行。
6. 无法验证的部分要明说「未验证」及原因，不要用「应该可以」充当结论。

常见失败：esbuild 临时目录无权限 → 设 `TMP/TEMP` 到工作区；`javac` AccessDenied → 必须走 `build_backend.sh`（不要在仓库内直接 maven）；页面仍显示旧菜单 → 开发服务没重启；旧标签页请求已失效的 hash 资源而白屏 → `router.onError` 已做自愈重载（`dbc4538`），仍不行就硬刷新。

## 7. 已知坑与历史决策（都来自实测与台账，不要重新踩）

1. **Vite 开发服务对仓库内改动不生效**（两次实测：改 `menu.js` / `router/index.js` 后 HMR 与全新无头加载都拿到旧模块）。改完必须重启：`powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 5173 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }"` 再起。验证要看**服务端返回的模块**（`curl -s http://127.0.0.1:5173/src/config/menu.js`），不是源文件。
2. **菜单/路由双层过滤**：下线一个业务分组要同时在 `menu.js` 与 `router/index.js` 的 `REMOVED_GROUPS` 加组名，否则出现「菜单没了但路由还在」；分组顺序由 `menu.js` 末尾 `findIndex + splice` 锚点决定，锚点找不到会静默追加到末尾，改完必须截图核对。例外：`biz_beacon` / `biz_vessel` 已迁出原分组，路由侧单独放行。
3. **地图坐标系**：底图高德瓦片是 GCJ-02，种子坐标与省界 GeoJSON 是 WGS-84，13 级以上点位整体偏东北；需要精确叠加时再统一转换（属已知待办，不是 bug）。leaflet 只认 `[lat,lng]`，业务数据是 `[lng,lat]`，`OneMapView.vue` 已封装 `ll()` / `llAt()`，新绘制代码必须走它们。
4. **骨架屏会摧毁地图/图表实例**：`v-if="loading"` 卸载结果区后再显示，旧的 leaflet 容器已脱离 DOM。正确模式：先关骨架屏 → `await nextTick()` → 用 `map.getContainer() === el` 判断是否重建。
5. **echarts 横向条形点击拿不到 target**：`chart.on('click')` 不触发，用 `chart.getZr().on('click')` + `convertFromPixel()`。
6. **时间格式化不要用 `toISOString()`**（会减 8 小时），按本地时分秒拼接。
7. **字段名不一致**：`/api/base/vessel` 用 `lng/lat`，`/api/shp/realtime-status` 用 `lon/lat`；写跨表逻辑前先看 `docs/api.md` 与既有页面。
8. **并行开发**：一条任务一条分支一个 worktree（`D:\dsh_work\worktree-space\`），前端端口从 5174 起、后端从 8089 起；合并时菜单与路由冲突要「保留双方新增」，历史 merge 提交均按此口径（见 `docs/parallel-dev.md`）。
9. **Capability 边界**：`_ref/`、`养护系统mhtml/`、演示视频是设计参照物料，不是运行依赖；`docs/README.md` 里大量历史细节按需查，不要当需求。

