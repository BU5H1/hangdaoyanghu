# 交接文档：琼州海峡航道养护复刻（船舶动态 / AIS·北斗接入 初始化后）

生成时间：2026-11-26 17:20　上一份：`handoff/1126-1647-handoff-vessel-stats-20261126.md`（船舶查询 + 统计分析交付后）

## 0. 本会话一句话

按"接入船舶定位系统 / AIS / 北斗定位数据，实时获取工作船舶的位置、航速、航向、航行轨迹、作业状态、作业区域"这条需求，把数据库里对应的三张「工作船舶」动态表初始化完（建表 + 5 个字典 + 种子 + 菜单 + 文档 + 截图），并顺手给生成器补了「列宽可配」能力。

## 1. 交付内容

### 1.1 三张表（`tools/model_e.py`，手写，勿被生成器覆盖）

| 表 | 中文 | 接口 | 种子 |
| --- | --- | --- | --- |
| `shp_position_terminal` | 船舶定位终端 | `/api/shp/position-terminal/page` | 56 台 |
| `shp_realtime_status` | 船舶实时状态 | `/api/shp/realtime-status/page` | 42 条（每船 1 条快照） |
| `shp_track` | 船舶轨迹 | `/api/shp/track/page` | 1176 个历史点 |

- 为什么单开 `model_e.py`：设计书生成的 `tools/model_d.py` 是 `gen_doc_model.py` 自动产物，且 `write_model()` 只序列化 `F(c,l,t)`、**不写 `dict=` / `req=`**，在 model_d 里既加不了字典也会被重跑覆盖。故新建手写模块，并在 `tools/model.py` 里用 `OVERRIDE_KEYS = {"shp_realtime_status","shp_track"}` 把 model_d 的同名旧定义滤掉；`gen_doc_model.py` 的 `EXISTING` 也拼上 model_e，重跑不会再生成重复表。
- 字段要点：`shp_realtime_status` 18 列（ship_id/ship_name/vessel_no/unit_name/terminal_no/collect_at/lon/lat/geom/speed/course/heading/nav_status/work_status/work_area/current_task_id/current_task/data_source）；`shp_track` 14 列（少了 work_status / current_task）；`shp_position_terminal` 16 列（terminal_no 必填、terminal_type、vendor、device_model、comm_mode、card_no、install_date、install_pos、report_interval、last_heartbeat、run_status、ship_* / unit_name）。
- 原设计书把 lon/lat 推断成 `dec:10,7`、航速 `dec:12,3`、course/heading/work_area/current_task_id 推断成 `str:128`，本次按语义改为 `dec:10,6 / dec:6,2 / dec:6,1 / long`，并给 ship_name 等列加了显式列宽。

### 1.2 新增 5 个字典（`tools/model.py` 的 `DICTS`）

`ship_nav_status`（sailing 航行中 / working 作业中 / anchor 锚泊 / standby 待命 / offline 离线）、`pos_source`（AIS / 北斗 / 定位终端 / 多模）、`pos_terminal_type`（AIS终端 / 北斗终端 / 4G定位终端 / 多模终端）、`pos_comm_mode`（4G / 北斗短报文 / 卫星 / 4G+北斗）、`pos_run_status`（在线 / 离线 / 故障 / 停用）。

### 1.3 种子口径（`tools/gen_seed.py` 船舶循环之后）

- 基准时刻 `2026-11-26 16:30:00`，第 j 艘船错开 `j*13 s`。
- 航行状态映射：在航作业 → sailing（`j % 4 == 1` 的 4 艘为 **working 作业中**）、停泊待命 → anchor、维修保养 → standby、停航封存 → offline。
- 终端：每船 1 台，按 4 类轮换；`j % 3 == 0` 再加 1 台北斗短报文备份终端（共 56）。运行状态：offline 船记「停用」、`j % 13 == 7` 记「故障」、其余「在线」。
- 轨迹：在航船 48 点 / 间隔 30 min（近 24 h），非在航船 8 点 / 间隔 2 h；在航点叠加正弦摆动，航向用相邻点 `atan2` 算方位角，船艏向 = 航向 + 6°；泊位船只在原地小幅漂移且不报航向。
- `class T` 加 `KEEP_AUDIT = ("shp_position_terminal","shp_realtime_status","shp_track")`：这三张表保留显式 `create_time`（= collect_at），因为 `BaseCrudController` 默认 `orderByDesc("create_time")`，否则动态数据会被按 2025-09-01 的默认时间排乱。

### 1.4 菜单与列表呈现

- 三张表 `group="基础数据管理"`，自动进菜单；`frontend/src/config/menu.js` 的 `SUB_ORDER['基础数据管理']` 调整为 船舶信息 → 船舶实时状态 → 船舶轨迹 → 船舶定位终端 → 锚地信息 …。
- 生成器补列宽：`tools/gen.py` 的 `gen_web_config()` 现在接受字段上的 `w` 键（`F(..., w=150)`），且**显式 `w` 优先于 datetime→160 / text→220 的默认宽度**；`frontend/src/views/ListView.vue` 改为 `:min-width="c.width || colWidth(c)"`。本次给 ship_name=150、lon/lat=110、speed/course=100、last_heartbeat=170。

