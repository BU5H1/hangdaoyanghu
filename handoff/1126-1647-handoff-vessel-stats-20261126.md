# 交接文档：琼州海峡航道养护复刻（船舶查询 + 统计分析交付后）

生成时间：2026-11-26 16:40（Etc/GMT-8）
工作目录：`D:/dsh_work/养护系统复刻`（下称 WORK）
本会话聚焦：①船舶信息页按功能描述补多维度查询 ②船舶信息页右上角新增「统计分析」入口与统计子页面。两项均已交付并截图验证。

> 更早的历史进展写在 `WORK/.scratch/handoff/20261125-151540-413-专项养护项目改造.md` 顶部的「进展」段（含专项养护改造、琼州海峡换肤、航标增删改、数据展示地图、数据库补齐 149 表、船舶全要素档案等）。本文件只记录 2026-11-26 下午之后的状态，不重复那里的细节。

## 1. 项目与当前能力（详情见现有文档，勿重复阅读代码）

- 技术栈：Spring Boot 3 + Java 17 + MyBatis-Plus + H2（dev）/ MySQL 8（prod）+ Vue 3 + Element Plus + ECharts + Leaflet + Vite。
- 业务：复刻「江苏省航闸养护管理平台」，已整体换肤为「琼州海峡航道养护」演示数据（编造）。
- 数据规模：196 张表（原 47 + 按设计说明书补齐 149）；种子含 42 艘船舶、111 个航标、71 条航道（692.5 km）、8 座船闸、30 锚地、36 整治建筑物、30 水上服务区、3 条 2026 专项养护项目。
- 文档入口（先读这些，不要从代码反推）：
  - `WORK/docs/README.md`：功能清单、生成器用法、验证记录、截图表（本次已更新船舶查询与统计页）
  - `WORK/docs/database-design.md`、`WORK/docs/api.md`：由生成器产出
  - `WORK/docs/数据库差距分析.md`：设计书 168 表 vs 原 47 表的对照与 17 张映射表字段差异（约 220 列，仅清单未改表）
  - `WORK/_ref/pages/`：原系统页面快照（视觉基准）

## 2. 本会话交付内容

### 2.1 船舶信息：多维度查询（已交付）
- 数据层（唯一事实源 `WORK/tools/model_a.py`，字典在 `tools/model.py`）：
  - `biz_vessel` 新增 7 列：`work_status / sailing_area / maintenance_cycle / energy_level / cert_status / lng / lat`；
  - 新增 5 个字典：`vessel_work_status`（在航作业 / 停泊待命 / 维修保养 / 停航封存）、`vessel_area`（琼州海峡 / 海口湾 / 洋浦港区 / 八所港区 / 三亚湾 / 环岛沿海 / 内河航道）、`vessel_cycle`（月度 / 季度 / 半年 / 年度）、`vessel_energy`（一级 / 二级 / 三级）、`vessel_cert_status`（有效 / 即将到期 / 已过期）；
  - `search` 扩到 8 条等值/模糊条件。
- 种子（`WORK/tools/gen_seed.py` 约 404 行起）：12 个港口经纬度 `vcoord`、城市→航行区域 `vareas`；证书状态由有效期推导（< 2026-11-26 已过期、≤ 2027-11-26 即将到期、否则有效）；作业状态 6 循环（在航 21 / 停泊 7 / 维修 7 / 封存 7）、维保 4 档、能耗 3 档、经纬度 ±0.01 抖动。
- 前端 `WORK/frontend/src/views/VesselView.vue`：
  - 筛选面板两行：行1 单位 / 船舶种类 / 作业状态 / 航行区域 / 证书状态 / 船名；行2 维保周期 / 能耗等级 / 坐标（经度 min~max、纬度 min~max 四个 el-input-number）+ 查询 / 重置；
  - `load()` 下发 `lng_start/lng_end/lat_start/lat_end` —— 后端通用 `BaseCrudController` 把 `_start/_end` 映射为 `>=`/`<=`，无需新接口；
  - 列表新增作业状态 / 航行区域 / 证书状态三列（tag 配色），CSV 27 列；详情弹窗补 7 个新字段。

### 2.2 船舶统计分析子页面（已交付）
- 入口：`AppLayout.vue` 面包屑行新增 `<div id="crumb-actions">`（`margin-left:auto`），`VesselView.vue` 用 `<Teleport to="#crumb-actions">` 注入蓝色「统计分析」按钮 → `router.push('/vessel-stats')`。该容器可复用给其他页面。
- 路由：`WORK/frontend/src/router/index.js` 新增 `{ path: 'vessel-stats', name: 'vesselStats', meta: { title: '统计分析', group: '基础数据管理', parent: '船舶信息' } }`，面包屑自动三段。
- 页面：`WORK/frontend/src/views/VesselStatsView.vue`（ECharts），内容：
  - KPI 6 卡：在册 42 / 在航 21（50%）/ 总吨位 525 t / 平均船龄 7.6 年 / 证书异常 28（即将到期 14 + 已过期 14）/ 管理单位 21 家；
  - 图 6 张：船舶种类横向柱、作业状态环形、航行区域横向柱、管理单位 TOP10、建造年份面积折线、证书有效期分布柱；
  - 分类汇总报表（按种类：数量 / 总长合计 / 总吨位 / 平均总长 / 在航 / 证书异常 / 占比 + `show-summary` 合计行）；
  - 逐船统计台账明细表（序号/船名/编码/种类/管理单位/建造年份/船龄/总长/总吨位/作业状态/证书状态）；
  - 「导出台账」CSV（BOM + 分类汇总行）。
- 数据全部由 `crud.page('base/vessel', { pageNum: 1, pageSize: 500 })` 前端聚合，未新增后端接口。

### 2.3 截图（均已目视确认，位于 `WORK/_shots/`）
- `vessel_query_list.png`：两行筛选 + 42 条列表
- `vessel_query_filtered.png`：航行区域=琼州海峡 + 证书状态=即将到期 → 9 条
- `vessel_query_detail.png`：详情新增字段
- `vessel_list_crumb.png`：列表页右上角「统计分析」入口
- `vessel_stats.png`：统计页上半（KPI + 六图）
- `vessel_stats_ledger.png`：统计页下半（分类汇总 + 逐船台账）
- `vessel_stats_from_list.png`：点击入口后的跳转结果（三段面包屑）

### 2.4 文档已同步
- `WORK/docs/README.md`：船舶功能描述、验证记录（含各维度计数与组合命中 9 条）、截图表 4 行。
- `WORK/.scratch/handoff/20261125-151540-413-专项养护项目改造.md`：顶部新增 16:15（查询）与 16:30（统计页）两段进展。

## 3. 本机运行状态（下次接手先探活，job id 会变）

- 服务已改为**脱离 DSH job 的常驻进程**：宿主会在几分钟内回收后台 job（表现为 `exit code 4294967295`，8088/5173 同时掉线），因此改用 PowerShell `Start-Process` 常驻启动。当前后端 java PID 22032、前端 node PID 24704（vite 父进程），8088 与 5173 均 200。
- 常驻启动脚本：`D:/guanzhou/start_yh.ps1`（直接拉起 java）与 `D:/guanzhou/start_vite.ps1`（cd 到 ASCII junction `D:/guanzhou/yh_fe` → WORK/frontend，规避 PowerShell 对中文 WorkingDirectory 的 DirectoryNotFound）；日志在 `D:/guanzhou/yh_build4/tmp/backend.out.log`、`vite.out.log`。
- 后端：8088，jar = `/d/guanzhou/yh_build4/backend/target/maintenance.jar`；启动命令：
  ```bash
  mkdir -p /d/guanzhou/yh_build4/tmp && export JAVA_HOME=D:/guanzhou/.tools/jdk-17.0.2
  cd /d/guanzhou/yh_build4/backend/target && "$JAVA_HOME/bin/java" -Djava.io.tmpdir=D:/guanzhou/yh_build4/tmp -jar maintenance.jar --spring.profiles.active=dev
  ```
  探活：`curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8088/api/auth/captcha`（期望 200）。dev 用 H2 内存库，重启即回种子。
- 前端：5173，启动：
  ```bash
  export PATH="C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin:$PATH"
  cd /d/dsh_work/养护系统复刻/frontend && node "C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.mjs" dev --host 127.0.0.1 --port 5173 --force
  ```