### 1.5 数据展示页：去掉蓝色描边与驻光高亮

`frontend/src/views/OneMapView.vue` 里省界 GeoJSON 原来是 `className: 'prov-glow'` + `color: '#3fd0ff'` 描边 + `drop-shadow` 青色驻光，页面上一圈很重的蓝色发光轮廓。现改为 `stroke: false`，去掉 `prov-glow` 类与对应 CSS，只保留 `fillColor: '#cfdcec'` 的极淡中性填充（海南 0.05 / 广东 0.03）用来区分陆海。截图：`_shots/onemap_clean.png`（改造前对照 `_shots/onemap_before_clean.png`）。

## 2. 验证结果
- `python tools/gen.py` → `tables=197 java_files=788`（196 → 197）。
- `python tools/gen_seed.py` → `data.sql bytes=1317880`；`python tools/check_seed.py` → `problems=0`；`python tools/gen_docs.py` → `docs ok 197`（`docs/api.md` 有 3 处、`docs/database-design.md` 有 4 处命中三张新表）。
- 接口（`POST /api/auth/login {"username":"admin","password":"admin123"}` 取 token）：
  - `/api/shp/realtime-status/page` total=42；按 `nav_status` 过滤 sailing 17 / working 4 / anchor 7 / standby 7 / offline 7（合计 42）；`work_status` 在航作业 21 / 停泊待命 7 / 维修保养 7 / 停航封存 7。
  - `/api/shp/track/page` total=1176；首行 琼港航海口005 2026-11-26 16:30:00，航速 7.49、航向 71.2。
  - `/api/shp/position-terminal/page` total=56；终端类型 AIS 11 / 北斗 25 / 4G 10 / 多模 10，运行状态 在线 46 / 故障 3 / 停用 7。
  - 字段均为 camelCase（`terminalNo/collectAt/navStatus/workArea/dataSource`）。
- 截图（`_shots/`，均已目视确认）：`shp_realtime_status.png`（42 条，含「作业中」行）、`shp_track.png`（1176 条 + 分页 118 页）、`shp_position_terminal.png`（56 条，最后心跳时间完整显示）。

## 3. 本机运行状态（下次接手先探活）

- 后端 8088：jar `D:/guanzhou/yh_build4/backend/target/maintenance.jar`，命令
  `mkdir -p /d/guanzhou/yh_build4/tmp && export JAVA_HOME=D:/guanzhou/.tools/jdk-17.0.2 && cd /d/guanzhou/yh_build4/backend/target && "$JAVA_HOME/bin/java" -Djava.io.tmpdir=D:/guanzhou/yh_build4/tmp -jar maintenance.jar --spring.profiles.active=dev`
- 前端 5173：`export PATH="C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin:$PATH"`，然后
  `node "C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.mjs" dev --host 127.0.0.1 --port 5173 --force`
- 探活：`curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8088/api/auth/captcha`、`curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:5173/`（都应为 200）。

## 4. 必守约定与本次新踩的坑

沿用上一份 handoff 第 4 节全部约定（生成链顺序、`modules.js` 禁止手改、改数据必须重建 jar、JVM 必须在 `D:/guanzhou/yh_build4` 下跑、改 `.vue` 要 `--force` 重启 vite、截图走 `tools/shot.cjs` 后台 job）。本次新增：

- **pnpm 路径**：`C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.mjs`（写成 `.../node/bin/pnpm/bin/pnpm.mjs` 会 `MODULE_NOT_FOUND`）。
- **后台 job 的 `exit code 4294967295`** 只是被 `Stop-Process` 或包裹脚本退出，不代表失败；用 `netstat` + curl 判定服务状态。
- **`gen.py` 列宽顺序**：显式 `w` 必须放在 datetime/text 默认宽度之后赋值，否则会被覆盖（已在 `gen_web_config()` 里调好）。
- 用正则解析 `db/data.sql` 统计分布不可靠（含逗号的数值/文本会错列），要数字就走接口按 `?nav_status=` 等逐值 count。

## 5. 可继续的方向

1. 把「定位终端 + 实时状态 + 轨迹」做成一张真正的动态地图页（Leaflet 轨迹线 + 最新点位 + 按船筛选），目前只有三张通用列表。
2. 实时状态页加「一键模拟上报」入口（往 `shp_realtime_status` 追加一条并把旧快照覆盖），演示动态感更强。
3. `shp_geofence` / `shp_geofence_alarm` —— **已完成**：两个表已搬进 `tools/model_e.py` 并补了种子、字典与四页签监管面板，见 `handoff/1126-1805-handoff-geofence-supervision-20261126.md`。
4. 轨迹表按设计书应"按日期分区"，MySQL 侧可加 `PARTITION BY RANGE (TO_DAYS(collect_at))`，H2 侧不建分区。
5. 统计页可加「船舶动态」维度（在航率、单船日均里程、轨迹点数量）。