- 访问：<http://127.0.0.1:5173>；演示账号见 `docs/README.md`（admin 与四个市级账号，密码相同）。
- 工具链路径：Python `C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe`（读大文件用 read 分段，单次约 708 行）；Node 同前缀 `node/bin`；JDK17/Maven 在 `D:/guanzhou/.tools`；后端构建脚本 `WORK/tools/build_backend.sh`，用 `YH_BUILD=/d/guanzhou/yh_build4/backend bash tools/build_backend.sh`（约 12–70 s，视表数量）。

## 4. 必守约定与已踩过的坑

- **改表结构只改 `tools/model_*.py`**（model.py 聚合 a/b/c/d），然后依次 `python tools/gen.py` → `gen_seed.py` → `check_seed.py`（期望 problems=0）→ `gen_docs.py`。`frontend/src/config/modules.js` 是生成文件，禁止手改。
- **改数据后必须重建后端**：build 脚本会把 `db/data.sql` 打进 jar，不重建仍是旧种子。重建前先停掉 8088 的 java，否则 rm 目录报 Device or resource busy。
- **JVM 不能写 WORK 目录**（DSH 沙箱 ACL），所以后端必须在 `D:/guanzhou/yh_build4/backend` 编译运行。
- **改 `.vue` 后必须重启 vite**（`--force`），否则浏览器渲染旧模板——本次反复踩到。
- **vite 端口坑（本次新增）**：重启时若 5173 被残留进程占用，vite 会静默落到 5174，而 `shot.cjs`/浏览器仍打 5173 的旧实例，表现为新路由被 catch-all 重定向回 `/onemap`。处理：`netstat -ano | grep ":5173" | grep LISTENING` 找 PID → `powershell -NoProfile -Command "Stop-Process -Id <PID> -Force"` → 确认 FREE 再重启，并核对日志里的 Local URL 是 5173。
- **杀 java**：`taskkill` 常无效，用 powershell `Stop-Process`。
- **截图**：`node tools/shot.cjs --route "/#/biz_vessel" --out "_shots/x.png" --wait 9000 --after 1500 [--eval "js"]`；必须先 export PATH 到 node/bin；单张 12–18 s，用后台 job + `job_output(wait:true, timeout_ms≤55000)`；route 用模块 key 下划线（`/#/biz_vessel`、`/#/vessel-stats`）。
- **编辑**：`tools.edit` 的 old_string 必须逐字节唯一；缩进易错时先用 `read` 取行文本拼；同一片段出现两次会报 matched 2 times（OPS 的 edit_file 无 replaceAll）。
- **注入脚本**：`--eval` 里只用双引号（bash 用单引号包裹）；Element 下拉要 `.el-select__wrapper` 点击后再从可见 `.el-select-dropdown__item` 里点；列表页第一个 `.filter-form input` 可能是单位下拉的过滤框，别误当名称输入。
- **字典值**：航道等级字典是 ASCII 罗马数字（`"II级"`），不是 Unicode `Ⅱ`；`dicts[type]` 是 `[[value,label],...]`。
- **H2**：URL 已带 `NON_KEYWORDS=YEAR,MONTH,DAY,VALUE,USER,KEY,LEVEL,TYPE,STATUS`；DDL 标识符统一反引号。接口响应是 `{code,msg,data:{records,total}}`。

## 5. 近期可继续的方向（无阻塞项）

1. 统计入口目前只加在船舶信息页；若需要，可把同样模式（`#crumb-actions` + Teleport）推广到航标 / 航道 / 锚地页。
2. 新补齐的 149 张表只有库表、无种子、无菜单（见 `docs/数据库差距分析.md` 第 3、5 节），可挑重点域补种子并挂菜单演示。
3. 17 张映射表与设计书存在约 220 列差异，仅出清单未改表；若要求严格对齐，需在 `tools/model_*.py` 逐表补列并重跑生成链。
4. 统计页可再扩展：按年份/单位筛选、导出 xlsx、把证书到期做成预警列表。

## 6. 建议使用的 skills（供下一个 agent）

- `code-review`：在提交/交付前复核本批前端改动（筛选面板、统计页、Teleport 注入）。
- `diagnosing-bugs`：遇到 vite 端口/热更、后端构建或 H2 数据不一致时按诊断流程走。
- `univer-sheet` 或 `office-xlsx`：若需要把「船舶分类汇总台账」做成正式 xlsx 交付。
- `archify`：若需要把统计口径或页面结构画成架构/流程图给评审。
