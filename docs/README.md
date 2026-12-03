# 琼州海峡航道养护（演示 Demo）

Spring Boot 3 + Vue 3 前后端分离系统。工程骨架由「江苏省航闸养护管理平台」复刻版改造而来（参照 `_ref/` 下 51 个页面快照与 `养护系统演示视频.mkv`），现已整体换肤为琼州海峡航道养护演示：**品牌口径、组织机构、航道/船闸/航标/船舶/锚地/整治建筑物/服务区、计划与专项项目、统计与地图全部改为琼州海峡两岸（海南 + 湛江徐闻/雷州）的编造数据，尚未接入真实业务系统**。

## 目录结构

| 目录 | 内容 |
| --- | --- |
| `docs/` | 数据库设计说明、接口清单、本文件 |
| `db/` | `schema.sql`（MySQL 8）、`schema-h2.sql`（H2 兼容）、`data.sql`（演示数据） |
| `backend/` | Spring Boot 3.3 + MyBatis-Plus 3.5.8，196 个模块的 entity/mapper/service/controller（其中 149 个按设计说明书补齐的新表模块） |
| `frontend/` | Vite 5 + Vue 3.4 + Element Plus 2.7 + Pinia + ECharts 5 |
| `tools/` | 模型定义与代码生成脚本（`model_a/b/c.py`、`model_d.py`、`gen.py`、`gen_seed.py`、`gen_docs.py`、`gen_doc_model.py`）、构建与截图脚本 |
| `_ref/` | 原始 mhtml 快照解包后的页面与资源、视频抽帧 |

## 环境要求

- JDK 17、Maven 3.9（本机在 `D:/guanzhou/.tools`，用 `tools/build_backend.sh` 调用）
- Node.js 18+（本机用 DSH 内置 node v24）与 pnpm
- 开发库：H2 内存库（dev profile 自动建表 + 灌数据）；生产：MySQL 8

## 启动步骤

### 后端（8088）

```bash
bash tools/build_backend.sh          # 在 JVM 可写目录编译并回拷 jar
cd /d/guanzhou/yh_build/backend/target
java -Djava.io.tmpdir=D:/guanzhou/yh_build/tmp -jar maintenance.jar --spring.profiles.active=dev
```

说明：本机 DSH 沙箱下 JVM 无法直接写 `D:\dsh_work`，`build_backend.sh` 会把 `backend/` 复制到 `D:\guanzhou\yh_build` 再编译，产物回拷到 `backend/target/maintenance.jar`。

### 前端（5173）

```bash
cd frontend
pnpm install       # 首次
pnpm dev
```

Vite 已配置 `/api` 代理到 `http://127.0.0.1:8088`。登录账号 `admin / admin123`（另有 haikou / sanya / yangpu / xuwen，对应海口、三亚、洋浦、徐闻四家单位，密码相同）。

### 生产（MySQL）

```sql
CREATE DATABASE jsshyh_maintenance DEFAULT CHARSET utf8mb4;
SOURCE db/schema.sql;
SOURCE db/data.sql;
```

```bash
java -jar maintenance.jar --spring.profiles.active=prod
# application-prod.yml 中改数据库连接；首次启动 spring.sql.init.mode=never，需手工执行脚本
```

## 功能范围

- 登录 / 退出 / JWT 鉴权（Hutool JWT，12 小时有效）
- 14 个一级菜单、197 张业务表的增删改查（通用分页、字段过滤、逻辑删除、字典渲染、CSV 导出）；其中 149 张为按设计说明书补齐的表，其余只挂通用 CRUD 接口、未配菜单与种子（船舶实时状态/轨迹/定位终端 3 张已于 2026-11-26 补种子与菜单入口）
- 数据展示（航道养护一张图）：Leaflet + **高德在线瓦片**（`webrd0{s}.is.autonavi.com` 街道图 `style=8`；`webst0{s}.is.autonavi.com` 卫星影像 `style=6` + 路网注记 `style=8`），左上图例只有状态 / 图层 / 管控区域，底图固定为**高德街道图**（`style=8`，2026-11-28 起移除「暗色 / 街道图 / 卫星影像」三档切换，不再叠反色滤镜，占位底色统一为浅灰 `#dfe8f2`），海南 / 广东两省边界（2026-11-26 起去掉青色描边与 `drop-shadow` 驻光，只用极淡中性填充区分陆海，避免地图上一圈蓝色高亮），只叠加航标点位，按运行状态四色区分（绿=正常 / 红=失常 / 黄=维护中 / 灰=已撤除），左上角图例带各状态数量；点击点位弹出信息气泡（航标名称、编号、灯质灯色、状态、关联终端在线情况）。瓦片联网加载，省界 GeoJSON 在 `frontend/public/geo/`。2026-11-26 起右侧新增「区域管控 / 动态监控 / 告警中心 / 轨迹回放」四页签监管面板：可在地图上绘制电子围栏、作业禁区、安全作业区与航线走廊，按当前船位自动判定非法进入 / 越界驶出 / 偏离航线并落库告警（含处置留痕），同时支持 42 艘工作船实时点位、轨迹回放与图例图层开关；详见下文「电子围栏与船舶动态监管」。2026-11-27 起船舶点位由圆点改为按航向旋转的卡通船形图标（带船舱、舷窗与船旗；22 / 28 / 32 px 随缩放档位切换，与圆形航标点位区分），种子船位改锚在港区/航道外侧的可航水域（不再落到陆地），气泡信息新增「船舶类型」；同日一张图页隐藏顶部面包屑白条（满屏地图），区域管控按钮改为「自定义电子围栏」「自定义航线走廊」并去掉「看全部区域」。底图换底经过：2026-11-27 曾换成 Leaflet 标准 `L.tileLayer` + Esri Dark Gray Canvas（底图 + 注记两层，WGS84 与种子坐标/省界 GeoJSON 同一坐标系、无偏移，但只有英文/拼音地名）；2026-11-28 按要求换回高德（中文地名与国内路网更全，默认「暗色」即换 Esri 之前的原版观感）。高德瓦片是 GCJ-02，与种子/省界的 WGS-84 有数百米量级偏移，省级缩放（≤9 级）看不出来，放大到 13 级以上点位整体偏向东北；需要精确叠加时再补 WGS84→GCJ02 转换（航标、船位、轨迹、围栏、告警点、省界 GeoJSON、绘制取点的逆变换都要过一遍）。另注：高德卫星影像 `style=6` 在 8 级及以下部分海域/区域返回占位色块（高德侧缺数据），放大到 10 级起正常。最后又按「航标 / 船舶」拆成两张图（底图、瓦片预取、省界 fitBounds 完全共用）：`/onemap` = **航标一张图**（只有 `base/beacon`，左侧图例为航标四状态计数与总数，右侧新增「航标列表」摘要面板）；新增 `/vessel-map` = **船舶一张图**（只有 `shp/realtime-status` + `shp/geofence` + `shp/geofence-alarm`，左侧图例为船舶航行状态计数 + 图层开关 + 管控区域类型，右侧保留四页签监管面板）。两页由同一个 `OneMapView.vue` 用 `mode` prop 区分（`beacon` / `vessel`），路由以静态 props 传入；气泡 autoPan 右侧统一避让 384px（两张图右侧都有面板），航标图左侧仅留 26px；菜单「基础数据管理」保留「船舶一张图」（「航标一张图」于 2026-11-28 迁入新增一级菜单「航标管理」），`AppLayout.vue` 的 `flushPage` 对两条路由都不显示面包屑。航标列表面板（2026-11-28）：右侧 352px 深色面板列出全部带坐标航标，每行为 名称 + 编码 + 标体类型 · 所属航段 + 来源（遥测终端 / 人工填报）· 运行状态，行尾「定位」按钮；点行或「定位」时 `map.setView` 置中（缩放不低于 12 级）、对应点位半径放大到 10px 并加白描边 `bringToFront`、自动打开信息气泡，选中行浅蓝底 + 左侧 2px 蓝线并 `scrollIntoView` 滚入可视区；点地图点位则反向选中并滚动列表（`selBeaconId` 双向绑定，`watch` 统一重绘）。同日再简化列表展示：行内只留 名称 + 编码（不再直接铺 类型/航段/来源/状态），行尾改为「摘要」「定位」两个按钮——「摘要」打开 el-dialog 弹窗展示 编码、标志大类·标体类型、所属航段、设标位置、岸别、维护单位、数据来源、灯质灯色、关联终端、终端编号、经纬度；种子数据同时收敛为 41 座航标（40 座带坐标 + 1 座 `QZHB0041 铺前湾1号标` 故意不含经纬度，用于演示缺坐标场景）：缺坐标的航标地图上不画点（`hasCoord` 判定），但仍在右侧列表可见（行名后带「无坐标」标记），「定位」按钮置灰并提示「缺少定位坐标，无法在地图上定位」，「摘要」入口保留且弹窗底部给出黄色提示；图例计数与列表口径一致（共 41 座）。
- 专项养护项目：列表页（年份 / 单位 / 工程节点 / 项目名称筛选 + 报表按钮，操作列「附件 · 更新 · 详情」）；工程详情三页签——项目信息（基本信息 / 经费信息 / 项目附件）、项目节点（前期 / 实施 / 后期 stepper，按节点上传项目建议书与立项依据文件）、项目进度与资金管理（累计完成工程量 / 累计支付 / 支付比例统计卡 + 项目进度条 + 月度填报记录与资金管理表）
- 专题图 `/thematic/{scale|project|patrol|beacon|plan}`：点位分布 + 排行
- 统计分析 `/report`：养护计划、应急抢通、自定义报表三个页签
- 养护知识库行标博物馆 `/kb-model/:key`：航标模型卡片网格
- 航标基础信息 `/biz_beacon`（菜单与面包屑显示「航标信息」）：检索行从左到右为航标名称·编号 / 标志类型 / 管理单位 / 数据来源 / 状态 / 所属航段，行尾是「查询」「重置」（面包屑在左侧；新增 / 导出 / 表格·卡片切换以 `Teleport to="#crumb-actions"` 放在面包屑同一行右侧，按钮为 small 尺寸）；表格列为 序号 / 编码 / 名称 / 标体类型 / 所属航段 / 设标位置（里程桩号·行政区） / 维护单位 / 来源（遥测终端·人工填报） / 状态 / 操作（详情·编辑·删除，fixed=right），视口变窄时横向滚动、操作列固定，选中行浅蓝底并在首列加 3px 蓝色左边线，其中「标志类型」为分组下拉——「标志大类」组（航行标志 / 信号标志 / 警示标志 / 专用标志 / 虚拟航标，后端按 `markerClass` 过滤）与「航标类型」组（侧面标 / 方位标 / 危险标 / 安全水域标 / 专用标 / 桥涵标 / 信号标，后端按 `beaconType` 过滤）共用同一个选择框，原独立页签已并入该下拉；该页面面包屑靠右，检索行上方是统计卡条（2026-11-28 起与终端设备页一致的 `.chip-row` 样式：左侧色条 + 大号数字 + 小标签，四项为 总数 / 在用=非「已撤除」/ 停用=已撤除 / 异常=运行状态「失常」，异常可与在用同时出现），检索行为单行布局：单位 / 标志类型 / 所属航段 / 数据来源 / 状态 / 航标名称·航标编号，其中「所属航段」为可输入联想（输入片段按 `sectionName_like` 模糊匹配，也可从下拉选具体航段），「数据来源」按是否配置遥测装置过滤（遥测终端=`hasTelemetry=Y`、人工填报=`N`），「状态」按 `beacon_status` 过滤；关键词框同时匹配航标名称与航标编号（后端 `orLikeCols=name,beaconNo` 走 OR LIKE，`BaseCrudController.applyOrLike` 提供该通用参数）；表格在原有列基础上增加「航标编号」「状态」两列（状态按 `beacon_status` 着色：正常绿 / 失常红 / 维护中橙 / 已撤除灰），表格与卡片双视图，工具栏「新增」与行内「编辑 / 删除」支持航标增删改（新增/编辑共用四组字段弹窗：基本信息 / 管理信息 / 位置与建设 / 助航信息，删除二次确认后走逻辑删除）；详情弹窗（2026-11-28 重排：顶部为标名 + 状态标签 + 编码 / 来源 / 最后更新；四个页签——基本信息（标识信息 / 权属与责任（含「维护责任主体」= `maintainUnit`）/ 建设与投运）、位置与灯光（坐标可复制 + 灯质·灯色·射程·闪光周期）、器材配置（灯具与能源 / 遥测终端 / 结构与施工）、关联记录（预警记录 / 养护作业 / 更换记录，空表只显示空态不发请求）、右侧只保留航标图片；原右侧 GIS 地图定位与独立「维护记录」弹窗已移除）；定位弹窗（SVG 河道 + 邻近航标 + 经纬度）。列表图片由 `tools/gen_beacon_img.py` 用 PIL 生成到 `frontend/public/beacon/`
- 航标管理 · 终端设备与状态校验（2026-11-28，按《5.2.1.1.2–5.2.1.1.4 页面设计说明》落地）：新增 5 条路由 —— `/terminal-devices` 终端设备台账（P-01，标题「终端设备 · 一设备一档 · 投用状态与通信状态分离监管」，8 个统计 chip + 序列号 / 型号 / 安装位置（三个独立输入框）+ 投用状态 / 通信状态 / 绑定状态 / 数据来源筛选（2026-11-28 起取消关键字合并检索与「设备编号」列），表格列为 序号 · 序列号 · 型号 · 固件版本 · 安装位置 · 投用状态 · 通信状态 · 关联航标（名称可点，携带 `?kw=航标编号` 跳到「航标信息」并高亮该行；名称 + 编码两行）· 最后上报（相对时间，悬浮显示绝对时间）· 来源（南保设备显示「南保接入 · 只读」）· 操作，双击行进详情）、`/terminal-devices/:id` 五页签详情（基本档案 / 通信配置 / 绑定历史 / 运行状态 / 故障与操作日志，左上「← 返回」回列表）、`/terminal-bindings` 绑定配置（检索行：航标编码 / 终端序列号 / 点位（设标位置关键字）/ 生效时段（日期范围，带 近 30 天 / 近 90 天 / 近一年 / 今年 快捷），四个条件可组合、按「生效时间落在所选区间内」过滤，命中为空时表内文案改为「没有符合条件的…关系」；当前有效关系 / 历史关系两个页签，「核验结果」把接收通道与控制能力**分项**呈现、不合并成「核验通过」；P-07 三步向导 = 选择对象 → 核对信息 → 结果快照，固定三步不可跳；「换绑」复用同一向导的 replace 模式，终端锁定、只替换航标、换绑原因必填，提交后原关系同时失效且历史保留；解绑原因必填，解绑确认弹窗顶部用琥珀色信息卡突出「关系失效时间」——打开即按秒实时显示确认后的失效时刻、标注「确认后立即失效」，并列出生效时间与关系号，原为预定失效的关系追加「原预定失效 …，解绑后提前至当前时刻」）；关系表列为 关系号 / 航标 / 终端 / 变更类型 / 生效时间 / 失效时间 / 核验结果 / 操作（失效时间为「长期有效」或预定的失效时间，预定值以琥珀色显示，到期后关系自动失效并转入历史关系，原「操作人」列已删除以给失效时间腾位置）；历史关系页列为 关系号 / 航标 / 终端 / 变更类型 / 生效时间 / 失效时间 / 失效原因；新建绑定与换绑向导的候选下拉为两行卡片式：终端行显示 序列号 + 型号 + 通信状态标签，第二行显示 安装位置与最后上报时间；航标行显示 航标名称 + 编码，第二行显示 设标位置；两个下拉都可输入检索（终端按 序列号 / 型号 / 安装位置，航标按 名称 / 编码 / 设标位置），输入框占位与下方提示都写明可搜内容。新建绑定与换绑向导的「核对信息」步骤可填「失效时间」（可选，留空表示长期有效，不可选今天之前的日期，提交后即为预定失效关系）、`/terminal-monitor` 运行监测（P-08，在线 / 数据超期 / 离线 / 未收到数据 / 未接入 / 存在异常指标 六个 chip，**点选 chip 即按该状态筛选台账**（再次点选取消，选中项带高亮描边与蓝点，并与「当前状态」下拉互相同步）；检索区为 设备／航标（序列号 / 型号 / 航标名称或编码）、点位（设标位置）、当前状态、异常类型（信号强度异常 / 供电电压异常 / 上报间隔超时 / 位置漂移超限，下拉项右侧带命中台数徽标）四个条件 + 查询 / 重置；表格列为 序号 · 终端（序列号 + 型号 + 通信状态标签）· 对应航标（名称 + 编码）· 最后采集（绝对值，悬浮显示相对时间）· 最后接收（采集后约 3 s 到达平台）· 上报间隔 · 信号 · 电压 · 漂移（超阈值红字、不可判定灰字，悬浮显示判定依据）· 质量状态（正常 / 已过期 / 无数据 / 未接入）· 操作，双击进状态详情）、`/terminal-status/:id` 终端状态详情（P-09，5 张指标卡 + echarts 趋势图（图表区标题行「指标趋势」右侧并排「指标切换」（全部 / 信号强度 / 供电电压 / 上报间隔 / 位置漂移，选「全部」为 2×2 分面、选具体指标则该图铺满整行）与「近 24 小时 / 近 7 天 / 近 30 天」时间范围，页头不再放时间范围）+ 规则表联动：鼠标停留曲线显示 采集时间 / 实测值 + 质量标签（正常 · 补传 · 已过期 · 异常值 · 缺测）/ 生效阈值，缺测留空不插值、补传点空心标记、阈值虚线（规则未确认时不画）、异常时段底色、图下异常 tag 与规则行双向联动、页头同时展示采集时间与接收时间；数据缺失四分支——从未收到 / 已过期 / 指标未接入 / 规则未确认——各有独立文案；最下方「判定规则与异常时段」表按指标列出 适用规则（名称 + 规则号）/ 版本 / 开始时间 / 恢复时间 / 异常时段（时长胶囊）/ 对应预警（`ALM-…` 链接跳事件详情），无异常时段的指标补一行「近期无异常」；点异常时段或整行把图表切到该指标并把 x 轴聚焦到该区间，标题行出现「已聚焦 … ~ … · 恢复全时段」胶囊；数据已过期的终端卡片改「已过期」并显示最近一次有效值与采集时间）。侧栏在新一级菜单「航标管理」下提供 终端设备 / 绑定配置 / 运行监测 三项（2026-11-28 18:00 由「航标遥控遥测」组迁入），并把原 `hb_terminal` 通用 CRUD 菜单隐藏；航标信息页已去掉页内二级页签与「当前角色」切换器（2026-11-28：权限改由登录账号判定，演示账号 admin 视为管理员、拥有全部权限；导航统一走左侧菜单），控制入口按 `controlCapable && controlAuthorized && controlActions.length>0 && 非南保` 且角色有遥控权限同时满足才渲染，不满足时以不可点按钮 + tooltip 说明原因。数据走本地演示层 `frontend/src/mock/terminals.js`（17 台终端、12 条有效关系、5 条历史关系（BD-0011 的预定失效时间 2026-11-27 已到期，页面加载时自动转为历史并解除终端绑定）、每终端每指标 30 天 × 10 分钟的遥测序列，按设计说明 §3.7 覆盖 在线 / 数据超期 / 离线 / 未收到数据 / 未接入 / 南保只读 / 未绑定 / 停用无绑定 / 停用仍有有效绑定 / 控制无权限 / 无控制能力；对象已 `reactive` 化，登记、停用、换绑、解绑、控制下发在会话内跨页生效），接真实接口时只需替换该文件的导出。状态字典、判定文案与时间 / 信号 / 电压 / 漂移格式按说明 §2.1、§13.2、§16 执行。
- 航标管理 · 预警处置 / 养护作业 / 周边水深 / 航标更换（2026-11-28，按《5.2.1.1.5–5.2.1.1.8 页面设计说明》落地）：新增 8 条路由 —— `/beacon-warnings` 预警台账与分布（P-01，4 个可点 KPI + 6 项筛选 + 左表右图；持续事件的类型列带 `×N`，展开行给最近 3 条证据与「查看全部证据」；默认按等级降序、最近发生倒序）、`/beacon-event/:id` 事件详情与处置（P-02 + P-03，左列 监测证据 / 规则与版本 / 缺测说明 / 关联信息 / 送达记录，右列时间线 + 按状态的处置动作：待确认「确认异常 · 关闭误报」、待处置「派单 · 现场反馈」、待复核「通过 · 退回」，全部按角色权限渲染；派单期限按等级给建议值（紧急 2 h / 严重 24 h / 一般 72 h / 提示 168 h）且不得早于当前，通知失败写送达记录并提示重发）、`/maintenance` 养护作业台账（P-05，9 类作业、来源 / 类型 / 单位 / 计划与实际日期 / 状态筛选，行内按状态给 查看 / 编辑 / 提交 / 填报 / 验收 / 作废，预警与巡查来源带徽标并可回跳）、`/maintenance-detail/:id` 工单详情与填报（P-06，任务信息 / 现场执行 / 器材明细 / 变更记录四区 + 版本履历；附件逐项显示 上传中 / 已上传 / 上传失败 / 已删除，失败项可重传且不阻断其他项，但作为必要凭证时阻止提交；提交校验按作业类型走 §9.8 矩阵，缺项时顶部红条列清单并 toast「请补齐：…（共 N 项）」，变更依据为空加红框；阶段动作 保存草稿 / 提交 / 开始执行 / 作废 / 提交验收 / 通过 / 退回 / 发起更换）、`/beacon-depth/:beaconId` 周边水深比对工作区（P-07 + P-08，三栏：基准期与对比期测次卡 / 地图 / 变化摘要 + 图例 + 证据列表；测次卡标平面坐标系、深度基准、质检结论与版本，基准或坐标系不同时打差异标签；默认取该航标最近两期且校验不合格的批次不选；可比时才允许「生成建议」，不可比时黄条列原因并保留单期查看；地图图层 航道 / 航标 / 浅点 / 测深覆盖 / 冲淤 可即时开关，复用的 `SurveyMap` 新增虚线连接与 legend 形状支持）、`/relocation/:id` 移标建议详情（P-09，左地图含 现行标位 / 候选标位 / 影响范围与「叠加 · 并排」切换，右侧 调整方案 / 评估理由 / 证据列表 / 复核记录；技术复核岗可 采纳 / 退回补测 / 不采纳，理由必填，采纳后生成 `TR-…` 转移位申请并提示「建议未生效，正式标位以业务流程确认结果为准」）、`/replacements` 航标更换列表（P-10，6 组筛选，7 节点进度百分比、领用状态由器材明细汇总、操作按状态与权限给 查看 / 审批 / 派工 / 领用 / 执行 / 验收 / 归档；「发起更换」预填原标并可三选一更换类型）、`/replacement-detail/:id` 更换单详情（P-11 + P-12 + P-13，7 节点进度条、原标与新标并排卡片、建议值 → 申请值 → 实装值 → 验收值四组纵向对比（与上一组不同标琥珀色并给差异来源）、器材凭证 / 旧标回收 / 新标布设附件 / 操作时间线四区块；归档后额外展示归档对比与关系生效时间；`sync.status='pending'` 时顶部黄条「待同步：…」+ 失败原因 + 上次尝试 + 「重试同步」）。侧栏「航标管理」组共 8 项（航标一张图 / 航标信息 / 终端设备 / 绑定配置 / 运行监测 / 预警处置 / 养护作业 / 航标更换；2026-11-28 18:00 由「航标遥控遥测」与「基础数据管理」两组迁入，拆为与「基础数据管理」同级的一级菜单），航标信息页已无页内二级页签与「当前角色」切换器，权限按登录账号判定（演示账号 admin 为管理员，拥有全部权限）。数据走本地演示层 `frontend/src/mock/beacon-ops.js`（15 个字典 + 15 条预警事件 + 10 条工单 + 6 个测次 + 9 条水深证据 + 4 条移标建议 + 5 条更换单 + 8 项物资，按说明 §3.8 覆盖 合并事件 / 待处置 / 待复核 / 已销号 / 误报关闭 / 外部接入只读 / 送达失败 / 工单六状态 / 附件失败项 / 三种可比性 / 四种建议状态 / 更换单五状态；对象已 `reactive` 化，确认、派单、反馈、复核、结转、生成建议、更换审批与同步重试在会话内生效），接真实接口时只需替换该文件的导出。预警字典（`ALARM_LEVEL` / `ALARM_STATUS` / `ALARM_TYPE`）与既有航道尺度预警 `WARNINGS` 完全分离，文案按说明 §19 照抄。
- 整治建筑物 `/biz_regulation`：单位 / 整治建筑物类型 / 航道类型 / 名称筛选，表格与卡片双视图（类型、名称、所属航道、航段现状技术等级、所属航段、岸别、岸线长度）；详情弹窗（基本信息 / 权属信息 / 建设信息 + 图片占位），另提供「定位」示意弹窗。种子 36 条（琼州海峡两岸护岸 / 丁坝 / 顺坝 / 锁坝 / 护滩，含海口湾、新海港、马村港、洋浦港、八所港、三亚湾、海安港等航段）
- 锚地信息 `/biz_anchorage`：单位 / 锚地类型 / 航道类型 / 锚地名称筛选，表格与卡片双视图（锚地名称、所属航道名称、所属航段名称、岸别、锚地类型）；详情弹窗（基本信息 / 权属信息 / 建设信息 + 图片占位）。种子 30 处锚地（海口湾、新海港、南港、海甸港、盈滨半岛、新盈港、洋浦港、鱼鳞洲、莺歌海、三亚湾、清澜港、海安港等），覆盖小型船系泊区 / 小型船锚地 / 无限制的锚地 / 待闸 / 避风 / 危险品六类
- 船舶信息 `/biz_vessel`（原「船艇信息」）：单位 / 船舶种类 / 作业状态 / 航行区域 / 证书状态 / 船名 / 维保周期 / 能耗等级 / 经纬度范围（空间范围）任意组合筛选（精确 + 模糊 + 经纬度区间），表格与卡片双视图（新增「船舶编码」「作业状态」「航行区域」「证书状态」列），列表展示船名、船舶编码、船舶种类、总长、船质、建造单位、使用单位；详情弹窗按「一船一档、一船一码」组织为四组——基本信息（船舶唯一编码 `QZCB0001…`、船名、船舶种类、作业状态、航行区域、船质、建造单位（出厂厂家）、建造年月、状态）、主尺度与性能（总长 / 船宽 / 型深 / 平均吃水 / 排水量 / 总吨位 / 航速 / 定员）、权属、运维与证书（管理权属单位、使用单位、维护责任主体、停靠基地、证书编号、证书有效期、证书状态、维保周期、能耗等级、经度、纬度）、作业能力与技术参数（作业能力 + 主机型号 / 台数 / 功率 / 转速 / 制造单位 + 轴带发电机功率 / 台数）+ 图片占位；维护记录弹窗按 `object_type=船舶` + `object_id` 关联。种子 42 艘，命名如 `琼港航海口005`，船舶种类覆盖港航管理船 / 工作保障艇 / 航标管理船 / 船闸管理船 / 航道维护船 / 疏浚船 / 测量船 / 应急抢险船。页面面包屑同行最右侧有「统计分析」按钮，跳转 `/#/vessel-stats`：自动生成 KPI 台账（在册 42 / 在航 21 / 总吨位 525 t / 平均船龄 7.6 年 / 证书异常 28 / 管理单位 21 家）、六张分布与趋势图（船舶种类、作业状态、航行区域、管理单位 TOP10、建造年份趋势、证书有效期分布）、按船舶种类的分类汇总报表（含合计行，可导出台账 CSV）与逐船统计台账明细表
- 船舶动态（AIS / 北斗 / 定位终端）：`/#/shp_realtime_status` 船舶实时状态（船名、作业区域、航行状态、作业状态、航速、航向、经纬度、数据来源、采集时间，每船一条共 42 条）、`/#/shp_track` 船舶轨迹（1176 个历史点：在航船 30 min 一点共 48 点、泊位/维修/封存船 2 h 一点共 8 点，含航速/航向/船艏向）、`/#/shp_position_terminal` 船舶定位终端（56 台：AIS 终端 / 北斗终端 / 4G 定位终端 / 多模终端，含 SIM·北斗卡号、通信方式、上报间隔、最后心跳、运行状态，每 3 艘加装一台北斗短报文备份终端）。三个列表均走通用 `ListView`，支持船名/航行状态/作业状态/作业区域/数据来源等筛选与 CSV 导出；菜单挂在「基础数据管理」船舶信息之后
- 水上服务区 `/biz_service_area`：单位 / 服务区类型 / 航道类型 / 名称筛选，表格与卡片双视图（水上服务区名称、所属航道名称、所属航段名称、岸别、服务区类型）；详情弹窗（基本信息 / 权属信息 / 建设信息 + 图片占位），种子 30 条（秀英港、新海港、马村港、临高角、洋浦港、八所港、海安港等）

## 数据库补齐（对照《航道养护尺度动态服务数据库设计说明书》）

设计说明书共 16 个域、168 张表（`D:/Trae/Trae-Work/海口养护系统/数据库设计/航道养护尺度动态服务数据库设计说明书.md`）。

- **新增 149 张表**：由 `tools/gen_doc_model.py` 解析设计书第 4、5 章自动生成 `tools/model_d.py`，再并入 `tools/model.py` 的 `MODULES`。字段名/中文名/类型按说明书推断，主键与 `create_time/update_time` 等审计列沿用现有模型约定，DDL 标识符统一反引号（含 `content`、`period`、`module` 等保留字）。
- **17 张表已由现有表承担，未重复建表**：如 `bcn_beacon→biz_beacon`、`chn_channel→biz_channel`、`shp_ship→biz_vessel`、`sys_org→sys_dept`、`pln_plan→plan_year_key`；字段差异逐表列在报告第四节。
- **命名**：接口前缀取说明书表前缀，`int` 与 Java 关键字冲突，接口前缀改为 `intg`（包名同步）。新表页面路由为 `/#/<模块key>`（如告警处置 `/#/alm_alarm`），走通用 `ListView`，暂无菜单入口与演示种子。
- **报告**：[数据库差距分析.md](数据库差距分析.md) —— 分域对照（16 域各缺多少）、映射表、149 张新表清单（表名/中文名/字段数/接口）、17 张映射表字段差异总数（合计约 220 列，仅列清单未自动改现有表）。
- **重建命令**：`python tools/gen_doc_model.py` → `python tools/gen.py` → `gen_seed.py` → `check_seed.py` → `gen_docs.py`。生成器改前缀后要清理旧包目录（本次 `module/int` 残留曾导致编译报 `需要<标识符>`）。

## 船舶动态监测（2026-11-26）

需求口径：「通过接入船舶定位系统、AIS、北斗定位数据，实时获取工作船舶的位置、航速、航向、航行轨迹、作业状态、作业区域等动态信息」。

### 三张表（`tools/model_e.py`，手工维护）

| 表 | 中文 | 关键字段 | 种子 |
| --- | --- | --- | --- |
| `shp_position_terminal` | 船舶定位终端 | `terminal_no` 唯一编号、`terminal_type`、`comm_mode`、`card_no`（SIM/北斗卡号）、`report_interval` 上报间隔秒、`last_heartbeat`、`run_status`、`ship_id/ship_name` | 56 |
| `shp_realtime_status` | 船舶实时状态 | `collect_at`、`lon/lat`、`geom`（"经度,纬度"文本）、`speed` DEC(6,2) kn、`course` DEC(6,1) 航向、`heading` DEC(6,1) 船艏向、`nav_status`（sailing/working/anchor/standby/offline）、`work_status`、`work_area`、`current_task_id/current_task`、`data_source`（AIS/北斗/定位终端）、`terminal_no` | 42（每船 1 条） |
| `shp_track` | 船舶轨迹 | 同上去掉作业状态与当前任务，保留 `work_area/data_source`；说明书要求按日期分区 | 1176 |

为什么单独建 `model_e.py`：`shp_realtime_status` / `shp_track` 本来由 `tools/gen_doc_model.py` 从设计书自动生成进 `model_d.py`，但自动推断把 `course/heading` 变成 `STR(128)`、`work_area` 变成 `DEC(12,3)`、`geom` 变成 `DEC(10,7)`、`current_task_id` 变成 `DEC(12,3)`，而且 `write_model()` 只写 `c/l/t`，写不了 `dict` / `req`。因此 `model_e.py` 手写这三张表并导出 `OVERRIDE_KEYS = {"shp_realtime_status", "shp_track"}`，`tools/model.py` 合并时剔除 `model_d` 的同名 key；`gen_doc_model.py` 的 `EXISTING` 也纳入 `model_e`，重跑不会再生成重复表。

新增 5 个字典（`tools/model.py`）：`ship_nav_status`、`pos_source`、`pos_terminal_type`、`pos_comm_mode`、`pos_run_status`。

### 种子口径（`tools/gen_seed.py`）

- 基准时刻 `2026-11-26 16:30:00`，每船错开 13 s；`create_time` 直接取采集时间，配合 `BaseCrudController` 的 `order by create_time desc`，列表天然按采集时间倒序（`T.KEEP_AUDIT` 只对这三张表保留显式审计时间，其余表时间口径不变）。
- 航行状态由 `biz_vessel.work_status` 映射：在航作业→sailing/working（航速 6–14 kn，带当前任务）、停泊待命→anchor、维修保养→standby、停航封存→offline（航速/航向为 0）。
- 轨迹：在航船从泊位到当前点插值 48 点（30 min/点，覆盖 23.5 h）并叠加正弦摆动，航速 2–14 kn，航向由相邻点方位角算出，船艏向 = 航向 + 6°；泊位/修理/封存船 8 点（2 h/点），只在泊位小幅漂移、不报航向。轨迹最后一点与实时状态同点同刻。
- 终端：每船 1 台（AIS 终端 / 北斗终端 / 4G 定位终端 / 多模终端按船序轮转），每 3 艘加 1 台北斗短报文备份终端；封存船终端「停用」，`j%13==7` 的终端「故障」，其余「在线」，心跳与采集时刻对齐。

### 接口（走通用 CRUD）

`/api/shp/realtime-status/page`、`/api/shp/track/page`、`/api/shp/position-terminal/page`（另有 `/list`、`/{id}`、`POST`、`PUT`、`DELETE`）。

验证：`tables=197 java_files=788`，`check_seed.py problems=0`，`gen_docs.py docs ok 197`；三个接口 `total` 分别为 42 / 1176 / 56。

## 电子围栏与船舶动态监管（2026-11-26）

需求口径：「支持在电子航道图上设置自定义电子围栏、作业禁区、安全作业区，实现船舶越界、偏离航线、进入危险区域自动预警提醒，形成集动态监控、轨迹回放、区域管控、异常告警于一体的船舶动态监管能力」。本期不做电子航道图，直接复用「数据展示」现有底图（Leaflet + 高德街道图 + 省界 GeoJSON）。

### 两张表（`tools/model_e.py`，手工维护）

| 表 | 中文 | 关键字段 | 种子 |
| --- | --- | --- | --- |
| `shp_geofence` | 电子围栏 | `fence_no` 编号、`name`、`fence_type`（custom 自定义围栏 / forbidden 作业禁区 / safety 安全作业区）、`shape`（polygon 多边形 / route 航线走廊）、`rule_mode`（intrude 禁止进入 / keepin 保持在区内）、`work_area` 作用水域、`points` TEXT（JSON `[[lng,lat],…]`）、`center_lng/center_lat`、`corridor_m` 走廊半宽、`area_sqkm`、`alert_level`、`valid_from/valid_to`、`status` | 8 |
| `shp_geofence_alarm` | 围栏告警 | `alarm_no`、`fence_id/fence_name`、`alarm_type`（intrude 非法进入 / breach 越界驶出 / deviate 偏离航线）、`alarm_level`、`ship_id/ship_name/vessel_no`、`alarm_time`、`lon/lat`、`distance_m` 偏离距离、`speed`、`work_area`、`status`（pending/handled/ignored）、`handler/handle_time/handle_remark` | 9 |

这两张表原先由 `gen_doc_model.py` 从设计书生成进 `model_d.py`，但 `geom` 被推断成 `DEC(10,7)`、`fence_type` 等没有字典、也没有种子；因此同样改由 `model_e.py` 接管，`OVERRIDE_KEYS` 扩为 `{"shp_realtime_status", "shp_track", "shp_geofence", "shp_geofence_alarm"}`，`tools/model.py` 合并时剔除 `model_d` 的同名表（表总数仍为 197）。

新增 7 个字典（`tools/model.py`）：`fence_type`、`fence_shape`、`fence_rule`、`fence_status`、`alarm_level`、`alarm_type`、`alarm_handle_status`。

### 告警判定（前端客户端几何计算）

没有电子航道图与航道中心线（`biz_channel` 只有单点经纬度），「偏离航线」用**航线走廊**代替：管理员在地图上点若干航路点，配上走廊半宽（米），船位到折线的最近距离超过半宽即判 `deviate`。

- 禁入型（`forbidden` / `custom` + `intrude`）：船位落入多边形 → `intrude`（非法进入），`distance_m=0`。
- 保持型（`safety` + `keepin`）：船位落在多边形外 → `breach`（越界驶出），`distance_m` 为到最近边界的距离。
- 走廊型（`shape=route`）：船位到折线最近距离 > `corridor_m` → `deviate`（偏离航线），`distance_m` 为偏离量。
- 作用水域不为空时只对同 `work_area` 的船舶判定，避免跨海域误报。
- 去重与限流：同船 + 同区域 + 同告警类型 24 h 内只报一次；每次扫描每个区域最多 3 条、单次最多 10 条，防止一次写爆库。

### 页面能力（「数据展示」右上角面板，四页签）

- **区域管控**：`画多边形围栏` / `画航线走廊`（地图上依次点顶点 → 弹窗填名称/类型/规则/作用水域/告警等级/有效期）→ 保存即入库并立即参与计算；列表可定位、启用/停用、删除，`看全部区域` 一键缩放到所有围栏；围栏按类型红（禁区）/绿（安全区）/蓝（自定义）描边与浅填充，停用的画虚线灰；缩放 ≥ 9 级时显示区域名称气泡。
- **动态监控**：42 艘船按航行状态四色打点（航行/作业/锚泊/待命/离线），气泡显示船舶编码、作业状态、作业区域、航速航向、数据来源、采集时间；面板顶部统计 船舶 42 · 在航 21 · 作业中 4 · 锚泊 7 · 离线 7；点击行定位到船。
- **告警中心**：`立即扫描` 按当前船位算一次并落库，`自动扫描` 每 20 s 随船位刷新一起跑；列表按时间倒序显示告警类型标签、船名、区域、偏离距离、等级、时间，未处置的可一键「处置」（写 `handled` + 处置人 + 处置时间 + 备注）；地图在缩放 ≥ 10 级时才画未处置告警的脉冲点（岛屿级视图不糊成一片，点行内「定位」会自动放大并出现）。
- **轨迹回放**：选船 → 加载 `shp_track` 轨迹（按 `collect_at` 升序画线 + 起终点标记）→ 播放/暂停、1×/2×/4×/8× 调速、进度条拖动，播放点自动跟随平移并显示当前点的经纬度/航速/航向。
- 左上角图例保留航标状态与数量，新增图层开关（航标 / 船舶 / 管控区域 / 告警点）与区域类型图例。

### 种子口径（`tools/gen_seed.py`）

- 8 个围栏：秀英港施工水域作业禁区（`forbidden` 8.7 km² 严重）、海口湾护岸整治安全作业区（`safety` + `keepin` 15.66 km²）、铺前湾疏浚作业禁区、洋浦港危险品锚地禁区、徐闻—海口航线走廊（3 点、半宽 1500 m）、八所港进港航线走廊（3 点、半宽 1200 m）、三亚湾休闲水域电子围栏、马村港危险品作业安全区（停用示例）。
- 9 条历史告警：`GJA00000001…`，intrude 4 / breach 2 / deviate 3，含一般/较重/严重三级，5 条未处置、2 条已处置、2 条已忽略，`alarm_time` 在基准时刻之前错开。
- 围栏告警的 `create_time` 取告警时间，列表天然按时间倒序（`T.KEEP_AUDIT` 同步加了这两张表）。

### 接口与菜单

`/api/shp/geofence/page`、`/api/shp/geofence-alarm/page`（另有通用 `/list`、`/{id}`、`POST`、`PUT`、`DELETE`）。新增的两张表按 `group="基础数据管理"` 自动进左侧菜单，位于「船舶定位终端」之后，作为 `电子围栏` / `围栏告警` 台账页（通用 `ListView`，可直接维护与导出）。

验证：`gen_seed.py` → `data.sql bytes=1334508`，`check_seed.py` → `problems=0`；`/api/shp/geofence/page` total=8（启用 7）、`/api/shp/geofence-alarm/page` total=9（pending 5）；接口自测 `POST /api/shp/geofence` → `GET` 回读 `points/validFrom/validTo/areaSqkm` 一致 → `PUT` 停用生效 → `DELETE` 成功且 total 回到 8。页面自测：首次扫描 9→19（+10 条，每区域 ≤3 条），同会话再扫两次 19→26（+7）、26→32（+6），**无同船同区域同类型重复**；地图绘制 4 点 → 弹窗保存 → 列表 8→9 条；轨迹回放 48 点，播放到 `2026-11-25 20:00:00` 时点坐标为 `110.21466, 19.96162`、航速 10.73 kn、航向 91.2°。

## 监测站点管理（2026-11-30）

按《5.2.1.4 监测站点管理-页面设计说明》实现，需求来源为 5.2.1.4.1 监测站点综合管理 与 5.2.1.4.2 监测数据断线补录。侧栏新增一级菜单「监测站点管理」，下设两个独立页面：监测站点管理（`/station-manage`，页内四个页签：地图监控 / 站点名录 / 历史资料 / 异常告警）与监测数据断线补录（`/station-gap`，缺口工作台）。告警「查看缺口」直接跳断线补录页并带上站点、通道、要素、异常区间。

| 页面 | 路由 | 说明 |
| --- | --- | --- |
| 地图监控 P-01 | `/#/station-manage?tab=map` | 280px 检索列表 + Leaflet 地图 + 340px 站点详情；列表与地图双向联动，无坐标站只在列表标「待定位」 |
| 站点名录 P-02 | `?tab=directory` | 九列名录、查看抽屉五段、编辑抽屉 A/B/C 三区与 7 项校验矩阵、平台档案只读 |
| 历史资料 P-03 | `?tab=history` | 站点→通道→要素→时段→质量联动查询、自绘趋势图（实测 / 补回 / 估算 / 缺测区分）、明细与追溯抽屉、导出确认 |
| 异常告警 P-05 | `?tab=alarms` | 四类异常、证据抽屉（异常突变显示触发原始值）、确认与登记说明、数据缺失「查看缺口」联动 |
| 缺口工作台 P-06 | `/#/station-gap` | 三个 KPI、告警带入上下文、缺口列表与实测 / 仍缺统计 |
| 修复工作区 P-07 | `/#/station-repair/:gapId` | 固定三步（选择方式 → 预览校验 → 提交复核）、四种修复方式与置灰原因、切换方式时保留 / 放弃草稿、冲突处理带理由、幂等提交与网络异常保留批次 |
| 修复结果 P-08 | `/#/station-repair-result/:batchId` | 批次头、通过 / 跳过 / 退回 / 待复核、修复前后对比、逐时点表与逐行复核 |
| 质量报告 P-09 | `/#/station-quality-report` | 六项摘要、五类来源分别统计、时点级明细、计划停采标注 |
| 视频实时与回放 P-04 | `/#/station-video/:stationId` | 默认实时视频；录像回放为独立工作区，最近 15 天检索，无录像 / 服务不可用 / 无权限三态区分，写访问日志 |

- 数据层：`frontend/src/mock/station-ops.js`（站点 / 设备 / 通道 / 观测 / 告警 / 缺口 / 批次 / 候选，含两率口径与修复流程 API）、`frontend/src/mock/station-video.js`（摄像机、片段、标签命中、访问日志）；视图不硬编码业务值，示例数值统一标「示例数据」。
- 组件：`frontend/src/components/StationTrend.vue`（自绘 SVG 趋势图：实测实心圆 / 补回方点 / 估算空心虚线 / 候选菱形 / 缺口阴影，缺测不连线）；`SurveyMap.vue` 增加告警角标 `badge`。
- 验证：`vite build` 通过；上述 9 条路由用无头 Chrome 截图自测，控制台 0 错误、0 页面异常（截图在 `_shots/st-*.png`，按 `.gitignore` 不入库）。
- 取舍：演示数据为本地 mock，未接真实站点接口；视频为「视频播放演示」占位，未接真实流；权限用页面内角色下拉模拟（`permState.role`），未接登录态权限。
- 查漏补缺（同日第二轮，按七段验收说明逐项核对后修补）：① 趋势图 `@click="onPick"` 从未绑定，点图高亮行 / 点候选全部失效，已补（`components/StationTrend.vue`）；② 趋势新增 `datumChanges` 分段能力，基准变更处断线并标虚线与标签，无变更时如实提示「本区间基准未变更，趋势不分段」；③ `SurveyMap` 新增 `focus` 属性，名录「地图定位」可把地图飞到该站（`StationManageView` 用 `locateTarget={id, at}` 保证重复点击也触发）；④ 地图与列表按站点 id 双向联动并滚动定位（原按站名文本前缀匹配，标签截断会错），地图页脚补授权范围说明；⑤ 视频回放左侧站点改为可选下拉，切站保留回放页签；⑥ 告警确认 / 登记说明按角色开关（`ROLES[].alarmAck`：值守、数据经办可操作），无权限时按钮禁用并给文字说明，页头新增「演示权限」角色下拉；⑦ 设备展开的通道表按层位分组，同一层位的流速与流向成组展示（单位、基准仍按各自通道）；⑧ 名录页头权限下拉与抽屉样式微调。验证：`vite build` 通过，五条交互（点行定位 / 点图高亮 / 切站 / 地图定位跳转 / 角色切换后按钮禁用）均用无头 Chrome eval 断言通过，截图 `_shots/st-map-pan.png`、`st-hist-hl.png`、`st-alarm-perm.png`、`st-layer.png`。
- 查漏补缺（同日第三轮，针对「监测数据断线补录」七段说明）：① 修复工作区趋势图下新增「展开逐时点明细」，按采集时刻列出当前采用值 / 原始值 / 来源 / 质量 / 说明，缺口内缺测行显式标「缺口内缺测时点，需本次修复」；② 人工补录提交前定位问题行（`manualRowClass` + `locateManualProblem` 滚动到第一处缺依据行并高亮），提示文案带行号；③ 校验预览表点任意行弹出该行具体校验原因与生成方式 / 原始值 / 当前采用值 / 候选值 / 单位 / 凭证；④ 插值禁用条件补「缺口区间内发生设备或通道变更」（`interpolationCheck` 读站点 `channelHistory` 判断生效时刻落在缺口内）；⑤ 历史回填支持「来源文件 / 授权历史批次」二选（`backfillKind` + `backfillOptions`，`buildBackfillRows(gap, sourceId)` 按所选来源生成凭证文本，切来源或切方式都重建预览）；⑥ 质量报告的「迟到实测替代估算保留旧版本并重算两率」在时点版本抽屉内如实呈现（原始值永久保留、旧版本不删、两率按新值重算）。
- 环境记录：本机 `vite build`（默认配置）在 chunk 渲染阶段报 `[vite:esbuild-transpile] remove ...\esbuild-...: Access is denied`（esbuild 临时文件删除被拒），与代码无关；改用临时配置 `build: { target: 'esnext', minify: false }` 可正常产出 dist 完成验证（该临时配置不入库）。若本机恢复正常，仍按上面「启动步骤」的标准 `vite build` 执行。


## 航道养护尺度预警管理（2026-11-30）

按《5.2.1.6 航道养护尺度预警管理-页面设计说明》实现，覆盖 5.2.1.6.1～5.2.1.6.6 六个子模块。侧栏在「航道养护尺度管理」之后新增一级菜单「航道养护尺度预警管理」，下设六个独立页面；路径统一挂在 `/scale` 下，路由 meta 带 `group` 与 `ownCrumb`，页内自绘面包屑（航道养护尺度动态管理 › 航道养护尺度预警管理 › 当前页）。

| 页面 | 路由 | 对应子模块 | 说明 |
| --- | --- | --- | --- |
| 航道基础属性库 | `/#/scale/base` | 5.2.1.6.1 | 航道/航段树 + 属性台账 + 右侧地图预览（起终点与范围，缺几何保留资料链接）；新增/编辑草稿表单分基本信息、边界与里程、尺度与条件、来源文件四段，校验编码重复、起止倒置、单位不符、有效期重叠；详情四页签（属性、依据附件、版本对比、被引用记录）与按日期回看，发布/停用前列出受影响规则、统计与计划 |
| 尺度探测成果 | `/#/scale/survey` | 5.2.1.6.2 | 三栏成果工作台：左侧测次列表，中部电子航道图（可切换测点/测线/浅点/断面/覆盖边界）与断面剖面图（横轴断面横距、纵轴水深与基准），右侧详情（设备方法、采集接收时间、原值、标准化值、凭证）；顶部批次接入预览（点/线/面/断面、字段映射、纸质资料、有效/重复/冲突/缺项计数与问题行）；质量核查、两期共同覆盖对比、版本留痕，确认采用/退回补充/限定范围并提示需重新计算时段；支持登记测次与重复导入拦截 |
| 尺度预警监控 | `/#/scale/alarm` | 5.2.1.6.3 | 监控首页（活动/严重/待判定卡片点击联动、区域/航道/航段/等级/指标/状态/发生时间筛选、地图按里程高亮与四色图例、按最新发生时间排序清单、选中定位与责任单位）；指标比对与证据（水深/有效宽度/弯曲半径三行实际值/计划/设计/维护/比较基线/差值与等级，展开控制断面、浅点、测次、水位来源、规则版本，趋势标注数据截止与规则有效期，计划或设计缺失给原因与可用结论）；事件与通知（同航段+指标+规则版本归并事件，首次/最近/峰值/等级变化，多指标依据并列与综合策略待确认，通知失败重试关联原事件，恢复时刻与现场复核分开留痕）；适航信息与下游（确认等级/条件/依据/时点/处置建议，无映射显示待技术确认，发布范围与数据版本，操作按角色权限显示） |
| 保证率统计和排名 | `/#/scale/guarantee` | 5.2.1.6.4 | 历史批次与统计周期、口径与标准版本、粒度切换；四卡显示分子/分母/单位/被排除量；查看口径含公式、例值与「待评审示例」标识；排名表含名次/变动/覆盖率与参与条件，不足对象单列，行下钻区域/单位/航段与原始判定、缺测清单；补数复算前后对比并新存版本；导出含筛选、规则、统计时点与覆盖说明 |
| 预警联动处置 | `/#/scale/disposal` | 5.2.1.6.5 | 五阶段待办（待分派/待签收/处置中/待复核/已销号，可点击筛选）与逾期独立标记；任务表含预警号、航段里程、等级、责任单位/人、期限、状态；分派带入预警位置、异常指标、建议措施与触发快照，记录通知回执，失败任务保留并可补发；详情顶部固定任务头、风险等级与关联预警跳转，显示并发最新状态；现场反馈支持草稿/提交，校验必填项与附件可访问性，判断不一致须填差异原因与依据并保留系统原始判定；复核页左右并列触发时/处置后证据（同期基准、复测时间、差值、任务进度、现场意见），持续超限、缺复测、附件不可访问或子任务未完时显示阻断条件与待授权例外，退回须填问题与补充要求；转派、催办、退回、再次提交与销号全留痕，可导出处置台账 |
| 预警阈值配置 | `/#/scale/threshold` | 5.2.1.6.6 | 规则目录按区域/航道/航段展开，支持指标、等级、适用季节、版本与生效状态筛选，默认展示生效及待生效；列表含规则名、指标与单位、适用对象、基线类型、优先级、生效起止、版本、状态与查看/复制为草稿/停用；编辑抽屉分「适用范围」「等级条件」「触发与恢复」，指标联动单位与允许基线，明确实际值/差值/比例，逐级填写上下限、包含等号、持续条件与恢复区间，右侧区间条预览正常与三级边界；校验指出重叠、空档、倒置、边界冲突、生效期与同优先级范围并定位问题行，缺阈值可保存草稿；试算支持载入历史测次与边界等值、连续命中、恢复、缺测样例并自定义，提交审核后发布确认列出生效时点、影响航段与被替代版本，停用无替代提示「缺少适用规则」，重算批次保留差异 |

- 数据层（全部本地 mock，不接后端）：`frontend/src/mock/scale-common.js`（区域/航道/航段、字典、角色与权限、几何插值工具）、`scale-base.js`（版本、依据文件、变更对比与校验）、`scale-survey.js`（测次、质量项、浅点、断面与浅点几何、导入字段映射与冲突/重复计数、两期对比、版本留痕与动作校验）、`scale-alarm.js`（预警、比较依据、趋势、通知回执、地图切片）、`scale-guarantee.js`（统计、排名、判定明细、重算预览）、`scale-disposal.js`（任务、子任务、复核拦截、通知与时间线）、`scale-threshold.js`（规则、区间、覆盖检查、校验与试算）。视图不硬编码业务值，页面右上统一标「示例数据」，角色下拉驱动 `canEdit/canPublish/canReview`。
- 样式：`frontend/src/styles/scale-warning.css`（`sw-` 前缀：KPI、筛选、分栏、地图容器、等级色标、对照表、时间线、进度条等），在 `main.js` 中随 `beacon-ops.css` 之后引入。
- 复用：`components/SurveyMap.vue`（Leaflet + 高德瓦片，支持线/面/圆、点选联动与 `focus` 定位）、`components/StationTrend.vue` 未复用；本模块图表用 ECharts（断面、趋势、排名）。
- 接线：`router/index.js` 六条子路由（`scaleBase/scaleSurvey/scaleAlarm/scaleGuarantee/scaleDisposal/scaleThreshold`）；`config/menu.js` 新增分组与六项，插在「航道养护尺度管理」之后、「监测站点管理」之前（图标 `BellFilled`）。
- 验证：`vite build` 通过（六个页面各自产出 chunk）；用无头 Chrome 逐页截图核对（`_tmp_check/*.png`，不入库），面包屑、菜单高亮、KPI、地图、图表与表格均正常；预警页地图按选中预警的里程切片聚焦，阈值页对现行规则校验不再误报区间缺口。
- 取舍：演示数据为本地 mock，未接探测成果解析、真实预警计算与流程引擎；地图几何仅覆盖演示航段（秀英港回旋水域等缺几何的航段按「演示降级」只显示列表）；权限为页内角色下拉，未接登录态。

## 左侧菜单

菜单由 `frontend/src/config/menu.js` 配置：一级为业务域，子项默认平铺；「养护计划管理」下通过 NEST 配置折叠为两级目录——专项养护计划（重点项目库、当年重点项目库）、例行养护计划（例行资金预算、巡查维护计划、巡查定时计划），目录可折叠、进入子页时自动展开。其他业务域如需同样效果，在 NEST 中追加 paths 即可。

## 生成器用法

数据模型是唯一事实源，改表结构只改 `tools/model_*.py`，然后：

```bash
cd tools
python gen.py        # 重写 db/schema*.sql、backend 的 Java 四件套、frontend/src/config/modules.js
python gen_seed.py   # 重写 db/data.sql 并复制到 backend/src/main/resources/db/
python gen_docs.py   # 重写 docs/database-design.md、docs/api.md
```

注意：`frontend/src/config/modules.js` 是生成文件，不要手改；前端 `ListView.vue` 完全由它驱动。

## 验证记录

- `POST /api/auth/login` 返回 token 且 password 字段已脱敏；`/api/base/channel/page`、`/api/spec/project/page`、`/api/plan/budget/page`、`/api/em/task/page`、`/api/dict/all`、`/api/stat/dashboard` 均 200。
- 前端 `vite build` 通过；无头 Chrome 截图覆盖登录页、一张图、航道信息列表、专项项目详情、统计分析。
- 航道表新增 `city_unit/county_unit/max_nav_water_level/cross_province`；种子 71 条覆盖琼州海峡两岸 12 个市县（海口 9、澄迈 6、临高 6、儋州 7、昌江 5、东方 6、乐东 5、三亚 7、文昌 5、琼海 5、徐闻 5、雷州 5），合计里程 692.5 km，航道编号前缀 46，列表接口 `/api/base/channel/page` 按单位/类型/现状等级/名称过滤。
- 重点项目库 `/api/plan/project-lib/page` 返回 5 个库（琼州海峡航道养护中心，2023—2029，已上报/未上报与汇总状态）；`/api/plan/project-lib-item?libId=1` 返回 20 条明细，前 5 条为航道专项养护（QZ101—QZ105，K0+000—K4+500 等桩号、1781/1770/1908/1666/1820 万，护岸 4498/3000/1500/1100 / 疏浚 15.6 万方）。
- 专项养护项目新增 `attachment` / `spec_project_node.suggestion_file` / `basis_file` 三列；2026 种子 3 条（海口湾航道护岸改造 1350 万、琼州海峡主航道疏浚 2650 万、海安港航道机电改造 860 万），各带 7 个节点（前期 5 + 项目实施 + 竣工验收），`/api/spec/project/page?year=2026` 与 `/api/spec/project-node/list?projectId=15` 均返回正确。
- 航标接口 `/api/base/beacon/page` 返回 `markerClass/district/ownership/hasTelemetry/telemetryNo/structure/imageUrl` 等新字段；维护记录按 `objectId` 与航标一一关联（每个航标 2 条）。
- 船舶信息（原船艇信息）新增 9 列：`vessel_no/gross_tonnage/speed/crew/work_capacity/maintain_unit/berth_base/cert_no/cert_expire`；种子 42 艘重新按 8 类船舶种类分布并写入 `QZCB0001…QZCB0042` 编码，`/api/base/vessel/page` 返回 `vesselNo/certNo/certExpire` 等字段，维护记录改用 `object_type=船舶` 关联。查询功能补齐 7 列 `work_status/sailing_area/maintenance_cycle/energy_level/cert_status/lng/lat` 与 5 个字典 `vessel_work_status/vessel_area/vessel_cycle/vessel_energy/vessel_cert_status`；空间范围查询下发 `lng_start/lng_end/lat_start/lat_end`（`BaseCrudController` 把 `_start/_end` 映射为 `>=`/`<=`），验证 在航 21 / 维修 7 / 琼州海峡 26 / 有效 14·即将到期 14·已过期 14 / 组合"琼州海峡 + 即将到期"命中 9 条。
- 数据库按设计说明书补齐后 `gen.py` 输出 `tables=196 java_files=784`，`check_seed.py` `problems=0`，`gen_docs.py` `docs ok 196`；后端重建 BUILD SUCCESS（196 表约 70 s），`/api/alm/alarm/page`、`/api/sil/survey-task/page`、`/api/mat/material/page`、`/api/intg/system/page` 均 200 且 `total=0`（新表无种子），`/api/base/beacon/page` 仍返回 111 条种子。
- 船舶动态三表初始化后：`gen.py` → `tables=197 java_files=788`，`gen_seed.py` → `data.sql bytes=1317880`，`check_seed.py` → `problems=0`，`gen_docs.py` → `docs ok 197`；`/api/shp/realtime-status/page` total=42（航行状态 sailing 17 / working 4 / anchor 7 / standby 7 / offline 7；作业状态 在航作业 21·停泊待命 7·维修保养 7·停航封存 7），`/api/shp/track/page` total=1176（在航船 48 点、间隔 30 min；泊位/维修/封存船 8 点、间隔 2 h），`/api/shp/position-terminal/page` total=56（AIS 11 / 北斗 25 / 4G 10 / 多模 10；在线 46·故障 3·停用 7）；字段以 camelCase 返回（`terminalNo/collectAt/navStatus/workArea/dataSource`），三张表已挂「基础数据管理」菜单并出截图。
- 电子围栏与围栏告警两表接管后：`gen.py` → `tables=197 java_files=788`（替换 model_d 同名表，总数不变），`gen_seed.py` → `data.sql bytes=1334508`，`check_seed.py` → `problems=0`；`/api/shp/geofence/page` total=8（enabled 7 / disabled 1，围栏类型 forbidden 4 · safety 2 · custom 2，形状 polygon 6 · route 2），`/api/shp/geofence-alarm/page` total=9（intrude 4 / breach 2 / deviate 3，pending 5 · handled 2 · ignored 2）；接口自测 新增→回读→停用→删除 全部 200 且数据一致。地图页自测：首次扫描 9→19（+10 条，每区域 ≤3 条），同会话再扫 19→26（+7）、26→32（+6）且无重复（24 h 去重生效），手绘围栏保存后列表 8→9，轨迹回放 48 点可播放到 `2026-11-25 20:00:00`。
- 船舶点位与图标优化（2026-11-27）：`gen_seed.py` 的 12 个城市锚点改为港区/航道外侧的可航水域（海口 110.34,20.15 等），泊位抖动 0.01/0.008 → 0.006/0.005、实时偏移 0.012/0.009 → 0.004/0.003、轨迹按航向反推起点并收窄摆动；以 `frontend/public/geo/{hainan,guangdong}.json` 做点在多边形内判定（`_tmp_check_anchor.py`，与地图渲染同一份概化海岸线），最终 `/api/shp/realtime-status/page` 42 条与 `/api/shp/track/page` 1176 条 **陆地命中 0 条**；`gen_seed.py` → `data.sql bytes=1336257`、`check_seed.py` → `problems=0`、后端重建成功。前端船舶由 `circleMarker` 圆点改为 24px SVG 船形 `divIcon`（按 `course` 旋转、按航行状态着色、白描边 + 甲板线，与圆形航标点位区分），气泡在「船舶编码」后新增「船舶类型」（前端 `crud.list('base/vessel')` 取 `id→vesselType` 映射，不新增数据库列），并给所有气泡加 `autoPanPaddingTopLeft/BottomRight` 让打开时地图自动平移避开左上图例与右侧面板。二次调整（同日）：图标换成卡通船（船舱 + 双舷窗 + 黄色船旗），尺寸随缩放档位 22 / 28 / 32 px 切换（`vesselSize()` + `zoomend` 重绘），`/#/onemap` 隐藏 `AppLayout.vue` 的面包屑白条（`flushPage`），区域管控按钮改名「自定义电子围栏」「自定义航线走廊」并删除「看全部区域」；probe 校验 42 个 `.vessel-icon svg`、缩放到 12 级后 `width=32`。
- 终端设备与状态校验（2026-11-28）：`vite build` 通过（11.9 s）；无头 Chrome 截图 `_shots/term_list.png`（8 个 chip 13 / 2 / 2 / 7 / 2 / 4 / 3 / 1，共 17 条，设备运维角色下行内只有 详情 / 编辑 / 停用）、`_shots/term_detail.png`（基本档案 12 行 kv、绑定关系「海口湾1号标 QZHB0001 · 关系号 BD-0001」）、`_shots/term_detail2.png`（无遥控权限时「控制操作」为不可点样式 + tooltip）、`_shots/term_status.png` 与 `_shots/term_status2.png`（5 指标卡 + 电压分面图阈值虚线 11.5 + 异常底色 + 图下 tag「异常 2026-11-28 01:28 ~ 2026-11-28 03:58 · ALM-20261128-007」；上报间隔 300 s 判定为「不可判定 / 校验规则未确认」；数据超期终端顶部出现「数据已过期，最近有效值采集于 …」）、`_shots/term_bindings.png`（13 条有效关系，核验结果两行分项）、`_shots/term_wizard.png`（向导第 2 步：终端/航标信息 + 接收通道核验通过 + 控制能力「不支持 · 仅接收遥测，无控制入口」）、`_shots/term_rebind.png`（换绑模式：原航标 → 新航标、换绑原因必填、未勾选核对项时确认按钮禁用）、`_shots/term_monitor.png`（6 个 chip + 四指标判定标签）、`_shots/term_list_role.png`（切到「遥控操作」后行内操作变为 详情 / 控制，D-05 三条件生效）、`_shots/beacon_subnav.png`（航标信息顶部二级页签与角色切换器，统计条未被挤压）。`metricJudgement` 四分支（正常 / 超阈值 / 规则未确认 / 指标未接入）与 node 冒烟结果一致。修正一处造数 bug：`BASE.interval` 上限原为 0，导致上报间隔序列被 `Math.min(b.max, …)` 压成 0（分面图画成 0~1 平线），改为 3600 后曲线正常（300~900 s）。
- 航标预警 / 养护 / 水深 / 更换（2026-11-28）：`vite build` 通过（13.4 s，`beacon-ops-*.js` 47.53 kB / `BeaconEventView` 20.91 kB / `ReplacementDetailView` 18.34 kB / `MaintenanceDetailView` 17.84 kB / `BeaconWarningsView` 16.28 kB / `BeaconDepthView` 13.95 kB，仅剩既有的大 chunk 告警）。无头 Chrome 截图：`_shots/ops_warnings.png`（面包屑「航标管理 › 预警处置」、4 KPI 5 / 2 / 2 / 6、6 条筛选、15 条事件、右侧分布图；合并事件在类型列带 `×N`）、`_shots/ops_event.png`（ALM-20261128-001 电压过低：5 条证据含「低于阈值 0.3 V / 延迟上报」、规则 RL-V-01 v1.2、缺测说明、时间线只有识别 + 通知 + 待处理，动作区按待确认给 确认异常 / 关闭误报）、`_shots/ops_maintenance.png`（10 条工单、进度 10 / 30 / 55 / 80 / 100%、预警来源徽标、延期计划日期标红）、`_shots/ops_order.png`（WO-20261128-03 执行中：移位调整、执行时间必填提示、附件「移位后全景.jpg 上传失败」可重传、顶部红条「提交前请补齐：凭证 新旧坐标」）、`_shots/ops_depth.png`（JZ-001：基准期 2026-05-20 / 对比期 2026-11-12、可比、生成建议可用、摘要 水深变化 -0.60 m · 淤积厚度 0.60 m · 浅点扩大 1 800 m²）、`_shots/ops_reloc.png`（RS-0007：结论 + 叠加/并排 + 候选 110.3147, 20.0448 + 三个复核动作）、`_shots/ops_replacements.png`（5 条更换单、领用状态由器材汇总为 未领用 / 已领用、7 节点进度）、`_shots/ops_replace.png`（RP-2026-002 执行中：7 节点、双标卡、四组值对比实装值标琥珀色）、`_shots/ops_replace_sync.png`（RP-2026-004 已归档 + 黄条「待同步：航标档案（新编码 JZ-018）、航标位置、终端绑定关系」+ 失败原因 + 重试同步）。修正：批次字段是 `at` / `beaconIds`（不是 `date` / `beaconId`），水量页原先两期测次为空、摘要来源显示 `undefined`；工单与移标建议缺 `beaconName` 导致列表「航标」列与详情页头为空；`createOrder` 原返回字符串导致新建后跳转取 `o.id` 为 undefined；更换单领用状态原先直接读不存在的 `issueStatus`。
- 绑定配置加检索区（2026-11-28）：`TerminalBindingView.vue` 在统计卡与页签之间新增 `.filter-panel`，四个条件——航标编码、终端序列号（均大小写不敏感的子串匹配）、点位（按关系对应航标的 `point` 匹配）、生效时段（`el-date-picker` 日期范围 + 近 30 天 / 近 90 天 / 近一年 / 今年快捷，按 `effectiveFrom` 落在区间内过滤），查询/重置与其它列表页一致，两个页签共用同一组条件；验证：编码 QZHB0003 → 1 行、序列号 SN-2025-0455 → 1 行、点位 海口湾 / 秀英 各 1 行、互斥组合 0 行、近一年 有效 7 行 / 历史 0 行（空态文案切为「没有符合条件的历史关系」），控制台 0 错误，截图 `_shots/bind_filter_clean.png`、`_shots/bind_filter_range.png`、`_shots/bind_filter_history.png`。
- 航标信息统计条改为 chip 卡（2026-11-28）：`BeaconView.vue` 的 `.panel.stat-bar`（竖线分隔的 label+数字）换成与终端设备页共用的 `.chip-row` / `.chip`（`terminal.css`），四项色条 总数=info 蓝 / 在用=ok 绿 / 停用=mute 灰 / 异常=bad 红，并删除 `.stat-bar` / `.stat*` 旧样式；验证 `.chip-row` 1 个、`.chip` 4 张（41 / 37 / 4 / 4）、`.stat-bar` 0 个、四张卡顶边对齐、控制台 0 错误，截图 `_shots/beacon_chips.png`。
- 新建绑定向导候选下拉改为两行卡片 + 检索提示（2026-11-28）：`TerminalBindingView.vue` 的两个 `el-select` 加 `popper-class="bind-select-popper"`，选项用自定义插槽渲染——终端：`序列号（等宽加粗）+ 型号 + 通信状态标签`，第二行 `安装位置 + 最后上报`；航标：`名称 + 编码`，第二行 `设标位置`；下拉最小宽度 440px、选项自动撑高、安装位置超长省略；`label` 仍拼接完整字段用于内置过滤（终端=序列号·型号·安装位置，航标=名称（编码）·设标位置），占位文案改为「可搜序列号 / 安装点」「可搜名称 / 编码」，下方提示补一句检索范围。验证：下拉两行渲染正常、输入 `QZHB0008` 精确命中「洋浦1号标」、控制台 0 错误；截图 `_shots/bind_wizard_opt_terminal.png`、`_shots/bind_wizard_opt_beacon.png`、`_shots/bind_wizard_opt_beacon_search.png`。
- 绑定关系引入预定失效时间（2026-11-28）：`mock/terminals.js` 的关系允许在生效时就带 `effectiveTo`（预定失效时间），新增 `sweepExpiredBindings()`——把 `status=active` 且 `effectiveTo <= 当前时间` 的关系转为 `invalid`、写入日志「绑定关系到期失效」并同步释放终端绑定，模块加载与绑定配置页「刷新」时各执行一次；`addBinding()` 接收 `effectiveTo`，新建/换绑向导在「核对信息」步骤提供「失效时间」（留空=长期有效）。`TerminalBindingView.vue` 有效关系表新增「失效时间」列（长期有效置灰，预定值琥珀色 + 悬浮说明），历史关系表把「结束时间 / 结束原因」改名为「失效时间 / 失效原因」，两张表都删掉「操作人」列。种子数据：BD-0012 清澜1号标 2027-03-31、BD-0013 博鳌1号标 2026-12-31 为预定失效，BD-0011 崖州湾1号标 2026-11-27 已到期待自动失效。验证：进入页面后 chips 12 / 12 / 4 / 2 / 5，BD-0011 出现在历史页且原因「预定失效时间到期，自动失效（原绑定原因：…）」；通过向导新建带 2026-11-30 失效时间的绑定得到 BD-0061，有效关系表显示琥珀色日期；刷新提示「已刷新」且控制台 0 错误；截图 `_shots/bind_expiry_active.png`、`_shots/bind_expiry_planned.png`、`_shots/bind_expiry_history.png`、`_shots/bind_wizard_expiry.png`、`_shots/bind_expiry_created.png`。
- 去掉页内二级页签与「当前角色」切换器（2026-11-28）：删除 `frontend/src/components/TerminalSubnav.vue`，并从 `BeaconView` / `BeaconWarningsView` / `MaintenanceView` / `ReplacementsView` / `TerminalListView` / `TerminalBindingView` 六处移除引用；权限角色改由登录账号决定，`mock/terminals.js` 与 `mock/beacon-ops.js` 的 `useRole()` / `useBeaconRole()` 固定返回 `admin`（管理员，拥有全部权限），不再读写 `localStorage.yh_terminal_role` / `yh_beacon_role`。验证：六个页面均无「当前角色」下拉与页内胶囊页签，`/biz_beacon` 面包屑动作区 4 个按钮正常，终端设备页行内 详情 / 编辑 / 停用 与「控制」入口按 admin 权限全部可见，控制台 0 错误；`vite build` 通过。
- 去掉底图切换（2026-11-28）：两张一张图固定高德街道图，`OneMapView.vue` 删除左侧图例里的「底图」三档单选、`BASEMAPS` 与 `AMAP_SAT` / `AMAP_SAT_REF` 常量、`refLayer` 卫星注记层，`basemap` 固定为 `street`，瓦片预取直接用 `AMAP_STREET`，CSS 删除 `bm-dark` / `bm-imagery` 占位底色与反色滤镜规则；页脚署名在浅色底图上改为深灰字 + 半透明白底以提升可读性。验证：`/#/onemap`、`/#/vessel-map` 的 `.onemap` 均为 `bm-street`，图例不再有 radio（0 个），瓦片全部来自 `webrd0{1..4}.is.autonavi.com`，`getComputedStyle(.leaflet-tile-pane).filter` 为 `none`，控制台 0 错误；截图 `_shots/map_beacon_street.png`、`_shots/map_vessel_street.png`。
- 底图换回高德（2026-11-28）：`OneMapView.vue` 的 `ESRI` 常量与 `Canvas/World_*` 瓦片换回 `AMAP_STREET` / `AMAP_SAT` / `AMAP_SAT_REF`（`webrd0{s}` / `webst0{s}`，`subdomains: '1234'`），`basemap` 默认由 `imagery` 改为 `dark`；`.leaflet-tile-pane` 的反色滤镜只在 `.onemap.bm-dark` 下生效（街道图/卫星影像不滤镜），瓦片占位底色新增 `bm-dark` 深蓝、`bm-street` 浅灰、`bm-imagery` 深蓝三档；瓦片预取 `buildPrefetchQueue()` 同步替换 `{s}`（按 `x+y+z` 取 1~4 子域）；页脚署名改回 `底图 © 高德地图`。验证：`/#/onemap` 与 `/#/vessel-map` 两页 `bm-dark`、`getComputedStyle(.leaflet-tile-pane).filter` 为反色串、瓦片来自 `webrd0{1..4}.is.autonavi.com`；点击「卫星影像」切到 `webst0{s}…style=6` + 注记层、滤镜为 none。截图 `_shots/amap_dark2.png`、`_shots/amap_vessel_dark.png`、`_shots/amap_sat.png`。
- 解绑确认弹窗突出关系失效时间（2026-11-28）：`TerminalBindingView.vue` 的解绑确认弹窗在提示文案下方新增 `.expiry-callout` 信息卡——第一行 `关系失效时间` + 「确认后立即失效」徽标，第二行 22px 等宽大字实时显示解绑时刻（打开弹窗即按秒走动，关闭或提交后 `clearInterval` 停表、`onBeforeUnmount` 兜底），第三行列 `生效时间` 与 `关系号`；关系原为预定失效（`effectiveTo` 非空）时追加「原预定失效 …，解绑后提前至当前时刻」，否则显示「原为长期有效」。验证：BD-0001（长期有效）与 BD-0012（预定 2027-03-31）两种形态渲染正常、弹窗高度 386 → 405 px 不溢出；确认后历史关系首行失效时间与弹窗最后显示时间一致（弹窗 23:20:45 → 落库 23:20:46，1 s 为确认动作耗时）、失效原因写入自定义文案、chips 12/12/4/2/5 → 11/11/5/2/6、控制台 0 错误、`vite build` 12.15 s 通过。截图 `_shots/unbind_expiry.png`、`_shots/unbind_expiry_planned.png`、`_shots/unbind_expiry_history2.png`。
- 运行监测页改造（2026-11-29）：`frontend/src/views/TerminalMonitorView.vue` 重写——①统计条六个 chip 改为可点筛选，`pickChip(key)` 让 chip 与「当前状态」下拉同源（再次点选取消），「存在异常指标」单独走 `onlyAbnormal`，选中项加 `.chip.clickable.active` 高亮（`frontend/src/styles/terminal.css` 新增 `.chip.clickable` hover 上浮 + `outline: 2px` 偏移 -1，避免改边框宽度造成位移），页头「仅看异常」开关删除、改由 chip 承担；②检索区由「关键词 / 通信状态 / 投用状态」改为 设备／航标、点位、当前状态、异常类型 四项，异常类型四个选项右侧带命中台数徽标（`ANOMALY_OPTIONS` 改 computed，由 `metricJudgement` 逐台统计，0 台灰底）；③列表由「终端 + 四指标标签」改为 序号 / 终端 / 对应航标 / 最后采集 / 最后接收 / 上报间隔 / 信号 / 电压 / 漂移 / 质量状态 / 操作（单位与小数位取字典，超阈值红字 `v-bad`、不可判定灰字 `v-mute`、悬浮显示判定依据；最后接收 = 最后采集 + 3 s；质量状态按 `QUALITY_RANK = { invalid: 3, backfill: 2, normal: 1 }` 取最差，离线 / 数据超期一律「已过期」）。验证（无头 Chrome 9337 + CDP，`_tmp/cdp-hl-monitor.cjs` / `-2.cjs` / `-3.cjs`）：chips 7 / 2 / 4 / 3 / 1 / 1 与下拉徽标一致（信号 0 / 电压 1 / 间隔 0 / 漂移 0）；点「离线」4 行且「当前状态」同步为「离线」、再点回 17 行；异常类型「供电电压异常」1 行（SN-2025-0458 10.8 V < 11.5 V），叠加「在线」0 行、改「离线」1 行；重置回 17 行且两个下拉回「全部」；表头 11 列、控制台 0 错误。截图 `_shots/monitor_list.png`、`_shots/monitor_anomaly_opts.png`、`_shots/monitor_filter_combo.png`。
- 状态详情页底表与卡片（2026-11-29）：`frontend/src/views/TerminalStatusView.vue` 最下方的「校验规则」表换成「判定规则与异常时段」表——列为 指标（带判定标签）/ 适用规则（名称 + 规则号）/ 版本（待确认时带黄色标签）/ 开始时间 / 恢复时间 / 异常时段（时长胶囊）/ 对应预警（`ALM-…` 链接，跳 `/beacon-event/:id`）；行数据由 `METRICS × windowsFor(metric)` 生成，没有异常时段的指标补一行「近期无异常」。点「异常时段」胶囊或整行 → `metricFocus` 切到该指标、`zoomWin` 把 x 轴聚焦到该区间（左右各留 30% 余量），标题行出现「已聚焦 … ~ … · 恢复全时段」胶囊（`.zoom-chip`，点击复位），`watch(zoomWin, renderAll)`；分面标签与卡片同源（`cards` computed）。卡片补三类文案：`metricState` 字典新增 `stale`「已过期」，数据过期的终端显示「数据已过期 · 最近一次有效值 -95dBm（2026-11-29 10:50:00）」；`noData` 显示「自绑定以来未收到有效记录，收到首条上报后自动出图」；`undetermined`（未接入 / 规则未确认）仍为「不可判定」并追加数据已过期说明。演示数据：`frontend/src/mock/beacon-ops.js` 追加 4 条与终端异常时段严格对应的预警（`ALM-20261128-007` JZ-001 电压过低、`ALM-20261127-009` JZ-003 位置漂移、`ALM-20261127-021` JZ-007 终端离线、`ALM-20261128-012` JZ-005 上报间隔超时且 `ruleConfirmed:false`），`terminals.js` 里 TM-0005 的 interval 时段 eventId 由 `ALM-20261128-003`（JZ-011 灯灭，对不上）改为 `ALM-20261128-012`，日志 `LG-0007` 同步。验证（无头 Chrome 9337 + CDP，`_tmp/cdp-table-check.cjs` / `cdp-table-zoom2.cjs` / `cdp-table-final.cjs` / `cdp-table-empty.cjs`）：表头 7 列 = 指标 / 适用规则 / 版本 / 开始时间 / 恢复时间 / 异常时段 / 对应预警；TM-0001 供电电压行 2026-11-28 22:09 ~ 2026-11-29 00:39、2.5 小时、ALM-20261128-007，点击后 chip 出现、分面降为 1 张；点 `ALM-20261128-007` 跳到 `#/beacon-event/ALM-20261128-007` 且详情标题「ALM-20261128-007 · 电压过低」；TM-0005（数据过期）5 张卡全部「已过期」并带最近有效值与时间，上报间隔卡仍为「不可判定」+「校验规则未确认 · 数据已过期 …」；TM-0009（未收到数据）顶部提示「设备已接入但尚未收到数据」、TM-0010（未接入）提示未配置遥测指标；预警台账 12 行、chips 6/5/2/6（含新增 4 条）；控制台仅 favicon 404（项目未放 favicon，既有现象）。此外页头的「← 返回」改成「← 返回运行监测」，落点由 `/terminal-devices/:id`（终端设备详情）改为 `/terminal-monitor`——原实现与唯一主入口不一致，从运行监测进来却回不到运行监测。截图 `_shots/status_back.png`、`_shots/status_zoom_voltage.png`、`_shots/status_table_stale.png`、`_shots/status_zoom.png`。
- 状态详情页趋势图改造（2026-11-29）：`frontend/src/views/TerminalStatusView.vue`——①曲线 tooltip 由「时间 + 数值」改为四要素卡片：`采集时间`（绝对时刻）、`实测值`（带单位与小数位）+ 质量标签（正常 / 补传 / 已过期 / 异常值 / 缺测）、`生效阈值`（`规则号 · 判定表达式`，规则待确认时用琥珀色并注明「不参与判定」），缺测点显示「实测值 — / 缺测」并补一行「该时段未上报，曲线留空不插值」，补传点补一行「入库晚于采集时刻，图中以空心点单独标记」；为此折线数据由 `[ts, v]` 改为 `{ value: [ts, v], quality }`，tooltip 用 `tooltipHtml()` 同时读折线与补传散点两个 series 的 param（补传点在折线上是断点，值只存在于散点里）；②页头的「近 24 小时 / 近 7 天 / 近 30 天」单选移到图表区标题行、与标题同一水平线，标题由「指标趋势（分面）」改为「指标趋势」；③同一行标题右侧新增「指标切换」（全部 / 信号强度 / 供电电压 / 上报间隔 / 位置漂移），选「全部」为 2×2 分面，选具体指标则该图铺满整行（`.facet-grid.single`），切换时 `disposeAll()` 后 `nextTick(renderAll)` 重建实例。演示数据同步调整：`frontend/src/mock/terminals.js` 里 TM-0005 的电压 / 间隔断档由「26–23 小时前」移进近 24 小时视图（12–9 小时前），补传点改为断档恢复后的前两条（原实现按 `gap.to + STEP` 取时间戳，与序列网格不对齐，实际上从未命中、页面里看不到空心点）。验证（无头 Chrome 9337 + CDP，`_tmp/cdp-status-check.cjs` / `-check2.cjs` / `-probe.cjs` / `-shots.cjs`）：标题行文本 = `指标趋势 | 点击异常时段可定位规则… | 全部 | 信号强度 | 供电电压 | 上报间隔 | 位置漂移 | 近 24 小时 | 近 7 天 | 近 30 天`，页头已无时间范围单选；分面 4 图、列宽 665px ×2；tooltip 实测「采集时间 2026-11-29 06:50:00 / 实测值 -84 dBm / 正常 / 生效阈值 RL-S-01 · 信号 < -100 dBm」；缺测提示出现在 2026-11-28 23:02，补传提示出现在 2026-11-29 02:00（TM-0005）；指标切换「供电电压」后分面数 1、列宽 1342px，切「近 7 天」后 canvas 仍 1 张、无报错；控制台 0 错误。截图 `_shots/status_facets.png`、`_shots/status_tip_gap.png`、`_shots/status_tip_backfill.png`、`_shots/status_gap_zoom.png`、`_shots/status_single.png`。
- 底图换 Leaflet 标准瓦片（2026-11-27，已被上面的 11-28 换回操作覆盖）：`OneMapView.vue` 的 `AMAP_TILE` 换成 `BASE_TILE`（Esri `World_Dark_Gray_Base`）+ 注记层 `World_Dark_Gray_Reference`（挂 `shadowPane`），移除 `.leaflet-tile-pane` 的 `invert/hue-rotate` 反色滤镜，只保留 `brightness(0.86) saturate(0.9)`；页脚底图署名改 `© Esri`。网络实测：OSM（`tile.openstreetmap.org`）与 CARTO（`basemaps.cartocdn.com`）在本机返回 000 不可达、CARTO 瓦片在浏览器里显示 `API KEY REQUIRED`，Esri 瓦片 200 可直接用，故选 Esri 暗色。图层/围栏/告警/轨迹/气泡逻辑未改动，地图缩放到 12 级可见 Esri 路网与注记。

- 预警处置页四项改造（2026-11-29）：`frontend/src/views/BeaconWarningsView.vue`——①查询栏由 inline form 改成 `.filter-bar` 单行 flex（6 个筛选控件收窄到 124/104/132/116/112/140px，查询/重置放 `.fb-actions` 靠右、`margin-left:auto`，`flex-wrap:nowrap` + `overflow-x:auto`），按钮与筛选框同高同基线；②事件列表新增「定位」列（`Aim` 图标 + 文字，无经纬度时禁用），点它把 `mapCenter/mapZoom` 设为该行坐标与 13 级并给命中行加 `.on`，右侧地图同步放大定位、标题栏出现「重置视图」，`mapPoints` 里命中点放大到 22px；③派单弹窗新增首个表单项「关联作业号」，编号由 `frontend/src/mock/beacon-ops.js` 新增的 `peekOrderId()` 预生成（与 `dispatchAlarm` 统一格式 `WO-YYYYMMDD-NN`），提交时透传，避免「先提交才知道单号」；④统计分析三张图支持点选下钻——堆叠柱点某段按该 `seriesName` 过滤类型、折线/面积点按所点月份回溯时间范围，自动切回「预警台账」并显示「图表定位：…」与「已应用：类型 …」标签（`pickFromChart`，须在 `echarts.init` 之后 `on("click")`，写在 `setOption({ on })` 里无效）；台账为空时三张图统一显示「样本不足 / 统计期内有效观测样本少于阈值，结果不具代表性 / 影响范围：航标「…」· 等级 … · 类型 … · 近 6 个月 · 当前台账 0 条事件」。验证（无头 Chrome 9337 + CDP，`_tmp/cdp-warn-2.cjs` / `cdp-warn-3b.cjs` / `cdp-stats.cjs`）：筛选控件与按钮基线同为 338、`scrollWidth == clientWidth == 1306`（无横向滚动）；点首行「定位」后 `.leaflet-map-pane` 的 transform 归零、标题栏出现「重置视图」；`#/beacon-event/ALM-20261128-007` 派单弹窗首行 = `关联作业号 WO-20261129-11 提交后即在作业台账生成该编号…`；点 3 月的「灯质异常」柱段 → 自动切回台账 2 条并带类型筛选；航标填 `ZZZZ` 查询后台账 0 条、统计页 3 个 `.empty-box` 且影响范围含「航标「ZZZZ」」。截图 `_shots/warn_bar.png`、`_shots/warn_locate.png`、`_shots/warn_dispatch.png`、`_shots/warn_chart_pick.png`、`_shots/warn_stats.png`、`_shots/warn_stats_empty.png`。

- 周边水深页改造（2026-11-29）：`frontend/src/views/BeaconDepthView.vue`——①顶部控件条改为两行：第一行 设标点坐标 / 分析范围（周边 500 m、航道里程段）/ 基准期 / 对比期 / 生成建议，第二行 图层勾选（航道、航标、浅点、测深覆盖、冲淤，其中「航道」原先 `disabled`，现已可开关）；基准期与对比期下拉从左右两张卡的卡头移到顶部，卡头只留日期标签。②左栏两张卡（基准期 / 对比期）补齐 测次日期、覆盖范围、来源单位、平面坐标系、深度基准、质检结论、比例尺、版本——原来模板写的是 `base.coverage` / `base.unit`，而数据字段是 `cover` / `org`，导致「覆盖范围」「来源单位」两行一直空白，已修正。③中间地图按图层绘制：航道边界（`scope` 为周边时画 500 m 见方、为里程段时画横向长条，提示文案同步）、灰蓝三角浅点（推算）、空心圆测深覆盖点（实测）、暖/冷色圆形冲淤（模型成果），关闭图层即从地图移除，缩放用地图左上角 ＋/－。④右栏「图例」改为按图层动态生成，每行标出成果类型徽标（底图要素 / 实测 / 推算 / 模型成果）与来源口径，未勾选图层不显示，并注明「实测 100%、推算 75%、模型成果 45% 不透明度」；「变化摘要」四项各带成果类型（水深变化 实测、淤积厚度 模型成果、浅点扩大面积 推算、航槽变化 综合判定）；「证据列表」每行前置所属图层（测深覆盖 / 浅点 / 冲淤）与成果类型标签，并随图层勾选同步过滤（`LAYER_OF_TYPE = { measured: coverage, derived: shallow, model: silt }`，摘要仍用全量 `evidenceAll` 计算）。验证（无头 Chrome 9337 + CDP，`_tmp/cdp-depth.cjs` / `cdp-depth2.cjs`）：顶部两行文本含 设标点/分析范围/基准期/对比期 与 5 个图层勾选项；两张卡补齐 8 项且日期标签为 2026-05-20 / 2026-11-12；图例 5 行（5/5 图层）与地图图例一致；关掉「浅点」「测深覆盖」后图例剩 3 行、地图点位 4 → 1、证据 4 → 1 条；「分析范围」切里程段后航道要素变成横向长条、图例注记变「按航道里程段裁剪」；控制台 0 错误。截图 `_shots/depth_around.png`、`_shots/depth_reach.png`、`_shots/depth_evidence.png`。

- 周边水深页比对闭环（2026-11-29）：`frontend/src/views/BeaconDepthView.vue`——①证据定位：点击右栏任一证据行，地图以 zoom 15 定位到该证据坐标（`mapFocus` → `:center` / `:zoom`，SurveyMap 增加 `zoom` 监听），并在右上浮出定位卡显示 图层 · 名称、测次名称、版本与日期、深度值（含成果类型），可「退出定位」；匹配证据行高亮。②不可比兜底：两期条件不一致时顶栏出现橙色横幅，逐条列出原因（深度基准不同 / 平面坐标系不同 / 覆盖范围无有效重叠 / 质检未通过），「生成建议」置灰不可点，并明确「仍可单期查看」。③单期查看：顶栏新增「对照视图 两期 / 仅基准期 / 仅对比期」，选单期后地图与证据列表只保留该期测次证据，变化摘要显示「—」并注明「单期查看 · 日期（不做差异计算）」，证据行按 `batchId` 过滤。④计算状态与条件标签：顶栏新增「条件核对」行，逐项给出文字标签——深度基准一致（理论最低潮面）/ 不同（→84 高程基准）、平面坐标系一致（CGCS2000）/ 不同（→WGS84）、时序间隔 N 天（>180 天标黄并提示季节影响）、质检合格 / 未通过；右侧「计算状态」标签为 已计算 / 部分可比 / 不可计算 / 单期查看。⑤底图不可用：SurveyMap 监听 `tileerror`（连续 3 次）emit `tilefail`，页面弹出「底图瓦片不可用」提示（说明只保留已保存要素、左栏属性与右栏列表仍可核对）并提供「重试加载底图」；瓦片恢复后 emit `tileok` 自动收起；切换航标时状态复位。验证（可见 Chrome 9336 + CDP，`_tmp/cdp-depth-new.cjs` / `-2.cjs` / `-3.cjs` / `-4.cjs` / `-5.cjs`）：点证据行后瓦片 z 由 13 → 15、定位卡显示「测次 + 版本 v2/v3 + 深度」；JZ-008 显示 3 条不可比原因、「生成建议」disabled=true、计算状态「不可计算」、两张测次卡仍在；「仅对比期」证据 4 → 3、摘要四项全「—」；屏蔽 `*autonavi.com*` 后出现底图不可用提示且 2 张卡 / 4 条证据 / 3 个要素照常渲染，解除屏蔽并点重试后恢复 16 张瓦片；控制台 0 错误；`vite build` 12.69 s 通过。截图 `_shots/depth_locate.png`、`_shots/depth_single.png`、`_shots/depth_incomparable.png`、`_shots/depth_offline.png`。

- 移标建议页补齐 + 转移位申请（2026-11-29）：`frontend/src/views/RelocationView.vue`、新增 `frontend/src/views/TransferRequestView.vue`（路由 `/transfer/:id`，父级「移标建议」）、`frontend/src/mock/beacon-ops.js`、`frontend/src/router/index.js`。①顶部摘要条补四项：原航标（名称+编号）、建议状态、来源测次（可点回水深比对）、评估结论；摘要条下加五段流程条「建议生成 → 技术复核 → 转移位申请 → 业务确认 → 档案更新」，当前段落高亮、已过段落变绿。②标位示意支持「叠加 / 并排」：叠加是一张图同时画现行点、候选点与虚线方向+影响范围圈；并排改成上下两张独立地图（各 zoom 15，分别以现行标位、候选位置为中心，可各自缩放）。③右侧「调整方案」按 拟调整方向 → 拟调整位置 → 位移距离 → 评估理由 → 影响范围 → 适用规则 · 版本 → 来源测次 → 生成时间 排序（理由与影响范围允许折行）。④技术复核动作（采纳 / 退回补测 / 不采纳，`can('relocation')` 控制）均弹窗强制填写理由并写入 `reviewNote/reviewedAt/reviewer`；采纳后自动生成转移位申请单（`ensureTransferOf`，编号 `TR-2026-1xxx` 由建议号派生），页面出现「进入转移位申请」按钮（`can('transferApply')`）。⑤新增转移位申请页：顶部显示 关联建议号 / 原航标 / 拟调整位置 / 提交人时间，说明「建议编号与证据已沿用」；左栏 拟调整位置地图（现行/候选/影响范围）与沿用证据（4 条，含测次与版本）；右栏 办理流程（移标建议→技术复核→转移位申请→业务确认→档案更新）与档案核对（原档案坐标 / 更新后坐标 / 档案状态 / 更新时间 / 依据规则 / 来源测次）；底部「业务确认通过 / 业务确认驳回」（`can('transferConfirm')`），意见必填。⑥档案只在业务确认通过后更新：`confirmTransfer` 通过时把 `BEACONS[].coord` 改为候选坐标、写入 `coordHistory` 历史，建议状态转 `confirmed`，申请单标记「已按业务确认更新」；驳回则档案保持原标位，建议转 `transferRejected`。验证（无头 Chrome 9337 + CDP，`_tmp/cdp-reloc-hl.cjs`）：摘要条四项与流程条正确、并排两张地图（`.side-maps .leaflet-container` = 2）、采纳后状态「已采纳」且流程跳到「转移位申请」、点「进入转移位申请」到 `#/transfer/TR-2026-1007`、业务确认通过后提示「档案标位已由 110.3123, 20.0456 更新为 110.3147, 20.0448」、流程走到「档案更新」、建议页同步为「已确认 · 档案已更新」；控制台 0 错误；`vite build` 12.14 s 通过。截图 `_shots/relocation_page.png`、`relocation_side.png`、`relocation_adopted.png`、`transfer_page.png`、`transfer_confirmed.png`。

- 航标更换页筛选与列表（2026-11-29）：`frontend/src/views/ReplacementsView.vue`、`frontend/src/mock/beacon-ops.js`——①查询区由 `el-form :inline` 七项（1638px 下换行成「状态 + 按钮」孤行）改成两行 `.filter-bar`：第一行 航标 / 工单号 / 原因 / 责任单位，第二行 申请日期 / 审批或验收状态 + 查询·重置靠右；条件即需求六项。单行方案试过并放弃——232px 日期范围压到 188px 时选中值会被截成「2026-11-2 - 026-11-28」。②「作业单位」标签改「责任单位」，仍绑同一 `q.unit` 匹配 `r.unit`（与养护作业页口径一致，派工时时间线也写「责任单位」）；「状态」筛选换成派生的「审批或验收状态」，把 9 个流转态归并为 5 个口径（待审批 / 已审批（实施中）/ 待验收 / 验收通过（已归档）/ 已退回）并用 `el-option-group` 分「审批」「验收」两组；「工单号」匹配 `id + sourceId + title`（更换单没有独立工单号字段，来源号 `ALM-…` 可查）。③列表表头「计划 / 实际」改「计划 / 实际时间」，列序 单号 / 原标 / 新标 / 计划·实际时间 / 作业单位 / 领用状态 / 验收进度 / 状态 / 操作（原「状态」列保留，否则审批与退回状态无处可看）。④「已退回」进度由 71% 改为 29%（`REPLACE_STEP_INDEX.returned` 4 → 1）并给 `el-progress status="exception"`，退回发生在审批环节，不再显示执行中进度。验证（无头 Chrome 9337 + CDP，`_tmp/cdp-replace-filter.cjs` / `cdp-replace-filter2.cjs` / `cdp-fbmeasure.cjs` / `cdp-replace-shots.cjs`）：筛选控件 6 个、两行（top 172 / 216）、无横向滚动；状态下拉分组与 5 个选项正确；选「已退回」1 条 RP-2026-005、选「已审批（实施中）」1 条 RP-2026-002；工单号输入 `ALM-20261126-008` 命中 RP-2026-002；责任单位「三亚航道养护中心」2 条（RP-2026-004 / 005）；申请日期 2026-11-26 ~ 2026-11-28 命中 RP-2026-003；重置回 5 条；控制台 0 错误；`vite build` 15.74 s 通过（`ReplacementsView` 14.23 kB + 0.74 kB CSS / `beacon-ops` 51.92 kB，仅剩既有大 chunk 告警）。

- 养护作业页查询栏与列表头（2026-11-29）：`frontend/src/views/MaintenanceView.vue`——①查询栏由 `el-form :inline` 七项（1638px 下第 7、8 项换行成「状态 + 查询·重置」孤行）改为 `.filter-bar` 四列栅格：第一行 航标 / 来源 / 作业类型 / 责任单位，第二行 计划日期 / 实际日期 / 状态 / 按钮；label 固定 56px 右对齐、控件同宽（1638px 下 264px），行距 12 / 列距 16，两行控件左边缘完全对齐（312 / 656 / 999 / 1343）。②查询与重置放第 8 格并 `justify-content:flex-end`，右边缘与面板内边缘齐平（1606）。③宽度 < 1520px 时退两列（四列时日期区间不足 232px 会被截），1366px 实测日期区间 464px 完整。④「新建工单」（受 `can('orderCreate')` 控制）与「刷新」从页头移到「工单列表」`panel-head`，`size="small"`，与右侧「共 N 条」同一行；页头保留标题与副标题。验证（无头 Chrome 9337，`_tmp/cdp-maint-verify.cjs` / `cdp-maint-shots.cjs` / `cdp-maint-1366.cjs`）：两行控件左边缘一致、`filter-bar` 无横向溢出（1358=1358）、查询按钮右边缘 1606；点「新建工单」弹出「新建养护工单」弹窗；点「刷新」提示「已刷新」；状态选「待验收」后查询命中 2 条、重置回 10 条；1366px 下退两列、无页面横向滚动；控制台 0 错误；`vite build` 18.32 s 通过（`MaintenanceView` 13.91 kB + 0.81 kB CSS）。⑤本轮未动既有问题：表格宽度 1394 > 可视 1358（横向滚动 36px），操作列 192px 放 4 个按钮会换行。

- 更换单详情页查漏补缺（2026-11-29）：`frontend/src/views/ReplacementDetailView.vue` + `frontend/src/mock/terminals.js` + `frontend/src/views/ReplacementsView.vue`——①列表「操作」列首个按钮 `查看` 改名 `变更详情`（列宽仍 196）。②首行改独立 `.sum-line`：更换单号（等宽字体）/ 更换对象「原 → 新」/ 来源 / 当前状态 tag / 作业单位 / 申请人，审批人、计划时间、实际开始、实际结束有值才出现（最多 10 项一条）；h3 只留业务标题，状态 tag 不再重复。③原标卡「设标记录」原先写死 `2024-06-18 · 单闪·红 4s · 射程 6 nm`（与建议灯质矛盾），改为读 `BEACONS` 新增的 `setAt/light/range` 三字段——只给被更换单引用的 5 个航标补值（JZ-009 2023-11-02 单闪·红 4s 6 nm；JZ-011 2022-09-15 单闪·红 4s 8 nm；JZ-013 2024-02-08 单闪·红 4s 6 nm；JZ-014 2023-04-20 单闪·白 4s 6 nm；JZ-016 2024-06-18 单闪·绿 4s 6 nm），与各自建议灯质一致。④原标「关联终端」不再写死 `SN-2025-0462` 兜底，取值对比的建议值（建议值＝更换前现状）。⑤新标卡由 `v-if` 空盒改为常显六行：未建档时按 验收 → 实装 → 申请 → 建议 逐级兜底并打「待建档」tag + 一行说明；新标「设标记录」改由 实际结束/开始/计划日期 + 灯质 + 射程 组成，未到执行阶段的追加「（计划）」，无灯质时显示「灯质待定」。⑥器材凭证补回丢失的 `spec`（名称第二行）与 `voucher`（领用单号第二行），`issueNo` 为空显示「—」。⑦新标布设附件「坐标记录」改读 `attachments.coords` 数组（原先读 `attachments.coord`，种子是 `coords: [...]` 所以永远显示「—」），兼容单值；执行填报写附件也同步改成 `coords: [坐标]`。验证（可见 Chrome 9336，`_tmp/cdp-detail-check.cjs <单号> <截图>`，逐单抓首行/两卡/步骤/器材凭证/附件 + console）：RP-2026-001（待审批）首行 7 项、原标 `2024-06-18 · 单闪·绿 4s · 射程 6 nm`、新标待建档 `沿用 QZHB0016（建议）`+`2026-12-02 · 单闪·绿 4s（计划）`；RP-2026-002（执行中）步骤 5 执行 cur、两条器材凭证带 `LY-20261125-05`；RP-2026-003（待验收）步骤 6 验收 cur、附件 `新标坐标.txt`/`新灯器.jpg`；RP-2026-004（已归档·新编码新设）首行 10 项齐全、新标 JZ-018 `QZHB0042`/`SN-2025-0467`、附件 `新标坐标.txt`/`新标照片.jpg`/遥测核验文案；RP-2026-005（已退回）步骤 2 审批 returned、新标 `2026-11-27 · 灯质待定`；五单 `errs: []`；`vite build` 17.78 s 通过（`ReplacementDetailView` 21.09 kB + 0.80 kB CSS，`ReplacementsView` 13.51 kB + 0.74 kB CSS）。

- 更换单业务流查漏补缺（2026-11-29）：`frontend/src/mock/beacon-ops.js` + `frontend/src/views/ReplacementDetailView.vue`——①新增版本与退回模型：`ensureReplacementMeta` 给 5 条旧种子惰性补 `versions[]`/`returns[]`（由既有 `returned` 合成首条退回记录），`replacementVersion` 快照计划时间/单位/拟新标/物资/五套值/附件/回收/结果/状态，`replacementVersionDiff` 取最后两版输出 `{label, from, to}`；②新增缺项校验 `missingReplacementFill`（新标坐标、旧标回收清单、现场照片≥2、新标终端、作业结果，keepIdentity 免终端）与 `missingReplacementAccept`（物资明细、物资领用与单据、旧标回收登记、新标坐标实测值、现场照片、新标终端绑定），动作前返回中文缺项数组并在弹窗顶部实时显示、不齐时禁用「验收通过」；③`saveReplacementFill`/`submitReplacementAccept`/`reviewReplacementAccept`/`returnReplacement`/`resubmitReplacement` 统一维护版本与多轮退回（验收退回把状态打回 executing 并记「验收退回」+ 意见），提交验收/验收通过各落一版；④列表「已退回」动作改为「重新提交申请」，弹窗预填原申请值（计划时间/作业单位/拟更换对象/说明/物资），提交后回「待审批」并生成新版；⑤详情页新增「退回与版本」面板：退回记录卡片（阶段/时间/人/针对版本/意见）+ 版本表（版本/提交时间/提交人/阶段/说明）+ 最新版本变更表（项目/上一版/本次提交），退回提示条读最新一条退回记录（含阶段与时间）。⑥修掉两处阻断：`missingReplacementAccept` 去掉「遥测核验」硬性要求（它只能在验收通过时写入，否则永不可点），`ROLE_PERMS` 给 `admin`/`dept` 补 `replaceAccept`（原先只有 review 角色有，演示 admin 看不到「验收」）。验证（可见 Chrome 9336，纯 DOM 断言，`_tmp/cdp-rel-resubmit2.cjs` / `cdp-rel-fill.cjs` / `cdp-fill3.cjs` / `cdp-rel-pass.cjs` / `cdp-rel-flowshots.cjs`）：执行填报空表单 → 「还缺：作业结果」并自动打开弹窗，部分保存提示「已保存，提交验收还缺：作业结果」，填齐后提示「必需项已齐」、保存后附件/回收/时间线同步更新；提交验收 → 「执行填报已齐，可提交验收」→ 待验收、版本 v2、变更表列出 坐标/关联终端/现场照片数/旧标回收清单/作业结果 五项前后值；验收弹窗 未齐时「数据尚缺：新标终端绑定」且验收通过禁用、勾满 4 项 + 填意见后可用，验收通过 → 已归档、版本 v3、时间线与归档对比更新（消息「验收通过，档案已更新」）；验收退回 → 状态回执行中、退回记录新增一条、hint 列出待补三项；RP-2026-005 重新提交（计划时间 2026-11-27 → 2026-12-05）→ 消息「已重新提交，当前版本 v2」、版本表 v1 已退回 / v2 待审批、变更表「计划时间 2026-11-27 → 2026-12-05」；全程 `errs: []`；`vite build` 19.39 s 通过（`ReplacementDetailView` 29.20 kB + 1.32 kB CSS，`ReplacementsView` 13.51 kB + 0.74 kB CSS）。

- 更换单归档与同步查漏补缺（2026-11-29）：`frontend/src/views/ReplacementDetailView.vue` + `frontend/src/views/ReplacementsView.vue` + `frontend/src/mock/beacon-ops.js` + `frontend/src/mock/terminals.js`——①归档对比「更换后」原先读 `newBeacon.no/coord/type`（静态档案，正式编码新设时为空/旧值），改为取验收值 `accept || actual || apply` 兜底档案值；「更换前 生效时间」原先错用 `rep.applyAt`（申请时间），改为原终端绑定生效时间（`BEACONS` 新增 `termAt`，JZ-009 `2023-11-02 09:30`、JZ-011 `2022-09-15 10:15`、JZ-013 `2024-02-08 08:40`、JZ-014 `2023-04-20 11:05`、JZ-016 `2024-06-18 09:50`，无则退到设标日期）。②同步提示条重构：标题固定「待同步」tag + 受影响对象，第二行「失败原因 · 上次尝试 · 累计 N 次」，第三行「授权人员复核后发起补办」，按钮由「重试同步」改为「复核并补办」（`can('sync')` 才显示，否则提示需授权人员复核）。③新增「复核并补办」弹窗（受影响对象/原因/尝试次数 + 复核意见必填 + 说明），提交调 `repairReplacementSync(id, note)`：累计尝试 +1、记录 `lastAt/lastBy`、状态转 `synced`、`reason` 清空、时间线追加「同步补办 · 复核意见：…；已补齐 <对象>」；空意见拦截「请填写复核意见」。④归档对比下方新增回查行「回查更换单：按原标 / 按新标 / 按关联预警」，跳 `#/replacements?beacon=<编码>` 或 `?order=<来源预警号>`；列表页读路由 query 预填筛选、显示「回查：航标 xxx / 单号或来源 xxx」提示条与「清除回查条件」，`重置` 同时清理 query。⑤列表 `q.beacon` 现在同时匹配原标与新标的名称/编码；`newNo/newName` 对未建档的新编码回退到验收/实装/申请编码、名称显示「原标名（新设）」（原先显示 `—` / `待确定`）。⑥`RP-2026-004` 种子 sync 补 `attempts: 3`。验证（可见 Chrome 9336，`_tmp/cdp-rel-sync.cjs` / `cdp-lookup.cjs` / `cdp-sync-shots.cjs`）：RP-004 顶部显示「待同步 航标档案（新编码 JZ-018）、航标位置、终端绑定关系 / 失败原因 档案服务超时（E-5003）… / 上次尝试 2026-11-25 03:12 / 累计 3 次」；空意见点补办 →「请填写复核意见」；填意见补办 → 提示「已复核补办，档案、位置与绑定关系已补齐」、banner 消失、时间线新增「同步补办 · 管理员 · 演示账号 · 复核意见…」；归档对比 = 更换前 QZHB0014 / 109.2812,18.3102 / 侧面标 / SN-2025-0458 / `2023-04-20 11:05:00`，更换后 QZHB0042 / 109.2831,18.3094 / 侧面标 / SN-2025-0467 / `2026-11-25 02:41:12`；回查三条分别命中 1 / 1 / 1 条，「清除回查条件」回 5 条种子，`errs: []`；`vite build` 18.07 s 通过（`ReplacementDetailView` 31.94 kB + 1.76 kB CSS，`ReplacementsView` 14.69 kB + 0.91 kB CSS）。

- 新增「工作船舶管理」一级菜单（2026-11-29）：`frontend/src/config/menu.js` + `frontend/src/router/index.js`——①在「航标管理」之后新增与「基础数据管理」「航标管理」同级的一级菜单「工作船舶管理」（图标 `Compass`），子项 7 个：船舶一张图 `/vessel-map`、船舶信息 `/biz_vessel`、船舶实时状态 `/shp_realtime_status`、船舶轨迹 `/shp_track`、船舶定位终端 `/shp_position_terminal`、电子围栏 `/shp_geofence`、围栏告警 `/shp_geofence_alarm`；原先这 7 项都在「基础数据管理」（船舶一张图来自 `EXTRA`，其余来自 `modules.js` 的 `group: 基础数据管理`）。②`menu.js` 用 `SHIP_CHILDREN` / `SHIP_KEYS` 显式列清单，并在生成基础数据管理时按 key 过滤，避免与 `EXTRA` 重复；`SUB_ORDER` 里同步删掉已迁走的 5 个 path。③`router/index.js` 加 `SHIP_GROUP_KEYS`，把 6 个模块路由的 `meta.group` 改成「工作船舶管理」，`/vessel-map` 与 `/vessel-stats`（父级「船舶信息」）同步改，面包屑不再显示「基础数据管理」。验证（可见 Chrome 9336 + CDP，`_tmp/cdp-menu-dump.cjs` / `cdp-ship-menu-check.cjs` / `cdp-ship-menu-shots.cjs`）：侧栏分组顺序变为 基础数据管理 → 航标管理 → 工作船舶管理 → 航标遥控遥测 → …；基础数据管理由 14 项降为 7 项（航道信息 / 锚地信息 / 整治建筑物 / 水上服务区 / 船闸管理区 / 信号标志 / 维护记录），工作船舶管理 7 项；逐页访问 8 条路由（含 `/vessel-stats`）均渲染、`active` 高亮正确、分组自动展开，面包屑依次为「工作船舶管理 / 船舶实时状态」「工作船舶管理 / 船舶信息 / 统计分析」等，`/vessel-map` 满屏地图 1 个 leaflet 容器；`errs: []`；`vite build` 20.04 s 通过（仅既有大 chunk 告警）。截图 `_shots/vessel_menu.png`、`_shots/vessel_map_menu.png`。注：「船舶证书」(`shp_certificate`, `group: 工作船舶`) 一直是未进菜单的隐藏模块，本轮未动。

- 「船舶信息」改名「船舶档案」并重做页面（2026-11-29）：`frontend/src/views/VesselView.vue`（整页重写）+ 新建 `frontend/src/mock/vessel-bases.js` + `frontend/src/config/modules.js:619`（`biz_vessel.cn` 船舶信息 → 船舶档案）+ `frontend/src/config/menu.js:117` + `frontend/src/router/index.js:60`（`/vessel-stats` 的 `meta.parent` 改「船舶档案」）+ `frontend/src/views/ListView.vue`（新增 `applyRouteQuery()`）——①页面：主区标题「船舶档案」+「共 N 条」+ 右上「新增船舶」；筛选两行（第一行 船名或编码 / 船舶种类 / 管理单位 / 档案状态，第二行 停靠基地 / 证书状态，按钮靠右），默认 `档案状态=有效`；列表/地图两个按钮放在筛选区右侧、共用同一份筛选条件。②列表 9 列严格按「船舶编码 / 船名 / 船型 / 管理单位 / 停靠基地 / 档案状态 / 证书状态 / 最后更新 / 操作」，船名为可点链接，操作列 详情 / 编辑 / 更多（地图定位、归档）；归档在「已归档」或非 admin 角色时禁用（当前登录角色 admin）；停靠基地无坐标时名称旁显示橙色警示图标，tooltip 与「更多→地图定位」点击均提示「停靠基地暂无位置」。③分页底部「共 N 条」+ 10/20/50 条每页选择 + el-pagination；空态「当前条件下暂无船舶」+「重置筛选」；接口失败整块替换为「加载失败，请重试」+「重试」（header 的「共 N 条」同时隐藏）。④「船名或编码」单输入框按形态分流：纯字母数字（含数字）走 `vesselNo_like`，其余走 `name_like`（后端忽略 `keyword` 参数，实测 `name_like=QZCB0001` 命中 0）。⑤地图视图：leaflet + 高德街道瓦片，只画 12 个已登记且授权且有坐标的停靠基地（13 个基地中「昌江养护基地码头」故意不登记坐标），选中基地变红点、右侧 342px 面板列出该基地船舶卡片（船名 / 档案状态 / 船型 / 所属单位 / 停靠基地 / 查看档案）；底图右下「档案基地」图例（已避开 zoom 控件）。⑥详情弹窗保留 4 组信息 + 图片占位，内容区最高 `calc(100vh - 250px)` 内部滚动（footer 常显）；新增「查看实时动态」→ `/shp_realtime_status?shipName=<船名>`（`ListView` 读 query 预填筛选）与「维护记录」；新增/编辑共用弹窗（vesselNo、name 必填），归档走确认框 + `status=1`。⑦`mock/vessel-bases.js` 定义 13 个基地（name/lng/lat/registered/authorized）与 `baseHasCoords/getBase/mapBases`；「地图定位」用 760px 弹窗内嵌小地图。验证（可见 Chrome 9336 + CDP；脚本 `_tmp/cdp-vessel-archive.cjs` / `cdp-vessel-map.cjs` / `cdp-vessel-interact.cjs` / `cdp-vessel-actions.cjs` / `cdp-vessel-filters.cjs` / `cdp-vessel-toggle.cjs`）：接口 42 条、`status=0` 38 条为默认结果；筛 停靠基地=昌江 → 2 条且 2 个无坐标图标；编码 `QZCB0003` → 1 条（`vesselNo_like` 生效）；空态/失败态（拦截 page 请求）文案正确，重试恢复；切「已归档」+查询 → 4 条全部「已归档」，更多菜单「归档」disabled；归档 QZCB0003 → 成功提示、默认列表剩 0 条（已还原 status=0）；新增 `TEST-9001` 保存成功（39 条）后删除清理；地图 12 个 marker、默认选中海口基地 14 艘卡片、列表↔地图来回切换 marker 与瓦片均正常；详情「查看实时动态」→ `#/shp_realtime_status?shipName=…` 命中 1 条琼港航海口005；全程 `errs: []`；`vite build` 19.19 s 通过（仅既有大 chunk 告警）。截图 `_shots/vessel_archive_list.png`、`vessel_archive_archived.png`、`vessel_archive_map.png`、`vessel_archive_detail.png`、`vessel_archive_empty.png`、`vessel_archive_error.png`、`vessel_archive_locate.png`。

- 船舶档案建档 / 编辑改独立表单页（2026-11-29）：新建 `frontend/src/views/VesselFormView.vue`，`frontend/src/router/index.js` 新增 `/biz_vessel/new`（新建船舶档案）与 `/biz_vessel/:id/edit`（编辑船舶档案），`frontend/src/views/VesselView.vue` 删除原内联新建/编辑弹窗，改为路由跳转。①布局：两列表单（左 176px 页内导航 + 右表单区），导航四项「基本信息 / 技术与作业能力 / 管理与停靠 / 证书与资料」滚动联动（`onScroll` 到底部时高亮最后一项），底部 `.form-foot` 固定「取消」「保存」。②基本信息：船舶编码（编辑时禁用并提示「编码是档案主键，保存后禁止修改」）、船名、船舶种类（字典 vessel_type）、船籍/登记标识、建造年月（`YYYY-MM`）、出厂厂家、性质、用途、照片（本地预览只记文件名）；建造年月支持「仅到月」，`factoryDatePrecision=month` 存进 `remark.extra`，重开时仍按年月显示、未改动时保留原日。③技术与作业能力：船长 / 船宽 / 型深 / 吃水（m）、吨位与吨位类别、主机功率（kW）/ 台数 / 型号 / 转速、航速（kn）、定员（人）、轴带发电机功率/台数、作业能力；按船型渲染可配置作业能力字段（测量船 测量设备 / 精度(m) / 测深(m)，疏浚船 疏浚能力(m³/h) / 疏浚深度(m)，应急抢险船 抢险人数 / 装备，航标管理船 吊装能力(t) / 作业甲板(m²)，航道维护船 维护能力(m²/h)，工作保障艇 续航(nm)）。④管理与停靠：管理单位 / 权属单位 / 维护责任主体 / 负责人 / 使用单位 / 停靠基地（下拉 13 个基地）/ 档案状态；选中基地后只读 leaflet 预览（无坐标时显示「停靠基地暂无位置（未登记坐标），档案仍可正常保存与查看」）。⑤证书子表：新增 / 编辑 / 续期 / 删除，列 类别 / 证号 / 签发单位 / 生效日期 / 到期日期 / 附件 / 当前版本；续期把旧行设为「历史」并新增一行「当前」、版本号递增，长期有效证书到期留空并打 tag。证书落库走 `/api/shp/certificate`（`shipId` 关联），附件与版本号存 `remark.extra.certFiles/certVersions`。⑥资料登记：名称/文号、核实日期、附件 chips，存 `remark.extra.materials`。⑦校验：必填（编码 / 船名 / 种类 / 管理单位 / 至少一项来源标识）、数值非负与整数、建造年月不晚于当月、证书与资料日期先后、附件可用性，失败弹「保存前请先修正」并定位到对应分区。⑧保存：重复编码弹「编码重复」并提供「查看已有档案」直达已有档案；编辑前比对记录签名（`recordSig` = 名称 / 管理单位 / 状态 / 停靠基地 / remark / updateTime），不一致弹「版本冲突」提供「刷新核对」；保存失败提示「保存失败，请重试（已填内容已保留）」；离开有未保存内容时二次确认。验证（可见 Chrome 9336 + CDP，`_tmp/cdp-form-new.cjs` / `cdp-form-edit.cjs` / `cdp-form-create.cjs` / `cdp-form-conflict4.cjs` / `cdp-guard2.cjs` / `cdp-dup.cjs` / `cdp-nocoord.cjs` / `cdp-month-test3.cjs`）：新建页 4 个分区 / 32 个表单项 / footer 常显 / 面包屑「工作船舶管理 › 船舶档案 › 新建船舶档案」；空表单保存列 5 条必填错误；新建 TEST-7788 + 证书 + 资料保存成功（id=45，remark 内 materials / certFiles / certVersions 正确），编辑页回显证书 v1，续期后变「历史 v1 + 当前 v2」且 `certNo/certExpire/certStatus` 同步；重复编码 QZCB0001 → 弹窗「编码「QZCB0001」已被档案「琼港航海口005」使用」，点「查看已有档案」到 `#/biz_vessel/1/edit`；外部改记录后保存 → 弹「版本冲突」，刷新核对后回填服务器值、不再脏；改名后点返回 → 「未保存提示」，继续编辑留在原页；停靠基地改昌江 → 原地显示无坐标提示；月精度 TEST-8802 新建 → `factoryDate=2019-03-01` + `factoryDatePrecision=month`，重开仍显示 `2019-03`、原样保存后精度保持 month；测试数据 TEST-7788/45、证书 2/3、TEST-8801/46、TEST-8802/47 均已清理，列表回 38 条；`errs: []`；`vite build` 19.60 s 通过（仅既有大 chunk 告警）。截图 `_shots/vessel_form_new.png`、`vessel_form_edit.png`、`vessel_form_validate.png`、`vessel_form_duplicate.png`、`vessel_form_conflict.png`、`vessel_form_guard.png`、`vessel_form_nocoord.png`。

- 船舶档案详情改独立页（2026-11-29）：新建 `frontend/src/views/VesselDetailView.vue`（约 830 行），`frontend/src/router/index.js` 在 `biz_vessel/:id/edit` 之后加 `biz_vessel/:id`（`vesselDetail`，标题「船舶档案详情」），`frontend/src/views/VesselView.vue` 删除内联详情弹窗，`openDetail` 改跳 `/biz_vessel/:id`、「更多 → 归档」改跳 `?archive=1`。①页头：132×96 照片（`imageUrl` 或占位）、船名 + 档案状态 tag、编码 / 类型 / 单位、建档 / 最近更新 / 停靠基地；右上「编辑」「查看实时动态」「更多（维护记录 / 地图定位 / 归档）」，已归档时编辑与归档禁用并给 tooltip。②正文四标签：「基本信息」为技术性能 / 管理与使用 / 建造与证书三组字段 + 右侧停靠基地只读地图与档案概况（证书、资料来源、使用记录、变更记录、最近维护）；「证书与资料」证书表（类别 / 证号 / 签发单位 / 生效 / 到期（长期有效 tag）/ 附件 / 当前版本，附件可点开列表）+ 资料来源表（名称文号 / 核实日期 / 附件）；「使用记录」日期区间筛选，列为 使用起止 / 时长 / 里程 / 负责人 / 用途 / 使用人 / 来源 / 轨迹，缺失字段显示「—」+ 警示图标 tooltip 说明原因（如「负责人未登记（船员档案未关联）」「轨迹点不足 2 个，无法计算里程」），无轨迹时退化为养护日志行并逐项标注缺失原因；「变更记录」按时间倒序，列为 变更时间 / 操作者 / 变更项 / 变更前 / 变更后。③数据来源：使用记录由 `/api/shp/track`（按 `shipId`，1176 条中 1/2/5/7/8 各 48 条、3/4/6 各 8 条）按天聚合出起止、时长、球面距离里程，缺轨迹时用 `/api/base/maintain-record?objectType=船舶` 兜底；变更记录 `/api/pub/edit-log` 实测 total 0（档案审计表从未写入），改由 `frontend/src/mock/vessel-changes.js` 的种子 + localStorage（`vessel-change-log`，`appendChange`）模拟；归档阻断由 `frontend/src/mock/vessel-blocks.js` 提供（id 2 未结束作业 `WO-20261129-07`、id 5 生效规则 `GR-2026-013`）。④归档弹窗：船名 + 编码、归档影响三条、系统检查（通过 / 阻断并逐条列原因）、归档原因必填 200 字，阻断或原因为空时「确认归档」禁用；成功后 `PUT /api/base/vessel` 置 `status=1`、写一条变更记录、页面转只读并出现提示条。⑤修掉三个坑：详情页两处瓦片层漏传 `subdomains:'1234'`（默认 `abc` 在本机全部 error → 只出浅蓝底）；`renderBaseMap()` 在 `loading` 仍为 true 时调用导致 `mapEl` 为 null，改到 `loadAll` 的 finally 之后 `await nextTick()`；底图 zoom 14 在海面中央看不清，基地图改 zoom 11。验证（可见 Chrome 9336 + CDP，`_tmp/cdp-detail-page.cjs` / `cdp-detail-tabs.cjs` / `cdp-archive-test2.cjs` / `cdp-archived-check.cjs` / `cdp-detail-shots3.cjs`）：`#/biz_vessel/1` 四个标签、34 个字段、地图 4 张瓦片、`errs: []`；使用记录 2 条（2026-11-26 00:00→16:30 16.5h 1.9km、11-25 17:00→23:30 6.5h 0.6km，负责人陈海东、用途航道巡检、使用人林志强），id 3 负责人显示「— ⚠」缺因；变更记录 4 条倒序；归档 id 1 成功（tag→已归档、提示条、编辑禁用），随后已用 `PUT /api/base/vessel` 还原 status=0 并清 `localStorage['vessel-change-log']`；id 2 归档被作业单阻断（原因框与确认按钮禁用）；已归档 id 6 详情只读、更多菜单「已归档」禁用、维护记录与地图定位可用；列表仍 38 条（归档档案默认隐藏）；另给 id 1 补 1 张演示证书（琼港检0001）与 1 条资料来源，用于证书/附件展示；`vite build` 13.57 s 通过（仅既有大 chunk 告警）。截图 `_shots/vessel_detail_basic.png`、`vessel_detail_cert.png`、`vessel_detail_usage.png`、`vessel_detail_usage_missing.png`、`vessel_detail_changes.png`、`vessel_detail_archive.png`、`vessel_detail_archive_blocked.png`、`vessel_detail_archived.png`、`vessel_detail_archived_after.png`。

- 新增「工作船舶查询统计」页并移除船舶档案下的统计分析（2026-11-30）：新建 `frontend/src/views/VesselQueryStatsView.vue`（约 2000 行）与 `frontend/src/mock/vessel-search.js`（电子航道折线 6 条 / 航标点 7 个 / 已授权选区 4 个 / 月度确认快照 2026-06..11，含未归档月份），`frontend/src/config/menu.js` 在「船舶档案」后插入菜单项，`frontend/src/router/index.js` 删除 `vessel-stats` 路由并新增 `/vessel-query-stats`（`vesselQueryStats`，`meta.parent` 留空与「船舶档案」同级），`frontend/src/views/VesselView.vue` 删除面包屑动作区的「统计分析」按钮、`goStats` 与 `DataAnalysis` 导入，删除 `frontend/src/views/VesselStatsView.vue`。①筛选区：常用 编码或船名 / 船舶种类 / 管理单位 / 作业状态 / 航行区域，高级 停靠基地 / 维保周期 / 能耗等级 / 证书状态 / 档案状态 / 统计期间（默认 档案状态=有效、近 7 天）；右侧 地图选区 / 重置 / 查询；查询后在结果区上方列出可单项移除的条件标签与统计时间，筛选改动未查询时出现「筛选条件已修改」提示。②地图选区对话框：口径切换「最近有效船位 / 时段内经过」并显示生效口径，4 个已授权区域（琼州海峡东部 QZ-XZ-01、海口湾 HK-JC-02、澄迈湾 CM-WB-03、洋浦港区 YP-GQ-04）或手绘闭合多边形（逐点添加、≥3 点、双击或「闭合」完成），时段模式必选起止并校验倒置 / 早于 2025-01-01 / 晚于今日 / 与统计期间无交集，多边形校验自相交、面积 0、越出可查询范围，都就地提示；「应用」只写筛选区并提示点「查询」才刷新，「清除」只清地图范围、保留其他筛选。③结果区：4 张指标卡（匹配船舶 / 存在有效位置 / 证书临近到期 / 证书已过期），「统计台账」10 列（船舶编码 / 船名 / 船型 / 管理单位 / 作业状态 / 最近所在区域（悬停给时点与来源）/ 维保周期 / 能耗等级 / 证书状态 / 操作），行尾「查看档案」「地图定位」（无位时禁用并给原因）；「地图分布」左侧 300 px 船舶列表、右侧电子航道图（航道虚线、选区、按证书状态着色点位、选中浮层含「选区片段起止与点数」、角标「可定位 X / 匹配 Y」，列表与点位双向联动）；「分析图表」第一行按船型 / 按管理单位横向条形（点击图形下钻，写入筛选并重查，「未知」按统一值处理），第二行证书状态分布 + 运行趋势（日 / 周 / 月 × 出勤船数 / 合计使用时长，缺数断点并注明原因）。④导出：明细台账 / 汇总报表，对话框展示沿用的查询条件、数据时点、记录数、14 列字段范围、CSV（有权限）与 XLSX（未开通）、上限 2000 行，生成显示进度与结果、失败可重试，下载前重校验快照与角色，CSV 头附报表类型 / 统计条件 / 统计时间 / 数据时点 / 统计期间 / 统计单位 / 口径。⑤口径：证书按单证层优先、缺失回退档案 `certNo/certExpire`，优先级 已过期 > 临近到期（≤90 天）> 待核实 > 有效，无资料为「未登记」；空间筛选只与有效定位点或连续轨迹片段求交，定位中断不插补；台账 / 图表 / 导出共用同一快照，切换标签、打开导出与下载前用指纹（船总数 + 最新 `updateTime` + 轨迹总数）校验，变化时提示「数据已更新，当前页面仍是旧查询快照」。⑥修掉实测暴露的两处真实问题：查询骨架屏（`v-if="loading"`）会卸载重建结果区，地图 / 图表实例仍指向旧节点（地图空白、图表不重绘、条形无法下钻）——`initMap()` 增加容器同一性判断后重建，`runQuery()` 改为先收骨架屏再 `nextTick()` 初始化，`initChart()` 增加 `getDom()` 校验与下一帧 `resize()`；横向条形下钻改由 `chart.getZr().on('click')` + `convertFromPixel()` 按像素换算类目与条形长度命中（zrender 的点击事件不带图形 target，`chart.on('click')` 不会触发）。验证（可见 Chrome 9336 + CDP，`_tmp/cdp-qs.cjs` / `cdp-qs-range.cjs` / `cdp-qs-drill5.cjs` / `cdp-qs-poly.cjs` / `cdp-qs-poly2.cjs` / `cdp-qs-stale.cjs` / `cdp-qs-links.cjs` / `cdp-qs-reset.cjs`）：默认查询 38 艘、KPI 38 / 38 / 4 / 13、标签 档案状态 + 统计期间；选「琼州海峡东部作业区 · 最近有效船位」→ 15 艘、地图 15 点 + 多边形 + 航道虚线；「时段内经过」2026-11-25 08:00 ~ 2026-11-26 08:00 → 台账 15 行、选中浮层「选区片段 2026-11-25 16:58 ~ 2026-11-26 16:28（48 个定位点）」、绿色片段轨迹 1 条；手绘 4 顶点多边形 → 标签「自绘多边形（4 个顶点） · 最近有效船位」、23 艘；自相交多边形闭合 → 「多边形存在自相交，请调整顶点后重新闭合」；点「按船型统计」第 4 条 → 提示「已按船舶种类下钻：航标管理船」、标签新增、下拉同步、台账 3 行、三张图按新口径重绘；移除「档案状态」标签 → 42 行，重置 → 38 行；「查看档案」→ `#/biz_vessel/1`，「地图定位」→ 切到地图、该船高亮并出浮层；明细 CSV 15 行 3.3 KB（5 行报表头 + 14 列，QZCB0001 的证书编号取单证层 `琼港检0001`、其余回退档案 `琼船检00NN`），汇总 CSV 1.2 KB（按船型 / 按管理单位两段各带合计行）；临时新建一艘船后切换标签出现「数据已更新」提示条，删除后总数回 42；控制台 0 错误；`vite build` 17.74 s 通过（`VesselQueryStatsView` 54.02 kB，仅既有大 chunk 告警）。截图 `_shots/vessel_query_overview.png`、`vessel_query_map.png`、`vessel_query_map_selected.png`、`vessel_query_chart.png`、`vessel_query_area.png`、`vessel_query_area_result.png`、`vessel_query_area_map.png`、`vessel_query_area_err.png`、`vessel_query_range_result.png`、`vessel_query_range_map.png`、`vessel_query_tooltip.png`、`vessel_query_poly.png`、`vessel_query_poly_err.png`、`vessel_query_drill.png`、`vessel_query_locate.png`、`vessel_query_reset.png`、`vessel_query_export.png`、`vessel_query_export_result.png`、`vessel_query_export_summary.png`、`vessel_query_export_summary_result.png`、`vessel_query_stale.png`、`vessel_query_list_entry.png`。

- 「船舶一张图」改名「实时动态与围栏」并重做（2026-11-30）：`frontend/src/config/menu.js` SHIP_CHILDREN 首项改为 `{ title: '实时动态与围栏', path: '/vessel-map' }`，`frontend/src/router/index.js` 的 `/vessel-map` 由 `OneMapView`（`mode=vessel`）换成新页 `frontend/src/views/VesselLiveFenceView.vue`（约 1900 行），新增 `frontend/src/mock/vessel-live.js`：授权管养范围 QZ-AUTH-01（11 顶点）、参考航线 3 条（徐闻—海口主航线 / 海口湾进港 / 洋浦进港）、实时船位模拟（有效 / 已超时 / 暂无定位 / 待核验四态，超时船带最后有效位置）、围栏补充字段（关联对象、版本历史、触发与确认恢复规则、通知对象）与 2 条模拟围栏（M9 草稿、M10 已过期）、9 条告警的补充字段（首次/最近触发、次数、定位质量、规则版本、通知记录、处置时间线）、6 条标识关联与 8 条待核验报文。四个标签：①实时监控 三栏 280 / 自适应 / 320，左栏按编码或船名搜索 + 船型 / 单位 / 定位状态 / 作业状态筛选 + 船舶卡（船名、监测标识、最新采集时刻、告警数），中区电子航道图（缩放、回到辖区、图层开关、自动跟踪、图例），右栏选船详情（作业状态 / 实时位置 / 航速 / 航向 / 定位源 / 采集时间 / 状态标签 + 船舶档案 / 轨迹回放）或待核查告警摘要；船舶用方向箭头 + 短标签，过期船位灰色虚线标「最后有效位置」，链路失败出页级提示与上次成功更新时间。②轨迹回放 从详情或告警带入船舶与时段，工具栏 船舶 / 起止 / 定位源 / 查询，地图渲染经校验的分段轨迹并标起终点与事件点，下方时轴播放 / 暂停 / 速度 / 滑块与当前采集时间，右栏当前点经纬度 / 采集时间 / 来源 / 航速 / 航向与告警入口；按采集时间排序标注缺口，连续段实线、中断处断开，无有效点显示「该时段暂无可回放轨迹」+「调整时段」，返回实时监控恢复原船与视窗。③围栏管理 新建围栏 + 名称 / 类型 / 状态 / 生效日期 / 适用船舶筛选，左表格（名称 / 类型 / 关联对象 / 生效时段 / 规则摘要 / 版本 / 状态 / 操作）右地图预览；草稿 / 已发布待生效 / 生效 / 已停用 / 已过期分状态给按钮；编辑页 70/30（地图绘制 + 规则面板），支持逐点画多边形、编辑顶点、撤销、清除、边界预览与闭合 / 自相交 / 坐标基准 / 权限范围 / 重叠 / 对象冲突校验，发布走确认弹窗并保留版本，停用需填原因。④告警记录 顶部待确认 / 核查中 / 已关闭统计 + 时间 / 船舶 / 类型 / 围栏 / 等级 / 状态筛选，列表给事件编号 / 船舶 / 类型 / 首次与最近触发 / 等级 / 状态 / 负责人，点行开抽屉：左侧小地图（围栏、触发点、前后轨迹）、右侧来源与定位质量、规则版本、状态、通知记录、处置时间线，动作 签收 / 记录核查结果 / 关闭 / 回放相关轨迹（关闭前校验核查结果，回放继承船舶与异常时间窗）；模拟事件「示例测量船进入作业禁区」为待确认。⑤「定位接入核验」抽屉：标识关联（来源 / 外部标识 / 归属船舶 / 有效起止 / 最近收到，新增与解除；同来源标识同时段重复时提示冲突对象）与待核验报文（按来源 / 标识 / 原因 / 接收时间筛选，未匹配、重复关联、质量异常，可带入关联或查看详情），变更保留历史有效期。修掉实测暴露的问题：全部 leaflet 几何调用把 `[lng,lat]` 当 `[lat,lng]` 传入（地图框到北部湾、`Invalid LatLng object`），加 `ll()/llList()/latLng()` 统一转换；`liveFor()` 读 `row.lon` 而档案行是 `lng/lat` 导致实时位置 NaN；骨架屏重建后地图/图表实例仍指向旧节点（改为容器同一性判断后重建）；筛选变化后地图不重绘（`watch(monRows)` 重画）；围栏编辑器打开时容器未定尺寸（`invalidateSize` 延时 360 ms）；`validateFence`/`formRow` 调用未定义的 `editor.owner()`（改为 `canManageFence()` 与 `currentUser()`）；新建围栏提交发布后不入表（`confirmPublish` 补 `unshift`，新建版本从 v1 起）；`jumpHour()` 用 `toISOString()` 造成时区偏移（回放结束时间倒退 8 小时），改为本地时间格式化；模拟告警时间从 11-30 对齐到轨迹窗口 11-26 16:18；围栏表格列宽与图例遮挡。验证（可见 Chrome 9336 + CDP，`_tmp/cdp-live.cjs` / `cdp-live-filter.cjs` / `cdp-live-replay.cjs` / `cdp-live-replay2.cjs` / `cdp-fence6.cjs` / `cdp-live-fence7.cjs` / `cdp-live-alarm.cjs` / `cdp-live-alarm2.cjs` / `cdp-live-verify.cjs`）：实时监控 38 张船卡、36 个船位、16 张瓦片、角标「匹配 38 / 38 艘 · 有效 24 · 待核查 4」、6 条待核查摘要，选船右栏字段齐全；筛选「已超时」8 条且地图同步 8 点，关闭「船位」图层 markers 归 0，关闭「底图要素」瓦片透明，刷新船位保留选船与视窗；轨迹回放 48 点、时间轴 1/48 → 播放 3 秒到 3/48（2026-11-25 18:00:00）；围栏表格 10 行、8 列无横向滚动（994/994），新建「测试围栏E（琼海东侧）」校验 9 项全绿、发布后 11 行 `v1 / 已发布待生效`、停用后只剩「详情 / 编辑草稿」、详情含版本历史 v3/v2/v1；告警 6 待确认 / 0 核查中 / 8 已关闭、抽屉 20+ 瓦片，签收后负责人 admin 且状态核查中，记录核查结果后关闭 → 5 待确认 / 10 已关闭；由告警「回放相关轨迹」继承船舶与 2026-11-26 16:08 ~ 16:34 时段并显示事件点；定位核验抽屉 14 条标识关联、重复标识提示「该来源标识在同一时段已关联「琼港航海口005」…请先解除或调整生效时间」、待核验报文 7 行含未匹配 / 重复关联 / 质量异常；控制台 0 错误；`vite build` 12.56 s 通过（`VesselLiveFenceView` 84.8 kB js / 17.0 kB css，仅既有大 chunk 告警）。截图 `_shots/live_monitor.png`、`live_monitor_selected.png`、`live_monitor_filter.png`、`live_monitor_refresh.png`、`live_replay.png`、`live_replay_played.png`、`live_replay_from_alarm.png`、`live_fence.png`、`live_fence_editor.png`、`live_fence_check.png`、`live_fence_publish.png`、`live_fence_published.png`、`live_fence_detail.png`、`live_fence_stopped.png`、`live_alarm.png`、`live_alarm_drawer.png`、`live_alarm_signed.png`、`live_alarm_check.png`、`live_alarm_checked.png`、`live_alarm_closed.png`、`live_verify_bind.png`、`live_verify_add.png`、`live_verify_conflict.png`、`live_verify_raw.png`。
- 左侧菜单下线「航标遥控遥测」（2026-11-30）：`frontend/src/config/menu.js` 新增 `const REMOVED_GROUPS = ['航标遥控遥测']`，在 `baseGroups` 生成前按分组名过滤（连同 `NEST` 折叠的子项一起消失）；`frontend/src/router/index.js` 新增同名常量，`moduleRoutes` 生成时跳过该分组的模块（`hb_telemetry` / `hb_offline` / `hb_work_order` / `hb_op_log`，`hb_terminal` 原已在 HIDDEN），并加 `CUSTOM_KEYS` 机制让 `mro_hazard_kb` 走手写路由。`frontend/src/config/modules.js` 是 `tools/gen.py` 产物未改：重新生成模块清单后若又出现该分组，仍由这两处过滤兜住。验证：`#/mro_hazard_kb` 页面 `body.innerText` 无「航标遥控遥测」、侧栏「航标管理」只剩 航标一张图 / 航标信息 / 终端设备 / 绑定配置 / 运行监测 / 预警处置 / 养护作业 / 航标更换 八项；`/mro_hazard_kb*` 深链可直达，`hb_*` 旧链接落入 catch-all。截图 `_shots/hk_list_sample.png`（侧栏现状）。

- 「安全隐患知识库」按说明重做（2026-11-30）：`frontend/src/views` 新增三页 + 一个抽屉，`frontend/src/mock/hazard-kb.js` 提供演示数据层（约 640 行，localStorage key `yh_hazard_kb_v1`）。后端 `mro_hazard_kb` 只有 23 行基础列，没有审核态 / 有效期 / 依据记录 / 案例图片 / 历史版本 / 引用快照字段，`remark` 仅 255 字符装不下 JSON，所以**这些能力全部实现在前端数据层**：首次进入用 `crud.list('mro/hazard-kb' | 'mro/safety-check-item' | 'mro/safety-check')` 种子化 23 行（21 有效 + 2 停用）并写缓存，之后增删改只在本地，`syncBaseToBackend()` 尽力把编号/名称/分类/风险/版本/状态/useCount 回写后端（remark 截 200 字符）。①列表页 `frontend/src/views/HazardKbView.vue`：主区左 224px 隐患分类树（全部分类 + 设备故障 8 / 操作风险 5 / 航行隐患 5 / 维修缺陷 5，计数随新增实时更新），右侧标题行右上「检查端取用」「新增条目」，筛选 关键词 / 适用船型 / 设备类别 / 风险等级 / 状态（默认「有效」）单行排列，查询走 `draft` → `applied` 快照，列为 编号(140) / 名称(176) / 分类(90) / 适用对象(176) / 风险等级(80) / 版本(68) / 状态(82) / 生效时间(150) / 操作(104)，生效时间两行（起始日 + 「至 YYYY-MM-DD」或「长期有效」），行尾「查看 / 修订」，10/20 分页；「暂无适用条目」空态给「清空条件 / 返回检查 / 登记新条目」。②编辑页 `frontend/src/views/HazardKbFormView.vue`：左侧「基本信息 / 判定与整改 / 依据与案例」页内跳转（错误按分节打红点），右侧三块表单——基本信息（编号 / 名称 60 字 / 分类 / 风险等级 / 适用船型多选含「全部船型」互斥 / 设备类别多选 / 生效日期 / 失效日期 + 有效期重叠提示）、判定与整改（隐患描述 / 判定条件 / 防范措施 / 整改要求 四个 textarea 带字数）、依据与案例（依据名称 / 版本 / 条款位置 + 典型案例 + 案例图片自绘上传 ≤3 张 1MB）；底部固定「取消 / 保存草稿 / 提交审核」，`validate()` 逐项校验（重复编号、必填、日期先后、长期有效），失败按分节定位并保留内容，`onBeforeRouteLeave` 未保存确认；有效期重叠只提示不阻断（种子数据适用对象高度重叠，硬拦会让审核流程走不通）。③详情页 `frontend/src/views/HazardKbDetailView.vue`：全宽头部（名称 + 自绘 `.hk-chip` 风险/状态 + 当前版本 + 编号 + 修订/退回/发布/停用）与一行摘要，状态提示条（待审核 / 已退回 / 已停用），三页签「当前内容 / 历史版本 / 引用记录」：历史用 `el-timeline` 并支持逐条「对比」出 before/after 表格，引用记录列 检查单号 / 船舶 / 检查类型 / 检查日期 / 结果 / 引用版本 / 问题描述并带「快照」弹窗（引用版本、适用范围、风险、判定依据、整改要求 + 「现场判定由处理人另填」说明）；退回必填意见、停用必填原因（空值走行内红字而非 toast），发布弹窗展示适用范围 / 生效时间 / 版本 vX.Y → vX.(Y+1)。④检查端抽屉 `frontend/src/components/HazardKbPicker.vue`：680px，两步（筛选列表 → 回填卡片），只列 `status === '有效'` 且有效期覆盖生效日期的条目，按船型 / 设备类别 / 生效日期过滤，空态给「暂无适用条目」+ 当前条件 + 三个出口（清空条件 / 返回检查 / 依据现场记录登记隐患），确认后回填建议等级、判定依据、整改要求并显示引用版本号。⑤示例条目：说明里的「主机冷却水管路渗漏」以 `HZ010024`（版式与种子一致的 v1.0、中风险、工作保障艇/航标管理船 × 主机系统）内置在数据层，列表编号、详情风险等级与典型案例三处都标「示例数据」虚框标签。⑥权限：`permissions()` 只对 admin / 中心管理员开放 新增 / 修订 / 提交 / 审核 / 发布 / 停用，其余角色只读 + 取用。已知边界（按目前口径交付）：检查端没有真实「检查记录编辑页」，抽屉作为取用流程演示入口，确认只回填不写后端检查项；提交审核 / 退回 / 停用会把 `status` 同步回后端演示库（本轮测试后已按 `BOOT-INF/classes/db/data.sql` 还原为 23 行、21 有效 / 2 停用、版本与 useCount 原值）。验证（可见 Chrome 9336 + CDP，`_tmp/cdp-hk-verify*.cjs` / `cdp-hk-probe-submit.cjs` / `cdp-hk-sample.cjs`）：列表 24 条（23 种子 + 1 示例）/ 当前有效 22、行高 49px、操作列右缘 = 表右缘 1612；空表单提交 6 条错误文案且内容保留；行 1 提交审核 → 待审核 + 「2026-11-30 09:24 由 中心管理员 提交」；发布 v1.0 → v1.1 生效并写两条历史；退回填意见 → 已退回 + 红条「已退回：…（时间）」+ 只剩「修订」；停用填原因 → 停用且无可用动作；引用记录 9 行、快照弹窗字段齐全；抽屉 21 条可用、第 3 条回填弹「已回填检查项」、2020-01-01 生效日 → 0 条空态与三个出口可用；控制台 0 错误；`vite build` 通过（仅既有大 chunk 告警）。截图 `_shots/hk_list_sample.png`、`hk_detail_sample.png`、`hk_detail3.png`、`hk_detail_pending.png`、`hk_detail_published.png`、`hk_detail_hist.png`、`hk_detail_refs.png`、`hk_detail_snapshot.png`、`hk_detail_rejected.png`、`hk_detail_stopped.png`、`hk_form_invalid2.png`、`hk_form_basis.png`、`hk_picker.png`、`hk_picker_filled.png`、`hk_picker_empty.png`、`hk_register_from_empty.png`、`hk_empty.png`、`mro_safety_check.png`。

- 左侧菜单：安全检查三项下线、新增「安全检查台账」（2026-11-30）：`frontend/src/config/menu.js` 的 `HIDDEN` 追加 `mro_check_tpl` / `mro_safety_check` / `mro_safety_check_item`（模块与 gen.py 产物 `frontend/src/config/modules.js` 未改），新增 `FOLDER_EXTRA = { '船舶智能机务管理/隐患与安全检查': [{ title: '安全检查台账', path: '/mro_safety_ledger' }] }` 并在 `nestChildren()` 里按 `group + '/' + title` 注入——台账没有 modules.js 条目，不注入会被折叠逻辑丢掉。`frontend/src/router/index.js` 的 `CUSTOM_KEYS` 加 `mro_safety_ledger`，在 `mat-overview` 之前插入三条手写路由：`/mro_safety_ledger`（列表）、`/mro_safety_ledger/new`（登记检查，`?id=` 续录草稿）、`/mro_safety_ledger/:id`（检查详情，`?hazard=&tab=hazards` 定位隐患）。验证（`_tmp/cdp-sl-verify2.cjs`）：「隐患与安全检查」子菜单只剩「安全隐患知识库 / 安全检查台账」，旧三项不出现在侧栏与 `flatMenu`，旧深链仍可打开通用页。截图 `_shots/sl_list_final.png`（侧栏现状）。

- 「船舶安全检查台账」按说明实现（2026-11-30）：新增 `frontend/src/mock/safety-ledger.js`（约 620 行，localStorage key `yh_safety_ledger_v1`）与三个页面 `frontend/src/views/SafetyLedgerView.vue` / `SafetyLedgerFormView.vue` / `SafetyLedgerDetailView.vue`。后端 `mro/safety-check`(60) / `mro/safety-check-item`(240) / `mro/check-tpl`(6) 只有扁平单据与检查项，没有整改流程、复查记录、处理日志、证据附件与版本字段，所以**整改/复查/日志全部实现在前端数据层**：首次进入用三个接口种子化（60 单 / 240 项 / 120 条隐患），之后增改只在本地。①列表页：面包屑「航道养护尺度动态管理 › 船舶智能机务管理 › 船舶安全检查台账」，标题行给「共 60 次检查 · 隐患 120 条（未闭环 82）· 统计时点」+「导出」「登记检查」；`检查记录` / `整改待办` 两栏标签（待办带条数），记录页筛选 船舶 / 检查类型 / 检查日期区间 / 检查状态 / 责任单位，待办页另加 隐患等级 / 责任人 / 整改期限区间 / 「仅看逾期」开关（`@change` 即时生效）；结果上方四色 chip「待整改 61 / 待复查 21 / 已逾期 61 / 已闭环 38」点击切换同口径条件、再点取消；记录表列 检查编号 / 船舶 / 类型 / 检查日期 / 检查人 / 隐患数 / 未闭环数 / 状态 / 操作（操作列 148px 容下草稿行的「查看 + 继续录入」），待办表以隐患编号为行（船舶 / 检查编号 / 隐患内容 / 等级 / 责任人 / 整改期限 + 逾期标记 / 状态 / 处理）；分页 10/20/50；导出弹窗展示统计时点、筛选条件、行数（240）、17 个字段与权限说明，确认后前端生成带 BOM 的 CSV（前三行为报表名、统计时点、筛选条件）。②录入页：两列表单 船舶（选后自动带出编码 / 责任单位 / 船型）/ 检查类型 / 检查时间 / 检查地点 / 检查人员 / 依据或模板，下方按类别（主机系统 / 辅机设备 / 导航设备 / 助航设施 / 船体结构 / 其他）折叠的检查项，每项常显「检查内容 + 符合 / 不符合 / 不适用 / 未检 + 说明 + 证据入口」，支持「插入标准项」（12 项）「全部标为符合」「添加检查项」「移除」；结果默认留空，说明只在「不适用 / 未检」时必填；选「不符合」出现「登记隐患」→ 右侧 560px 抽屉（问题 / 部位 / 等级 / 依据 / 处置意见 / 责任人 / 整改期限 / 附件），抽屉内「从隐患知识库取用参考」调 `HazardKbPicker`，选中后弹「确认引用参考内容」再回填建议等级、判定依据（带「引用 HZxxxxxx vX.Y」）与整改要求；底部固定「取消 / 保存草稿 / 提交检查」，空提交 14 处（12 项「请给出检查结果」+ 船舶 + 检查人员）逐项红字并滚动定位到首个问题项；离开有未保存内容二次确认。③详情页：头部展示检查编号 / 状态 chip / 船舶与 检查结果（发现 N 项隐患，未闭环 M 项）、检查类型 / 时间 / 人员 / 责任单位 / 依据 / 地点 / 结案，右侧隐患进度条（待整改 / 逾期 / 待复查 / 已销号 + 共 N 项）；三页签「检查项目」（单表 + 类别列，结果 chip、说明、证据数、隐患编号可跳转）、「隐患与整改」（卡片左区 问题 / 部位 / 等级 / 依据 / 整改期限 / 责任人 / 处置意见，右区按时间列日志并给「提交整改」「通过并销号」「退回整改」）、「处理记录」（全部日志倒序）；提交整改弹窗填 措施 / 完成时间 / 证据，通过并销号意见选填、退回整改必填（空值行内红字且弹窗不关）；「已闭环」可归档，归档后只读。④状态口径：检查单 `草稿 / 整改中 / 复查中 / 已闭环 / 已归档` 由 `deriveStatus()` 推导（有未销号且无待复查 → 整改中；有待复查 → 复查中；全部销号 → 已闭环；归档优先；草稿保持），单项隐患 `待整改 / 待复查 / 整改退回 / 已销号`；逾期 = 有整改期限且早于今天且未销号；列表/看板/待办/导出共用同一筛选快照，`updatedAt` 变化时详情提示重新读取。⑤原型示例：固定挑 `C3`（`SCQZCB000320261114003`）造一条「待复查」（YH0008，且已逾期 1 天）与一条未闭环逾期隐患分开显示。验证（可见 Chrome 9336 + CDP，`_tmp/cdp-sl-flow1.cjs` / `cdp-sl-flow2.cjs` / `cdp-sl-refcheck.cjs` / `cdp-sl-verify3~6.cjs` / `cdp-sl-shots.cjs`）：菜单与深链正常；列表 60 条、首屏 10 行 9 列、看板 61/21/61/38，点「待复查」9 条再点取消回 60；待办 62 条、「仅看逾期」61 条、首行 YH0238 逾期；录入页选船带出编码与单位、插入标准项 12 项、不符合→隐患抽屉 8 字段、知识库取用回填等级/依据/处置意见成功；提交生成 `SC20261130061`（整改中、隐患 YH0121），详情提交整改 → 复查中，通过并销号 → 隐患已销号、单据已闭环、日志两条，返回台账该行 1 隐患 0 未闭环；退回整改空意见行内报错、填写后隐患「整改退回」并回「整改中」；导出 CSV 245 行（240 数据行 + 3 行表头 + 空行）、17 字段；归档后状态「已归档」且按钮清空；控制台 0 错误；`vite build` 通过（仅既有大 chunk 告警）。截图 `_shots/sl_list_final.png`、`sl_todo_final.png`、`sl_todo_overdue.png`、`sl_detail_items.png`、`sl_detail_hazards.png`、`sl_detail_logs.png`、`sl_detail_rejected.png`、`sl_dialog_reject_err.png`、`sl_form.png`、`sl_form_items.png`、`sl_form_invalid.png`、`sl_export.png`、`sl_archive_confirm.png`。

- 「船舶智能机务管理」去掉二级折叠、页面直接平铺（2026-11-30）：`frontend/src/config/menu.js` 删除 `NEST['船舶智能机务管理']` 的四个分组（设备与生命周期 / 隐患与安全检查 / 维保与备件 / 运行效能分析），并移除随折叠存在的 `FOLDER_EXTRA` 机制——「安全检查台账」改由 `EXTRA['船舶智能机务管理']` 直接给出；新增 `SUB_ORDER['船舶智能机务管理']` 固定平铺顺序：**安全隐患知识库 / 安全检查台账 / 挖泥作业统计** / 机务总览 / 船舶设备档案 / 机务全生命周期 / 故障记录 / 维保项目配置 / 维保保养计划 / 备件消耗预测 / 技术状态评估 / 船舶能耗记录 / 能耗标杆 / 维修技改建议（14 项，前三项按业务要求置顶，全部为一层子项，`folder` 不再出现）。`flatMenu` 与面包屑不受影响（`/mro_safety_ledger` 仍在其中）。验证（`_tmp/cdp-mro-flat.cjs`）：`menuGroups` 该分组 `children.every(c => !c.folder)` 为真、14 条 path 与顺序符合预期；页面 `body.innerText` 已无「设备与生命周期 / 隐患与安全检查 / 维保与备件 / 运行效能分析」四个文件夹标题；养护物资管理、养护计划管理的折叠保持原样。截图 `_shots/sl_menu_flat.png`。

- 「挖泥作业统计」改名「挖泥船作业效率分析」并按说明重做页面（2026-11-30）：`frontend/src/config/menu.js` 新增 `TITLE_OVERRIDE = { mro_dredge_efficiency: '挖泥船作业效率分析' }`（`modules.js` 是 `tools/gen.py` 生成物，`m.cn` 仍是「挖泥作业统计」，只在菜单层覆盖，`SUB_ORDER` 注释同步）；`frontend/src/router/index.js` 的 `CUSTOM_KEYS` 追加 `mro_dredge_efficiency` 并手写路由（`path` 仍为 `mro_dredge_efficiency`，左侧高亮靠 `route.path === path` 判定），`meta` 带 `ownCrumb: true`；`frontend/src/layout/AppLayout.vue` 的 `flushPage` 追加 `route.meta.ownCrumb`（该页自带「航道养护尺度动态管理 › 船舶智能机务管理 › 挖泥船作业效率分析」面包屑，不再显示全局那份）。新增 `frontend/src/mock/dredge-efficiency.js`（约 500 行，localStorage key `yh_dredge_efficiency_v1`）与 `frontend/src/views/DredgeEfficiencyView.vue`（约 1170 行）。后端 `mro/dredge-efficiency` 实测 96 条只有 shipName / statDate / shift / workHours / runningHours / standbyHours / volume / fuelQty / powerQty / fuelPrice / powerPrice / timeUtil / cost 等基础列，**没有** 作业区 / 工法 / 起止时刻 / 等待原因 / 有效挖方计量方法 / 量方凭证 / 油电计量来源 / 核验态 / 质量标识 / 可比基准 —— 这些按 `statNo` 哈希确定性补在前端数据层（4 船固定工法与工况：东方501 耙吸·浅点受限、澄迈501 耙吸·浅点受限、三亚501 绞吸·受限水域、临高501 抓斗·开阔水域；3 个工程映射作业区；`WDQZCB00180106` 断档、`00180110` 时段重叠、首条重复来源且单价置空）。①效率分析看板：页头「挖泥船舶作业效率分析」+ 右上「查看数据来源 / 生成报告」，副标题「统计时点 · 计算版本 v1.2-dredge-2026-11 · 数据时点 2026-11-26 日终 · 疏浚类船舶 4 艘 / 96 条班次记录」；筛选 工程 / 船舶（仅疏浚类）/ 作业区 / 工法 / 日期区间 / 粒度（班次·日·月）+ 分析 / 重置，默认取有数据的最近周期（2026-11-20 ~ 11-26），`draft` 与 `applied` 双份快照、未分析时提示「筛选条件已修改」；六张卡 有效挖方量 118,586 m³ / 施工 504.0 h / 有效运转 436.8 h / 停工等待 67.2 h / 小时生产率 271.5 m³/h / 船产率 4,235.2 m³/天（56 条参与），点开给分子、分母、数据时点、参与记录数与口径 note。②中段左 60% 产量·小时生产率切换柱/线图（点图形下钻到统计周期，页内出现「下钻：统计周期 2026-11-21（8 条）×」并把明细筛到 8 条），右 40% 运转/等待环图 + 数值图例；下方三标签「效率分析（有效运转率 86.7% / 等待占比 13.3% / 最高小时生产率船舶 + 示例数字条）/ 同类对比 / 能耗与成本」。③同类对比：按 工法 + 船型 + 工况 分组，4 条 bar（船名 + 统计周期 + 实际 vs 基准 + 样本数），右侧分组说明逐条给 船舶数 / 记录数 / 基准值 / 原因（耙吸·浅点受限 2 船 28 条「样本满足可比条件」，抓斗与绞吸各 1 船 14 条「同组仅 1 艘船，基准为单船自身值」）；点条形或列表行下钻到该船。④能耗与成本：燃油 27,223 L（油表累计读数 + 加油单）、电耗 12,611 kWh（岸电计量表）、单位挖方 0.2296 L/m³ 与 0.1063 kWh/m³（分母 118,586 m³）、确认后成本 ¥ 206,512.30（7.35 元/L · 0.78 元/kWh，已计价 55 条 / 缺单价 1 条），缺单价行提示「缺单价记录暂无可核验成本」并给口径说明。⑤明细「作业明细」列 船舶(+编码) / 作业日期(+班次) / 工程 / 工法 / 施工·运转·等待 / 有效挖方 / 燃油 / 电耗 / 来源(计量+凭证) / 质量标识 / 核验，行点开「原始记录详情」抽屉（540 px 全部字段）；「生成报告」弹窗带筛选、计算版本、参与记录 56、有效样本、待核验、质量异常、六卡摘要、缺数说明（缺单价 1 / 质量异常 5 / 待核验 15）、示例数字（16 h·12 h·4 h·4,800 m³ → 400 m³/h）与「导出明细 CSV」（带 BOM）。⑥「查看数据来源」进 920 px 施工数据核对抽屉：按 船舶 + 工程 分组（12 组 56 条，组头「N 个班次 · 起止日」），每条给起止时刻（跨零点标「（次日）」）、等待原因、有效挖方与计量方法、量方凭证、油电来源、质量标识与核验结果；默认只勾「正常 + 待核验」，授权人员可「勾选全部待核验」「确认纳入报告」（写核验人/时间/说明，有效样本随之 +N）或「标记存疑」，底部「返回分析」保留原筛选；无核验权限的角色只读提示。验证（可见 Chrome 9336 + CDP，`_tmp/cdp-dr7.cjs` / `cdp-dr8.cjs` / `cdp-dr9.cjs` / `cdp-dr10.cjs` / `cdp-dr11.cjs`）：面包屑三项、侧栏高亮「挖泥船作业效率分析」、6 张卡一行且无横向滚动（scrollWidth 1585 < 1600）、两图 canvas 825×256 与 436×256；点柱图出下钻 chip 且明细 56 → 8 行；点同类对比第 2 条出「下钻：船舶 琼港航东方501」；核对抽屉 12 组 56 条、统计 15/41/5，确认后 toast「已核验 10 条，纳入报告有效样本」、统计变 5/51/5，reload 后仍为 51（localStorage 持久化）；「返回分析」后 overlay 关闭、明细保持；控制台 0 错误；`vite build` 15.03 s 通过。已知边界（按当前口径交付）：核验结论只写前端 localStorage，不回写后端；月粒度按「船·月」聚合、船产率分母为有效作业天数；「暂无可核验成本」在筛选到全部缺单价记录时才整体出现。截图 `_shots/final_overview.png`、`final_report.png`、`final_compare.png`、`final_verify.png`、`dr10_card.png`、`dr10_energy.png`、`dr9_benchdrill.png`。

- 「技术状态评估」改名「船舶技术状态评估」并移到「挖泥船作业效率分析」之后，按说明重做页面（2026-11-30）：`frontend/src/config/menu.js` 的 `TITLE_OVERRIDE` 追加 `mro_tech_status_eval: '船舶技术状态评估'`（`modules.js` 是 `tools/gen.py` 产物未改，只在菜单层覆盖），`SUB_ORDER['船舶智能机务管理']` 把 `/mro_tech_status_eval` 提到 `/mro_dredge_efficiency` 之后；`frontend/src/router/index.js` 的 `CUSTOM_KEYS` 追加 `mro_tech_status_eval` 并手写路由 `path: 'mro_tech_status_eval'`（`name: 'mroTechStatusEval'`，`meta` 带 `ownCrumb: true` 与 `title: '船舶技术状态评估'`）。新增 `frontend/src/mock/tech-status-eval.js`（约 820 行，localStorage key `yh_tech_status_eval_v1`，`STORE_VER=4`）与 `frontend/src/views/TechStatusEvalView.vue`（约 1560 行）。后端 `mro/tech-status-eval` 无种子数据，只有 evalNo / shipName / evalDate / modelVersion / healthIndex / agingDegree / riskLevel / status 等基础列，**全部演示数据在前端**：5 艘船（`示例测量船` 默认，1# 主机异常 46、辅机 86/84/88、AIS 关注 68、船体三台证据不足，综合关注 74.6；东方501 已确认优良 91；三亚501 待复核且 2# 辅机评估期内更换；临高501 计算失败可重试；澄迈501 证据不足）、14 台设备 28 项指标，主机/辅机/导航设备/助航设施/船体结构五组，等级 优良/正常/关注/异常/严重 + 证据不足（显示空缺、不计 0 分），组等级取组内最差设备，综合分按 main .35 / aux .15 / nav .25 / aid .10 / hull .15 归一；指标序列由 `buildSeries` 确定性生成，评估快照只持久化元数据。①技术状态评估台：面包屑三项 + 页头「报告列表 / 发起评估」，筛选 船舶 / 评估期 / 设备专业 + 评估状态 / 数据截止 2026-11-24 23:59 / 规则版本 RL-TSE-2026 v2.3 / 覆盖 meta；三栏 240 / 自适应 / 310，左栏设备树按五组分组、节点给等级 chip 或「证据不足」并带设备档案入口，中部综合状态 + 各组等级分布条 + 图例，再给选中设备指标趋势（横轴时间、纵轴带单位、实测线 + 阈值虚线 + 故障/检修/保养/检查事件点，评估期内更换设备分旧/新归属段展示），右栏主要风险证据（点击定位设备）、维修建议、缺测项、评估依据入口。②设备证据与评估报告：证据表列 指标 / 指标值 / 工况 / 采集时间 / 数据来源 / 规则阈值（含规则号）/ 判定 / 说明 / 操作，操作列下拉「查看来源 / 查看历史评估 / 提交复核」，查看来源给采集记录 JSON；报告预览含范围、数据快照、设备等级（15 行，含 3 台船体缺测「— 不计分」）、老化依据、维修建议、缺测项与报告流转，待复核时「确认报告 / 退回补充」，退回必填依据，退回后出现「重新计算」。③质量状态：发起评估提交后显示计算中（进度 + 三步骤），2.6 秒后落 待复核 / 已确认 / 证据不足 / 计算失败；失败页保留船舶·评估期·规则版本并给「重试评估」，重试视为数据接入恢复并生成新版本；已确认版本单独留存历史，重新计算生成新版本并把旧版本置「已替代」；证据不足整体综合状态不硬凑分数，提示「不形成综合得分（证据不足）」并可查看缺测明细（缺少字段 / 期间 / 来源记录）。④设备档案与检查快照：设备节点打开抽屉，上部给设备编码 / 型号 / 所属船舶 / 投用时间 / 厂家 / 归属有效期，下部 最近工况 / 故障记录 / 检修记录 / 现场检查记录 四页签；更换设备按归属时段分别出结果；评估依据弹窗列 28 条阈值与适用工况、规则编号、版本；权限沿用 admin / 中心管理员可评估与复核。⑤实测修掉的问题：证据表列宽与固定操作列遮挡（重排列宽并把操作收进下拉）；缺测设备未进 `deviceGrades`（`buildDeviceEntries` 补 `missingDevices`，覆盖从 11/11 修正为 11/14·25/28）；退回后视图不刷新（`refreshEvals` 浅拷贝一层，绕开 mock 非响应式对象引用）；重算后趋势图空白（`renderChart` 增加容器同一性判断，旧 echarts 实例 dispose 后重建，容器 0 宽延时重试）；指标正常时阈值线落在纵轴外（纵轴 min/max 纳入阈值并留 18% 余量）；失败重试再次失败（`createEval` 新增 `forceOutcome`，`retryEval` 强制 pending）；保养记录补进事件点并落在评估期内。验证（可见 Chrome 9336 + CDP，`_tmp/cdp_shot.js` / `cdp_flow.js`（dialogs / return / failed / insufficient / create）/ `cdp_eval.js`）：侧栏「船舶技术状态评估」紧邻「挖泥船作业效率分析」且面包屑三项；默认示例测量船 V4 已确认、11/14·25/28、综合关注 74.6、三栏 240/310；设备档案抽屉、评估依据 28 条、报告列表 V5~V1、证据来源、历史评估、缺测明细弹窗均正常；三亚501 退回后出「已退回」与「重新计算」→ 新版本 V4 待复核；临高501 失败页重试 → V3 待复核 75.8；澄迈501 证据不足综合状态与 4 台缺测；发起评估前置校验列 3 台缺测并生成 V5 待复核（报告列表 5 行）；确认报告后状态「已确认」并单独留存；风险点击定位设备正常；控制台 0 错误；`vite build` 17.49 s 通过（`TechStatusEvalView` 约 69 kB，仅既有大 chunk 告警）。截图 `_shots/tse-01.png`、`tse-02.png`、`tse-03.png`、`tse-d1-drawer.png`、`tse-d2-rule.png`、`tse-d3-reportlist.png`、`tse-d4-source.png`、`tse-d5-history.png`、`tse-r3-returned.png`、`tse-r5-recomputed.png`、`tse-f1-failed.png`、`tse-f3-retried.png`、`tse-i1-insufficient.png`、`tse-i2-missing-detail.png`、`tse-c1-create.png`、`tse-c2-computing.png`、`tse-c3-pending.png`、`tse-c4-reportlist.png`、`tse-final.png`。

- 航标台账与地图联动改造（2026-12-01）：`frontend/src/views/BeaconView.vue` 主区改为左台账 / 右地图双栏（`.ledger-body` = `.ledger-list` + `.ledger-side` 340px），新增 `frontend/src/components/BeaconMiniMap.vue`（leaflet 小图，360px 高，设标点实心 + 回传点空心两套符号、图层开关「设标点 / 回传点」、缺坐标提示）与 `frontend/src/mock/beacon-ledger.js`（来源、同步时间、坐标系、最新回传点、归档关联计数；因 `biz_beacon` 无 source/sync_time/coord_system 列且 `db/*.sql` 是生成物，先从 `mock/terminals.js` 的绑定关系推导，接真实后端时增列替换该文件）。①列表 9 列（编码 / 名称 / 标体类型 / 所属航段 / 设标位置 / 维护单位 / 来源 / 状态 / 操作，删掉序号列），来源区分 `自管` 与 `南保接入`，操作列 查看 / 定位 / 编辑 / 更多（周边水深 · 停用 · 归档）单行不换行，南保行只留 查看 / 定位 / `只读`；缺坐标行「定位」置灰 + tooltip「缺少定位坐标，无法在地图上定位」。②点行或「定位」→ 地图置中高亮（选中点半径 6.5 → 10 + 白边）并同步下方摘要（编码 / 标名 / 类型 / 航段 / 来源 / 最后更新）；点地图标记反向选中并滚动列表。③详情弹窗头部补 来源 / 南保同步时间 + 只读提示条；新增/编辑改右侧 720px 抽屉，四组（标识与权属 / 管理与责任 / 位置信息 / 标体与灯光），位置信息新增坐标系下拉（CGCS2000 / WGS-84 / 当地独立坐标系，演示态存内存），底部固定 取消 / 保存。④校验：`beaconNo` 必填 + 唯一（`crud.page` 精确查，命中给「该编码已被「X」占用，请更换」）、经纬度按 108°~112° / 18°~21° 校验且同一条提示不再重复挂两个输入框。⑤归档确认框列出 关联终端 / 养护作业 / 预警记录 条数后走 `crud.remove`（逻辑删除）。⑥空态三态：加载失败（重试）/ 省筛选无命中（清空条件）/ 无档案。实测（无头 Chrome + CDP，`_shots/probe-*.js`）：chip 41 / 37 / 4 / 4；空表单保存 4 条必填错误（编码 / 名称 / 类型 / 管理单位）；编码填 QZHB0001 → 「该编码已被「海口湾1号标」占用，请更换」；经度 200 → 1 条「经度超出琼州海峡范围（108°~112°）」；QZHB0041 行「定位」disabled=true；八所1号标 QZHB0011 详情显示 来源 南保接入 / 同步 2026-11-28 09:20:00 + 只读提示条；归档 QZHB0001 → 「关联终端 1 台 · 养护作业 1 单 · 预警记录 2 条」；`vite build` 23.41 s 通过（`BeaconView` 46.90 kB，仅既有大 chunk 告警）。截图 `_shots/beacon-ledger-final3.png`、`beacon-drawer2.png`、`beacon-validate.png`、`beacon-dup.png`、`beacon-coord.png`、`beacon-archive.png`、`beacon-detail-nanbao.png`、`beacon-p3.png`。
- 台账地图联动页接入台账来源口径（2026-12-01）：`frontend/src/views/OneMapView.vue` 右侧航标面板改用 `mock/beacon-ledger.js` 的 `ledgerMetaOf()` —— ①列出中 `南保接入` 徽标（.bc-nanbao）；②摘要弹窗「数据来源」由 `hasTelemetry` 推导改为 自管档案 / 南保接入，南保档追加「同步时间」行与「本地只读，修改请在南方保障平台办理」提示；③地图气泡补「数据来源」一行；④接口失败时列表空态文案改为「地图数据加载失败，请稍后刷新重试」（原先一律「暂无带坐标的航标」）。同时修正 `beacon-ledger.js` 的坐标边界（原判定 106~115 / 17~22 与提示文案 108~112 / 18~21 不一致，已统一为 108~112 / 18~21）。实测：八所1号标 QZHB0011 摘要显示 数据来源 南保接入 / 同步时间 2026-11-28 09:20:00 / 只读提示；列表 1 条南保徽标；`vite build` 通过。截图 `_shots/onemap-list.png`、`onemap-detail.png`。

- 终端设备按原型说明查漏补缺（2026-12-01）：`frontend/src/views/TerminalListView.vue`（重写 326 行）、`frontend/src/views/TerminalDetailView.vue`、`frontend/src/components/TerminalStopDialog.vue`、`frontend/src/components/TerminalControlDrawer.vue`、`frontend/src/mock/terminals.js`。①「在线状态」列由原「通信状态」改名，口径沿用 `DICTS.commStatus` 五态（在线 / 数据超期 / 离线 / 未收到数据 / 未接入，按 2 倍、3 倍上报间隔判定），列内加 tooltip 显示状态说明与最后上报；②「故障摘要」为新增列：取该设备故障类日志条数 + 最近一条标题（`faultSummaryOf()`，无日志时回落到档案 `faultSummary`），显示「N 项」tag + 摘要文本，无故障显示「无故障」，悬停列出全部故障标题；chips 末项改为「有故障摘要」计数；③列表列序改为 序列号（`el-link` 进详情）/ 设备型号 / 固件版本 / 安装位置 / 关联航标（名称 + 编码，`el-link` → `/biz_beacon?kw=`）/ 最后上报 / 在线状态 / 故障摘要 / 投用状态 / 操作，南保设备序列号旁加 `南保接入 · 只读` tag 与 tooltip；④详情页「基本档案」关联航标改可点链接并补「故障摘要」行；绑定历史表内航标改链接；无绑定时顶部提示按权限给「去绑定」或「无绑定权限」说明，绑定历史空态升级为卡片 + 按权限绑定入口；⑤运行状态页新增「遥控能力」状态面板（`controlStateOf()` + `CONTROL_STATE_TEXT` 六态：可远程控制 / 无角色权限 / 设备无能力 / 未取得遥控授权 / 暂无遥测 / 无可用动作），无遥测态给「查看遥测状态」跳 `/terminal-status/:id`，未授权态给「去绑定配置核验授权」；「最近控制记录」由表格改为操作记录卡（目标设备 / 对应航标 / 发起时间 / 回执时间 / 核验说明，回执状态区分 已提交 / 待核实 / 成功 / 失败，`submitted`/`verifying` 行可「查看后续回执」）；⑥停用对话框新增「影响范围」5 行（关联航标 / 生效绑定关系 / 遥测归属 / 远程控制 / 历史数据），存在生效绑定时给阻断警告与「去处理绑定关系」，停用原因必选，底部注明写入操作日志；⑦控制抽屉补「目标设备 / 对应航标 / 当前状态（投用 + 在线）/ 接收通道 / 最后上报」与「影响说明」，下发成功提示回执状态可在详情查看；⑧修掉详情页「编辑 / 停用 / 控制操作 / 绑定航标」点击无反应的缺陷：模板里 `formDrawer` / `stopDialog` / `controlDialog` 三个 `ref` 在 `<script setup>` 内从未声明，赋值落空，已在 `TerminalDetailView.vue:283-285` 补声明。验证（`tools/shot.cjs` 顺序截图 + `_shots/probe-stop-flow.js`）：列表 17 条、chips 13 在用 / 2 待投用 / 2 停用 / 7 在线 / 2 数据超期 / 4 离线 / 3 未收到数据 / 10 有故障摘要；TM-0001 运行状态四指标卡 + 绿色「可远程控制」+ CT-0001 操作记录卡；TM-0009「暂无遥测上报」、TM-0004「设备无控制能力」、TM-0016「未取得遥控授权」（顶部控制按钮置灰）；TM-0001 停用框列出「关联航标 海口湾1号标 / 生效绑定关系 1 条（BD-0001）/ 遥测归属 / 远程控制 / 历史数据」且确认按钮因绑定禁用；TM-0008（未绑定）选原因前「确认停用」disabled=true，选中 4 个原因之一后 enabled，提交后头部投用状态变「停用」并提示「设备已停用，停用原因已写入操作日志」；`vite build` 28.34 s 通过（仅既有大 chunk 告警）。截图 `_shots/terminal-list.png`、`terminal-detail-run.png`、`terminal-detail-nodata.png`、`terminal-detail-nocap.png`、`terminal-detail-noauth.png`、`terminal-stop-dialog.png`、`terminal-stop-done.png`、`terminal-control-drawer.png`、`terminal-edit-drawer.png`。

- 绑定配置按原型说明查漏补缺（2026-12-01）：`frontend/src/views/TerminalBindingView.vue` 整文件重写（44481 字节，原文件留 `TerminalBindingView.vue.bak`），`frontend/src/views/BeaconView.vue` 详情增加「绑定配置」入口。①页签「当前关系 / 历史关系」；当前关系表列 关系号 / 航标（名称 + 编码 `el-link` → `/biz_beacon?kw=`，带 `openDetail` 反跳详情）/ 当前终端（序列号 `el-link` → `/terminal-devices/:id`，南保 `南保接入` 徽标，型号 · 安装点）/ 变更类型 / 生效 / 失效 / 核验状态（verifyStatus tag + tooltip verifyResult，副行 `通道 · 支持远程控制|不支持远程控制`，新增 `capLabel()` 把 `已批准 / 不适用` 译成中文，避免「已批准」被误读为整条关系核验结论）/ 操作（终端详情 · 换绑 · 解绑）；历史表补核验状态列（「到期自动失效」提示）与「查看详情」弹窗（变更原因 / 经办人 / 核验结果 / 接收通道 / 控制能力 / 审批号 / 生效失效时间 / 失效方式 autoExpired ? 到期自动失效 : 人工操作失效）。②关系配置向导 el-dialog 860px 三步（选择对象 / 核对信息 / 结果），支持 `mode=first|replace` 与 `replaceSide=beacon|terminal`：从航标详情进入固定航标、从终端详情进入固定终端，第 1 步左固定侧 `.fixed-box`、右侧候选列表支持名称与编码搜索，不合格对象保留为 disabled 并给原因（南保「仅接入数据，不可绑定」/ 停用「设备已停用，不在授权范围」/ 占用「已被「X」占用」/ 航标「已归档，不在授权范围」「已被终端 X 占用」）；第 2 步拟绑定终端与航标两列 + 换绑时「变更关系」块（当前终端 / 拟替换终端 / 当前航标 / 拟替换航标 / 原关系处理）+ 必填变更原因 + 「绑定前核验」三条分项（关系占用 / 数据通道 / 控制能力，不合并成「核验通过」）+ 失效时间 + 确认 checkbox；第 3 步成功页「唯一有效关系」徽标 + 关系快照 + 三张结果卡（关系变更结果 / 数据通道核验 / 控制能力核验）；③冲突与失败：`buildConflicts()` 提交前复核终端存在·南保·停用·`activeBindingOf` 他人占用 与 航标存在·归档·他人占用，命中则进失败页（红色 toast「复核发现冲突，关系未生效」+ 失败环节 + 冲突对象列表 + 实际生效关系 + 已保留记录 + 「刷新关系并重新选择」`retryAfterConflict()`），提交顺序先 `addBinding()` 后 `unbind()` 保证终端不一致时不丢关系；解绑弹窗 500px 突出影响航标 / 影响终端 / 遥测归属 / 历史关系 + 失效时间大字与原生效时间 + 必填原因。④修掉从航标详情进入不预选的问题：`BeaconView.vue:1261` 的 `goBindConfig()` 传 `beaconId: row.id`（biz_beacon 的数值 id，如 `1`）+ `beaconNo`，而 `mock/terminals.js:601-619` 的 `BEACONS` 用 `'JZ-001'` 与 `no: 'QZHB0001'`，`beaconById('1')` 恒空；`applyRoutePreset()` 增 `byNo = BEACONS.find(x => x.no === beaconNo)` 兜底，`onMounted` 条件放宽为 `beaconId || beaconNo || terminalId`。验证（`tools/shot.cjs` 顺序截图 + `_shots/probe-bind-*.js`）：当前关系 12 条 / 12 已绑定 / 4 未绑定终端 / 2 待核验 / 5 历史；历史详情 BD-0011「到期自动失效」、BD-0052「核验失败」；`?terminalId=TM-0001` 自动开「更换绑定航标」，`?beaconId=JZ-002` 自动开「更换绑定终端」，航标详情点「绑定配置」→ 向导「更换绑定终端」并固定「海口湾1号标 QZHB0001」；换绑提交后成功页 BD-0061「唯一有效关系」三卡齐全；冲突页 BD-9002 占用提示与实际生效关系 BD-0001 正确；`vite build` 19.43 s 通过（仅既有大 chunk 告警）。截图 `_shots/bind-active3.png`、`bind-history.png`、`bind-history-detail.png`、`bind-wizard-preset.png`、`bind-wizard-step1.png`、`bind-wizard-success.png`、`bind-unbind.png`、`bind-wizard-beacon.png`、`beacon-bind-entry3.png`、`bind-wizard-conflict.png`。
- 航道智能巡查移动端 H5 演示页（2026-12-02，5.2.1.9）：左侧新增一级菜单「航道智能巡查移动端」→ 单页「移动端 H5 巡查端」（`/patrol-mobile`）。①接入：`frontend/src/config/menu.js` 在 `PATROL_GROUP`（5.2.1.8 分组）splice 之后插入 `PATROL_MOBILE_GROUP`（`GROUP_ICONS` 补 `'航道智能巡查移动端': 'Cellphone'`，锚点 `航道养护巡查信息管理`，找不到时末尾追加）；`frontend/src/router/index.js` 在 `patrol/library` 之后、`...moduleRoutes` 之前加手写路由 `patrol-mobile`（`name: 'patrolMobile'`，`meta.ownCrumb: true`）；`frontend/src/main.js` 第 12 行 `import './styles/patrol-mobile.css'`；`REMOVED_GROUPS` 未动（新分组不在下线名单）。②页面 `frontend/src/views/PatrolMobileView.vue`（69617 字节，`<script setup>`，样式全在外部 css）：391×828 手机机身框（375×812 屏 + 状态栏 + 底部 4 Tab），顶部常驻离线状态条「离线 · 待传 N 项」，右侧 `.pm-side` 面板给「模块说明 / 11 屏索引（点选跳转）/ 全局规范 / 数据流转 / 演示说明」。11 屏按规格逐条实现：任务收件箱（分配给我 + 待签收/进行中/待反馈/已完成页签 + 变更卡 v2 确认）、现场巡查打卡与轨迹（计划虚线/实际实线/检查点①②③带时间与精度/偏航 42m/低精度断口/到点提示重复到点/结束核对漏检原因必填）、现场事件上报（定位精度 8m、保留原定位 + 修正原因、问题类别随对象联动）、事件分类与流转结果（判定依据 rule v3、待人工核定 2 项冲突须全选才能派单、已匹配待接收工单号）、任务详情与执行反馈（检查项逐条 ✔/✘ + 原因、执行反馈 FB-0021 待回执）、附近设施多维检索（500m 检索圈与图例、按距离排序、类型 chip + 范围 200/500/1000m、离线资料包日期与未缓存提示）、巡查路径规划（任务路线/已存路线/规划路线、必经点调序删除、覆盖 5/5、12.4km、受限段 K9~K9.5、生成候选/另存路线/应用至任务）、作业窗口推荐（风力/浪况/能见度/潮汐 8 列时间带、超限红格、13:00 后缺测明确不得判为适宜、窗口卡 10:00-11:30 适宜与 14:00-15:00 受限）、消息通知中心（全部/未读 4、五类筛选、离线补收说明、同日合并、批量已读）、同步中心与离线资料包（所需 86MB/可用 42MB、逐项版本与下载进度、待传/需处理/已同步分组与单项重试、冲突卡、同步日志）、语音录入与语音搜索（未授权说明与申请、录音中时长与音量条、校对面板可编辑、离线待转写）。③数据层新增 `frontend/src/mock/patrol-mobile.js`（337 行；M_TASKS 6 条、M_EVENTS 3 条、M_MESSAGES 4 条未读、M_SYNC 待传 6 项/需处理 2 项，文件头写需求来源 5.2.1.9 与为何先用本地数据），样式新增 `frontend/src/styles/patrol-mobile.css`（18882 字节，`pm-` 前缀）。④地图不引 leaflet，用内联 SVG 示意航道（计划路线虚线 6 5、实际轨迹/候选实线 #006fff、检查点绿/白圆带序号、偏航红色标记、低精度橙色断口、受限段文字标记）。⑤页内导航：`TAB_ROOTS` 映射四 Tab 根屏，`go/back` 维护返回栈；支持 `?screen=xxx` 直达某一屏便于评审截图。验证：`vite build` 27.15 s exit 0（`PatrolMobileView-lvmvMUuU.js` 72.80 kB，仅既有大 chunk 告警）；dev 侧 `curl /src/config/menu.js | grep -c patrol-mobile` = 1、`curl /src/router/index.js | grep -c patrolMobile` = 1；11 屏逐一无头截图 `_shots/pm-*.png`；CDP 探针实测点「签收任务」toast「已签收 RW-20261202-003，状态「待签收 → 进行中」；离线时签收结果先入本地队列」、点侧栏索引第 6 项跳到「作业窗口推荐」；点底部 Tab 第 3 项与直接访问 `?screen=message` 的截图字节一致（283754）。

- 业务报表与统计分析管理 12 页（2026-12-02，需求 5.2.1.10）：frontend/src/config/menu.js 末尾新增一级分组「业务报表与统计分析管理」（TrendCharts 图标，12 个子项，位于「航道养护巡查信息管理」之后）；frontend/src/router/index.js 从 REMOVED_GROUP_REDIRECTS 移除总组名 report，并在 moduleRoutes 之前手写 12 条路由（path: 'report/<slug>'，name: reportXxx，meta.ownCrumb=true）；新增共享组件 frontend/src/components/report/ 下 RptShell.vue（面包屑三段 + 标题/操作 + 筛选区 + 版次条）、KpiCard.vue、EChart.vue、DrillDrawer.vue（右侧 ≥720px 钻取抽屉）、CaliberModal.vue（口径弹窗）与 frontend/src/styles/report-suite.css（main.js 引入）；数据层 frontend/src/mock/report-suite.js（报表元信息、版次快照、口径定义、留痕与导出）、report-plan-data.js（生产计划 / 编制建议 / 执行统计 / 考评）、report-beacon-data.js（航标运行 / 静态 / 异动 / 器材 / 终端 / 水文气象）、report-perf-data.js（船舶绩效、异常解读、考评算式）；页面 frontend/src/views/report/ 下 12 个：ProductionPlanReport、PlanAdviceReport、PlanExecutionReport、BeaconStatusReport、BeaconStaticReport、BeaconChangeReport、EquipmentUsageReport、TerminalOnlineReport、HydroMetReport、VesselPerformanceReport、AnomalyReport、PlanEvaluationReport。口径要点：生产计划四表（汇总 / 明细 / 工程量 / 资源）同源可复算，汇总按「责任单位 × 航段 × 作业专业」查明细；编制建议四种采纳态与「暂不采用须写理由」；执行统计把 计划量 / 分解量 / 未分解量 分区展示、多量纲不合计；航标三页分别按状态 / 档案快照 / 异动单口径；器材按「期初 + 入库 + 退库 + 调入 + 调整 − 领用出库 − 调出 = 期末」逐笔对账（C-38 锚链 期末 38 vs 算式 39，刻意留 1 条「不平 1」）；终端页在线率 / 离线率 / 故障率 / 通信合格率 / 数据完好率 五卡 + 终端×时段热力图；水文气象按站点叠加、缺测与 0 分列（有效 718/720 等）；船舶绩效按航次与作业量折算；异常解读三类规则命中后进入「待核实 → 已确认解读 / 已标记数据问题 → 复核完成」流转；考评方案四项指标各 25% 权重合计 100%、缺项对象进待核算区不排名。实测：vite build exit 0（659 modules，25.53 s，仅既有大 chunk 告警）；无头截图落到 _shots/rpt-*.png；/#/report/production-plan 侧栏新分组展开、版次条 V3、四个页签正常；/#/report/equipment-usage 校验列 7 行「平」+ 1 行「不平 1」；/#/report/terminal-online 五张 KPI 与热力图正常；/#/report/hydro-met 站点树 + 序列曲线 + 统计表正常；/#/report/anomaly 6 条异常清单与三类标记正常；/#/report/plan-evaluation 方案摘要四项 25% 合计 100%、排名条形与考评结果表正常。截图 _shots/rpt-production-plan.png、rpt-equipment-usage.png、rpt-terminal-online.png、rpt-hydro-met.png、rpt-anomaly.png、rpt-plan-evaluation.png。

- 左侧菜单固定与字号调整（2026-12-02）：frontend/src/layout/AppLayout.vue——①滚动容器从整个文档改为 .app-main（新增 overflow-y:auto / overflow-x:hidden），.app-body 加 overflow:hidden，菜单栏不再随页面内容滚走，改为自身 overflow-y 滚动；②菜单栏宽度 216px → 240px，一级分组标题 14px → 13px、行高 18px，二级菜单 13.5px → 13px，三级 13px → 12.5px，.menu-label 由 white-space:normal + word-break 改为 nowrap + ellipsis，「业务报表与统计分析管理」不再折行；③面包屑 .crumb 加 position:sticky; top:0; z-index:5。实测（工具 shot.cjs --probe，1600×1000，/#/report/hydro-met）：主区滚动 600px 前后 .app-aside 的 top 均为 68（不再移动），window.scrollY=0、.app-main 自身 scrollTop 生效，「业务报表与统计分析管理」labelWrap=false、高度 18px 单行；侧栏宽 240px。截图 _shots/menu-fix.png。

- 外网穿透访问（2026-12-02）：花生壳映射 https://133152qr82ad5.vicp.fun → 127.0.0.1:5173、133152qr82ad5.vicp.fun:37453 → 127.0.0.1:8088。外网首页原返回 403「Blocked request. This host is not allowed.」——本机装的是 Vite 5.4.21，5.4.12 起默认校验 Host；在 frontend/vite.config.js 的 server 里加 allowedHosts: ['133152qr82ad5.vicp.fun', '.vicp.fun'] 后重启 5173 即通。实测：外网 / 200（改前 403）；外网 POST /api/auth/login 经 Vite 代理返回 code=200 + token；无头浏览器从 https 域名登录后 /#/onemap 正常渲染（_shots/ext-onemap.png 登录页、ext-onemap2.png 登录后地图页）；本地 5173/8088 仍 200，不受影响。注意：外网页面的 HMR WebSocket 仍会连 wss://<域名>:5173（该端口未暴露）而报连接失败，只影响热更新与 console，不影响页面功能。

- 养护尺度动态发布三页（2026-12-03，需求 5.2.2.2）：新增 `frontend/src/mock/scale-publish.js`（56KB，三页共用演示数据层：11 条资源目录 / 10 个尺度版本 / 7 条更新策略 / 4 条尺度异常 / 5 个发布批次 / 3 个共享目录与 4 个报送批次 / 10 行字段映射，配套 `validateScale`、`compareRows`、`channelIssues`、`boardLines`、`deliverySummary`、`releaseReport`、`offlineTracking`、`shareStatusCards` 等规则函数；文件头写明需求来源与「为什么先用本地数据」），三个页面 `frontend/src/views/ScalePublishManageView.vue`（1477 行，养护尺度数据发布管理）、`ScalePublishReleaseView.vue`（945 行，养护尺度数据发布）、`ScalePublishDigitalBaseView.vue`（978 行，与数字底座对接）；`frontend/src/config/menu.js` 在「航道养护尺度预警管理」之后新增一级分组「养护尺度动态发布」（Promotion 图标）与三个子项，`frontend/src/router/index.js` 在 `/scale/threshold` 之后加 `publish/manage`、`publish/release`、`publish/digital-base` 三条懒加载路由（`meta.ownCrumb: true`）。①页面1：资源目录树（类型 → 航段，带条数）+ 机构 / 有效期 / 状态 / 关键词筛选 + 九列资源表（编码 / 航段与名称 / 类型 / 有效期 / 来源 / 版本 / 审核状态 / 空间范围 / 操作）+ 右侧 leaflet 空间范围图；更新策略表与启停确认、自动成果待确认队列；版本审核左右分栏（候选版本列表 + `compareRows` 差异高亮、源版本已更新提示、退回补正 ≥6 字、确认版本生成新版本号并把原现行置「已替代」、留痕时间线）；尺度异常四张统计卡 + 异常表 + 详情抽屉（规则网格、EChart 观测曲线带下限 markLine、通知重发、核查结论登记，缺测 / 基准不一致时禁用「确认超限」，可跳 `/publish/release?action=emergency`）。②页面2：批次表按「批次 N 批 ｜ 投递 M 条」分开计数、展开逐渠道投递状态；三步向导（选取已确认版本 → 六渠道勾选与逐渠道预览，含海易办字段映射、网站公告文本、公告牌 24 字 / 行分屏与溢出提示、小程序 300 字、社交 240 字 → 确认发布），应急发布必填关联异常；详情抽屉支持核验结果、失败渠道重试（沿用原批次、attempts+1）、人工渠道登记投放凭证、到期与渠道下线跟踪、更正批次（写 replacedBy）、CSV 报告导出。③页面3：三张状态卡（待发送 / 待核验 / 需补报，按批次数）+ 批次台账（整批回执不拆成逐条，部级未返回标「待回执」、接口无粒度标「未提供」）；报送向导左侧共享目录与资源多选 + 公开范围校验，右侧 10 行字段映射表（错误行可点击定位、基准缺失可补正后重跑预校验、公开范围冲突可移出），底部固定 预校验 → 生成数据包 → 提交 状态机（范围或映射变化则原包失效）；详情抽屉三节点链路（本系统已发出 → 省级底座接收 → 部级平台回执，各带时间 / 返回编号 / 依据）+ 明细表（替代关系、省级 / 部级结果）+ 回执归集时间线 + 核验结果登记 / 人工对账凭证（标「人工登记，不替代电子回执」）/ 重试（整批或逐条，未核验不可重试）/ 四类对账清单导出。验证（无头 Chrome，`tools/shot.cjs`，1680×1500）：`vite build` exit 0（仅既有 >500kB chunk 告警，三个页面 chunk 均生成）；`curl /src/config/menu.js`、`/src/router/index.js` 确认新分组与三条路由在服务端模块中生效；页面1 表格九列无横向溢出（tableW=scrollW=860）；版本审核默认选中第一个候选版本且差异显示 -0.2m（浮点已收敛两位）；页面2 三步向导可打开并带出首个可用版本（此前 `wiz.scale` 为空导致整窗渲染失败的缺陷已修）；渠道卡片三行不重叠（`el-checkbox-group` 会把 line-height 置 0，已在 `.channel-card` 补 `line-height: 1.6`）；页面3 弹窗宽 1200px、映射表一行一字段无换行截断，全选资源预校验得出 总条数 10 / 通过 9 / 问题 1 / DP-2.1 并给出基准补正入口。未验证：向导第 3 步确认发布后的批次落表、页面3 生成数据包与提交写库、页面1 退回补正 / 确认版本弹窗的实际提交（本轮只到可见状态）。截图 `_shots/publish-manage.png`、`_shots/publish-manage-review.png`、`_shots/publish-manage-anomaly.png`、`_shots/publish-manage-entry.png`、`_shots/publish-manage-scale-entry.png`、`_shots/publish-release.png`、`_shots/publish-release-wizard.png`、`_shots/publish-release-step2.png`、`_shots/publish-release-detail.png`、`_shots/publish-digital-base.png`、`_shots/publish-digital-wizard.png`、`_shots/publish-digital-validate.png`。

- 综合信息可视化展示 4 页（2026-12-03，需求 5.2.2.1）：`frontend/src/config/menu.js` 末尾新增一级分组「航道养护尺度动态发布」（锚点「业务报表与统计分析管理」，找不到时末尾追加）→ 子分组「综合信息可视化展示」→ 4 个平铺子项；`frontend/src/router/index.js` 在 `...moduleRoutes` 之前手写 4 条路由 `visual/map|dynamic|maintenance|spatial`（name `visualMap/visualDynamic/visualMaintenance/visualSpatial`，`meta` 给 `title` + `group: 航道养护尺度动态发布` + `parent: 综合信息可视化展示`，不用 `ownCrumb`），面包屑固定三段式。`frontend/src/main.js` 第 13 行引入 `./styles/visual.css`。

新增 `frontend/src/styles/visual.css`（`vs-` 前缀）、`frontend/src/components/visual/` 下 MapViewport.vue（leaflet 视口，`mode` = select/pan/measure-line/measure-area/rect/polygon，图层自下而上 poly→line→feature→tileFail，轴比例 `156543.03392*cos(lat)/2^zoom` 换算 `denom = mpp*3779.527559`，`expose` zoomIn/zoomOut/fitBounds/focusPoint/setView/clearDraw/undoPoint/getZoom/getPoints）、MapToolBar.vue（竖排、动作型发 `action`、其余 `update:modelValue`）、LayerTree.vue（三组折叠，`notStackable` 显示「暂不可叠加」、`outOfScale` 显 `1:2,000~1:25,000`、`fixed` 显「固定」）、OverviewMap.vue（160×110 鹰眼 + 视口框 + `move` 事件）；`frontend/src/mock/` 下 visual-common.js（图层组 / 状态 / 单位 / 来源 / 角色 / 7 条航段含 4 条授权 / 日期格式化，口径与页面共用）、visual-map.js、visual-dynamic.js（28 个对象：正常 18 / 过期 6 / 待核实 2 / 暂无观测 1 / 连接异常 1）、visual-maintenance.js（928 行）、visual-spatial.js（976 行）；页面 `frontend/src/views/VisualMapView.vue`、`VisualDynamicView.vue`、`VisualMaintenanceView.vue`（1959 行）、`VisualSpatialView.vue`（1516 行）。

① 综合信息地图展示 `/visual/map`：左上 232px 可收起图层树（底图 / 航道要素 / 业务图层三组，水下地形标「暂不可叠加」+ 缺项、浅点行尾给可见尺度）、右上竖排工具条（放大 / 缩小 / 全域 / 测距 / 测面 / 框选，互斥、默认点选）、右下鹰眼双向同步、左下常显比例尺 + `CGCS2000` + `图源 ECDIS-2026-12`；马村幅模拟单图幅失败（原位「图幅加载失败」+「重试加载」，只影响该图幅）；点选属性卡给 名称 / 类型 / 编码 / 所属航段 / 更新时间，同位置多对象先列候选（HB-018 一号灯浮 + ST-006 秀英站 + SG-008 秀英港主航道，把两对象坐标移到 110.3265, 20.0135 令其落在主航道中心线上以复现样例）；测距提示「点击加点，双击完成」+ 完成 / 撤销上一点 / 清除，3 点实测线长 10225.0 m、分段 5166.1 / 5058.9 m；测面 4 点实测 49 918 615 m²、周长 28 461.4 m，单位 m/km 与 m²/km² 只改显示；结果卡字段 几何类型 / 顶点数 / 结果 / 显示单位 / 测算方法（高斯-克吕格 0.5° 带, CGCS2000）/ 坐标参考 / 附加结果，图形临时不回写；框选（矩形拉框）出 12 个对象 + 范围（北 20.1091 / 南 20.0124 / 东 110.3350 / 西 110.2320），列 序号 / 编码 / 名称 / 类型 / 航段 / 来源 / 操作，点行居中高亮、「属性」开 360px 侧栏且关闭后保留视口与结果栏；导出弹窗给 页面主题 / 范围 / 数据时间 / 坐标基准 / 图源版本 / 单位 / 来源版本 / 生成时间 与「复制口径」；角色切「只读查看」后测距 / 测面禁用并出现 `.mv-lock`（框选属查询，保留可用）。

② 航道动态信息综合展示 `/visual/dynamic`：四卡 有效航标 128（过期 3）/ 水文站 12（过期 1）/ 气象站 9（过期 0）/ 工作船 16 艘（过期 2），卡内同时给全量口径与「本页加载」口径；标题右侧自动刷新开关（30 s）+ 最近刷新时刻 + 手动刷新；左 2/3 地图（实心=当前、空心=过期并叠「数据过期」文字、连接异常独立符号、选中加环）右 1/3 对象列表（编码 / 名称 / 主题 / 当前值 / 状态 / 测时，排序保留）；趋势横轴北京时间、一次一个要素一个单位，气象不同量纲分图，船舶只画最近位置序列且中断不连线；迟到样本已按口径实现——ST-002 新海港流速站首屏取 10:05 采集的 2.38（有效版本 v5），10:08:32 收到的 10:00 补报 2.35（v4）只进历史并注明「重复接收 2 次已去重」，当前记录按采集时刻 + 有效版本选而非按接收先后；「历史分析」跳 `/visual/spatial?object=&seg=&mode=space`。修掉一处布局缺陷：`.dyn-vp` 原只有 `width:100%`，而 MapViewport 根节点 `position:absolute;inset:0` 需要定位父级，地图溢出盖住页头，改为 `position:relative; width:100%; height:420px`。

③ 航道养护信息综合展示 `/visual/maintenance`：条件 = 区域（航段或地图多边形）+ 统计期间 + 截止时点，只有点「查询」才同时刷新六个主题，条件变更时保留旧结果并提示；标题下常显 区域名称 / 范围摘要（K3+200~K6+500 · 一级 · 已授权）/ 期间 / 快照时刻；六主题 Tab 固定顺序 尺度 9｜生产计划 8｜生产执行 4｜物资器材 4｜工作船舶 3｜测绘 4；上图下表、左 30% 选区小地图（「查看范围」展开）；生产执行并列柱 计划量 vs 验收量，实测「单位：km」完成率 60%（有效计划 10 km / 已验收 6 km / 待验收 2 km 不计入）、「单位：m³」81.7%、「单位：座」80%，多量纲分组不累加；物资图例区分领出 / 退回、净领用 = 领出 − 退回；跨区待分摊 2 笔单独提示「未计入当前区域，也不重复计入多区」并给入口；图元点击在明细表头加可移除筛选标签，来源号开只读原单抽屉。

④ 航道地理空间信息展示 `/visual/spatial`：顶部「时空查询｜历年对比」切换保留主题与选区、时间条件各自保存；左 280px 条件面板（主题 / 航段或自绘范围 / 选区方式 航段边界·矩形·多边形 / 起止时间 / 属性筛选），绘制后显示面积与范围名称；默认查询命中 13 个对象 / 349 条记录，明细列 对象编号 / 名称 / 主题 / 观测时刻或轨迹时段 / 位置 / 值 / 来源；历年对比给 基期 A 2025-12 测次、对比期 B 2026-12 测次、差值统一 B−A 且列头标方向、不可比 0 / 新增 1 / 撤除 0（单列不当 0）、共同覆盖 49%，匹配规则按稳定对象编号；「对比报告」弹窗含 报告号 RPT-20261203-1001、主题与指标、选区图、两期测次、坐标基准、匹配方法、引用版本、共同覆盖、六项可比性检查、差异表、未匹配单列（HB-005 新增 / HB-004 覆盖外）与限制说明。

验证：`vite build` exit 0（29.26 s，659 modules 级，仅既有 >500 kB chunk 告警）；5174 端口 dev 服务 `curl /src/config/menu.js` 含 `VISUAL_GROUP` ×3、`/src/router/index.js` 含 `visual/map` ×1；无头 Chrome 逐页逐交互截图（4 页整页 + 候选 / 测距 / 测面 / 框选 / 导出 / 只读角色 / 生产执行完成率 / 历年对比 / 对比报告，共 16 张）。已知边界：4 页数据全部走 `frontend/src/mock/visual-*.js` 演示数据，未接后端 `/visual/*` 接口（`docs/README.md` 所述接口形态尚为设计稿）；本轮在 5174 端口验证，5173 仍被另一 worktree 的开发服务占用；「历史分析」跳转与页面 2 自动刷新节流未单独做探针断言。截图 `_shots/vm-map-1.png`、`vm-map-pick.png`、`vm-map-cand.png`、`vm-map-measure.png`、`vm-map-area.png`、`vm-map-box.png`、`vm-map-export.png`、`vm-map-role.png`、`vm-dyn-2.png`、`vm-maint-1.png`、`vm-maint-exec.png`、`vm-maint-exec2.png`、`vm-spatial-1.png`、`vm-spatial-cmp.png`、`vm-spatial-report.png`。

## 截图（_shots/）

| 文件 | 内容 |
| --- | --- |
| `onemap_bleed.png` | 数据展示 · 琼州海峡航标一张图（满屏暗色底图 + 海南/广东边界 + 航标状态四色点位与图例） |
| `onemap_clean.png` | 数据展示（现版）：省界去掉青色描边与驻光高亮，只保留极淡中性填充 + 航标四色点位与图例 |
| `onemap_popup.png` | 航标点位信息气泡（名称 / 编号 / 灯质灯色 / 状态 / 关联终端在线情况） |
| `onemap_fence.png` | 数据展示 · 区域管控页签（8 个围栏清单、启用/停用/定位/删除、画围栏与看全部区域按钮、图层开关） |
| `onemap_zoom.png` | 定位到秀英港施工水域（围栏描边+名称气泡、安全作业区绿色面、海口湾船位与告警点） |
| `onemap_vessel.png` | 动态监控页签（船舶 42 · 在航 21 · 作业中 4，四色船位与气泡信息） |
| `term_list.png` | 航标管理 · 终端设备台账（8 个统计 chip、筛选行、绑定关系两行显示、来源「自建 / 南保接入 · 只读」） |
| `term_detail.png` | 终端设备详情 · 基本档案（12 行 kv，绑定关系带关系号） |
| `term_status.png` | 终端状态详情（5 指标卡 + 2×2 分面趋势图、电压阈值虚线与异常时段） |
| `term_bindings.png` | 绑定配置 · 当前有效关系（核验结果按接收通道 / 控制能力分项） |
| `term_wizard.png` | 绑定向导第 2 步 · 核对信息（分项核验 + 绑定原因 + 核对勾选） |
| `term_rebind.png` | 换绑向导第 2 步（原航标 → 新航标、换绑原因必填） |
| `term_monitor.png` | 运行监测 · 终端状态总览（六个 chip + 四指标判定标签） |
| `unbind_expiry.png` | 解绑确认弹窗（琥珀色信息卡突出「关系失效时间」+ 确认后立即失效徽标；长期有效的关系） |
| `unbind_expiry_planned.png` | 解绑确认弹窗（原为预定失效 2027-03-31 的关系，追加「解绑后提前至当前时刻」提示） |
| `monitor_list.png` | 运行监测（改造后）：6 个可点 chip + 四条件检索 + 11 列台账（17 台终端） |
| `monitor_anomaly_opts.png` | 运行监测 · 异常类型下拉（四个选项右侧带命中台数徽标，0 台灰底） |
| `depth_locate.png` | 周边水深 · 点证据行定位（zoom 15 + 定位于测次/版本） |
| `depth_single.png` | 周边水深 · 对照视图切「仅对比期」，摘要与证据单期化 |
| `depth_incomparable.png` | 周边水深 · 两期不可比：原因横幅 + 建议入口停用 |
| `depth_offline.png` | 周边水深 · 底图瓦片不可用时的兜底（要素与属性照常） |
| `relocation_page.png` | 移标建议 · 顶部摘要条（原航标/状态/来源测次/评估结论）+ 流程条 |
| `relocation_side.png` | 移标建议 · 并排模式（两张图各自以现行/候选为中心） |
| `relocation_adopted.png` | 移标建议 · 采纳后生成转移位申请单 |
| `transfer_page.png` | 转移位申请 · 沿用建议编号与证据，待业务确认 |
| `transfer_confirmed.png` | 转移位申请 · 业务确认通过后档案标位已更新 |
| `depth_around.png` | 周边水深 · 顶部控件 + 双卡 + 地图 + 右栏（分析范围＝周边 500 m） |
| `depth_reach.png` | 周边水深 · 分析范围切换为航道里程段（航道要素变长条） |
| `depth_evidence.png` | 周边水深 · 图层只留测深覆盖 + 冲淤时图例与证据列表 |
| `warn_bar.png` | 预警处置 · 查询栏单行对齐（按钮与筛选框同基线，无横向滚动） |
| `warn_locate.png` | 预警处置 · 点列表「定位」后右侧地图放大到该点位 |
| `warn_dispatch.png` | 预警处置 · 派单弹窗展示预生成的关联作业号 |
| `warn_chart_pick.png` | 预警处置 · 点柱状图段落后回到台账并带类型筛选 |
| `warn_stats.png` | 预警处置 · 统计分析三图（带「点击可查看对应台账」提示） |
| `warn_stats_empty.png` | 预警处置 · 台账 0 条时三图显示样本不足与影响范围 |
| `monitor_filter_combo.png` | 运行监测 · 组合筛选（当前状态「离线」+ 异常类型「供电电压异常」命中 1 行） |
| `replacements_filter.png` | 航标更换 · 两行查询区（航标 / 工单号 / 原因 / 责任单位 + 申请日期 / 审批或验收状态）与 5 条更换单 |
| `replacements_filter_audit.png` | 航标更换 · 审批或验收状态＝已退回，命中 1 条且进度条为红色异常 |
| `replacements_filter_date.png` | 航标更换 · 申请日期 2026-11-26 ~ 2026-11-28 命中 1 条 |
| `maintenance_layout.png` | 养护作业 · 查询栏四列栅格两行对齐，查询/重置贴最右，新建工单与刷新移到「工单列表」标题旁 |
| `maintenance_filter_status.png` | 养护作业 · 状态＝待验收 命中 2 条（重置回 10 条） |
| `replacements_list_action.png` | 航标更换 · 操作列「查看」改为「变更详情」 |
| `replacement_detail_unbuilt.png` | 更换单详情 · RP-2026-001 待审批，新标未建档（待建档 tag + 四阶段兜底值） |
| `replacement_detail_returned.png` | 更换单详情 · RP-2026-005 已退回，审批节点红色 returned |
| `replacement_detail_archived.png` | 更换单详情 · RP-2026-004 已归档、正式编码新设（首行 10 项 + 附件齐全） |
| `replacement_flow_fill.png` | 执行填报 · 缺项提示「还缺：作业结果」+ 已填项预填 |
| `replacement_flow_accept.png` | 验收核对 · 缺「新标终端绑定」时提示并禁用验收通过 |
| `replacement_flow_versions.png` | 退回与版本 · RP-2026-005 重新提交后 v2 + 变更表（计划时间 11-27 → 12-05） |
| `replacement_flow_archived.png` | 更换单详情 · RP-2026-002 填报→提交验收→验收通过后已归档（版本 v1/v2/v3 + 时间线） |
| `replacement_sync_pending.png` | 更换单详情 · RP-2026-004 顶部「待同步」提示（受影响对象/失败原因/上次尝试/累计 3 次 + 复核并补办） |
| `replacement_sync_repair_dialog.png` | 更换单详情 · 复核并补办弹窗（复核意见必填） |
| `replacement_archive_compare.png` | 更换单详情 · 归档对比（更换前后 + 关系生效时间）与回查链接 |
| `replacement_lookup.png` | 航标更换列表 · 按原标回查（`?beacon=QZHB0014` 命中 1 条 + 回查提示条） |
| `status_table.png` | 终端状态详情：最下方「判定规则与异常时段」表（开始 / 恢复时间、异常时段胶囊、对应预警链接） |
| `status_zoom_voltage.png` | 点异常时段后曲线聚焦该区间，标题行出现「已聚焦 … · 恢复全时段」胶囊 |
| `status_table_stale.png` | 数据过期终端的卡片：全部标「已过期」并给出最近一次有效值与时间 |
| `status_facets.png` | 终端状态详情（改造后）：标题行「指标趋势」右侧并排「指标切换」与「近 24 小时 / 近 7 天 / 近 30 天」，下面 2×2 分面图 |
| `status_tip_gap.png` | 曲线 tooltip · 缺测段（采集时间 / 实测值 — / 缺测标签 / 该时段未上报，曲线留空不插值 / 生效阈值） |
| `status_tip_backfill.png` | 曲线 tooltip · 补传点（实测值 + 「补传」标签 + 空心点说明） |
| `status_gap_zoom.png` | 缺测段放大：断档处曲线留空，断档恢复后的两个补传点以空心圆单独标记 |
| `status_single.png` | 指标切换为「供电电压」：单指标铺满整行，上方仍是同一行标题与两个控件 |
| `beacon_subnav.png` | 航标信息顶部「航标信息 / 终端设备 / 绑定配置」二级页签与角色切换器 |
| `onemap_alarm.png` | 告警中心页签（种子态未处置 5 条、已处置/已忽略留痕，偏离航线/越界驶出/非法进入标签、偏离距离、一键处置） |
| `onemap_draw.png` | 手绘围栏后的保存弹窗（名称/类型/规则/作用水域/告警等级/有效期/范围统计） |
| `onemap_replay.png` | 轨迹回放页签（琼港航海口005 48 个轨迹点、播放控制与当前点信息） |
| `amap_dark2.png` | 数据展示（2026-11-28 换回高德后）：航标一张图 · 高德街道图叠反色滤镜的「暗色」底图 + 中文地名 + 41 座航标列表 |
| `amap_vessel_dark.png` | 船舶一张图 · 同一套高德暗色底图（船形图标 / 围栏 / 告警 / 轨迹回放正常） |
| `amap_sat.png` | 底图切「卫星影像」：高德 `webst0{s}` 影像 + 路网注记层（8 级部分海域有高德侧占位色块，10 级起正常） |
| `onemap_vessel_icon.png` | 数据展示（2026-11-27 现版）：Esri Dark Gray 暗色底图 + 满屏地图、卡通船形图标按航向旋转、船位在可航水域 |
| `qz_spec_list.png` | 专项养护项目列表（2026 年 3 条琼州海峡项目） |
| `qz_spec_detail.png` | 工程详情 · 项目信息（海口湾航道护岸改造） |
| `qz_screen.png` | 养护大屏（琼州海峡口径；该页面 2026-11-27 已下线） |
| `qz_channel_list.png` | 航道信息列表（71 条琼州海峡航道） |
| `login.png` | 登录页 |
| `onemap`（见 _shots 目录内一张图截图） | 航道养护一张图 |
| `onemap_beacon_split.png` | 航标一张图（`/#/onemap`，2026-11-27 拆图后：111 座航标四状态点位 + 状态计数图例，底图/缩放与船舶图一致） |
| `onemap_bc_list_new.png` | 航标一张图 · 航标列表（2026-11-28 简化后：41 座，行内仅 名称+编码，行尾「摘要」「定位」） |
| `onemap_bc_dialog.png` | 航标一张图 · 点击「摘要」弹出的航标摘要信息弹窗 |
| `onemap_bc_nocoord.png` | 航标一张图 · 缺定位坐标的航标（列表可见、定位禁用、摘要可查） |
| `onemap_vessel_split.png` | 船舶一张图（`/#/vessel-map`：船舶状态图例 + 图层开关 + 管控区域图例，右侧四页签监管面板，无航标点位） |
| `onemap_vessel_live_split.png` | 船舶一张图 · 动态监控页签（42 艘船：在航 21 / 作业中 4 / 锚泊 7 / 待命 7 / 离线 7） |
| `channel-list2.png` | 航道信息列表（单位/类型/等级/名称筛选 + el-table + 分页，71 条） |
| `channel-cards.png` | 航道信息卡片视图 |
| `channel-detail.png` | 航道详情弹窗（基本信息/权属信息/建设信息 + 图片占位） |
| `channel-map.png` | 航道定位弹窗（走向示意 + 起终点/里程） |
| `qz_vessel_detail.png` | 船舶详情弹窗（船舶唯一编码 / 主尺度与性能 / 权属运维与证书 / 作业能力与技术参数） |
| `vessel_query_list.png` | 船舶信息列表（两行筛选：单位/种类/作业状态/航行区域/证书状态/船名 + 维保周期/能耗等级/经纬度范围，42 条） |
| `vessel_query_filtered.png` | 船舶信息多条件筛选（航行区域=琼州海峡 + 证书状态=即将到期，命中 9 条） |
| `vessel_query_detail.png` | 船舶详情弹窗（新增作业状态 / 航行区域 / 证书状态 / 维保周期 / 能耗等级 / 经纬度） |
| `vessel_list_crumb.png` | 船舶信息列表（面包屑同行最右侧「统计分析」入口） |
| `vessel_stats.png` | 船舶统计分析（KPI 台账 + 六张分布/趋势图） |
| `vessel_stats_ledger.png` | 船舶统计分析下半页（分类汇总报表 + 逐船统计台账明细） |
| `vessel_stats_from_list.png` | 从列表页点击「统计分析」后的跳转结果（面包屑 基础数据管理 › 船舶信息 › 统计分析） |
| `vessel-list.png` | 船舶信息列表（旧版单行筛选，已被 vessel_query_list.png 取代） |
| `vessel-detail.png` | 船舶详情弹窗（旧版三组信息，已被 qz_vessel_detail.png 取代） |
| `vessel-records.png` | 船舶维护记录弹窗 |
| `anchorage-list.png` | 锚地信息列表（单位/锚地类型/航道类型/名称筛选 + el-table，30 条） |
| `anchorage-detail.png` | 锚地详情弹窗（基本信息/权属信息/建设信息 + 图片占位） |
| `regulation-list.png` | 整治建筑物列表（单位/类型/航道类型/名称筛选 + el-table，36 条） |
| `regulation-detail.png` | 整治建筑物详情弹窗（基本信息/权属信息/建设信息 + 图片占位） |
| `regulation-map.png` | 整治建筑物定位示意弹窗 |
| `service-list.png` | 水上服务区列表（单位/服务区类型/航道类型/名称筛选，30 条） |
| `service-detail.png` | 水上服务区详情弹窗（基本信息/权属信息/建设信息 + 图片占位） |
| `spec_list.png` | 专项养护项目列表（2026 年 3 条，工程节点/合同金额/更新时间） |
| `spec_info.png` | 工程详情 · 项目信息（基本信息 4 列 + 经费信息 + 项目附件空态） |
| `spec_node.png` | 工程详情 · 项目节点（前期/实施/后期 stepper + 节点材料上传卡） |
| `spec_month.png` | 工程详情 · 项目进度与资金管理（统计卡 + 项目进度 + 月度填报 / 资金管理空表） |
| `screen2.png` | 养护大屏（已下线） |
| `thematic2.png` | 养护专题图（点位 + 明细 + 排行） |
| `report.png` | 统计分析三页签 |
| `beacon-list2.png` | 航标信息列表（五类 tab + 表格视图） |
| `beacon-cards.png` | 航标信息卡片视图 |
| `beacon-detail2.png` | 航标详情弹窗（三段信息 + 图片） |
| `qz_beacon_detail.png` | 航标详情弹窗（航标编号 / 位置坐标 / 灯质灯色射程 + 右侧 GIS 地图定位 + 图片） |
| `beacon_list_ops.png` | 航标信息列表操作列（新增 / 编辑 / 删除 / 定位 / 维护记录） |
| `db_alm_alarm.png` | 补齐后的新表页面（告警处置 `/#/alm_alarm`，通用列表，无菜单与种子） |
| `beacon_form.png` | 航标新增 / 编辑弹窗（基本信息 / 管理信息 / 位置与建设 / 助航信息四组） |
| `beacon-map2.png` | 航标定位弹窗 |
| `beacon-records3.png` | 航标维护记录弹窗 |
| `planlib-list.png` | 重点项目库列表（行政区划/状态/名称筛选，展开行显示项目清单，清清单置灰） |
| `planlib-detail.png` | 重点项目库计划管理页（年份区间 + 项目类型多选 + 分组工程量表） |
| `planlib-form.png` | 计划填报弹窗（项目信息、作业量四格、必要性/实施内容、附件） |
| `shp_realtime_status.png` | 船舶实时状态（42 条：船名 / 作业区域 / 航行状态 / 作业状态 / 航速 / 航向 / 经纬度 / 数据来源） |
| `shp_track.png` | 船舶轨迹（1176 个历史点，按采集时间倒序，含航速 / 航向 / 船艏向） |
| `shp_position_terminal.png` | 船舶定位终端（56 台：终端类型 / 通信方式 / 上报间隔 / 最后心跳 / 运行状态） |
| `vessel_menu.png` | 新增一级菜单「工作船舶管理」（7 项：船舶一张图 / 船舶信息 / 实时状态 / 轨迹 / 定位终端 / 电子围栏 / 围栏告警），与「基础数据管理」（已降为 7 项）、「航标管理」同级；当前停在船舶实时状态，面包屑 工作船舶管理 › 船舶实时状态 |
| `vessel_map_menu.png` | 从新菜单进入船舶一张图（满屏地图 + 状态图例 + 管控区域面板，侧栏分组与选中态正常） |
| `vessel_archive_list.png` | 船舶档案 · 列表（默认有效档案 38 条，9 列：编码/船名/船型/管理单位/停靠基地/档案状态/证书状态/最后更新/操作，两行筛选 + 列表/地图切换） |
| `vessel_archive_archived.png` | 船舶档案 · 按「已归档」筛选（4 条），行尾「更多」里「归档」置灰 |
| `vessel_archive_map.png` | 船舶档案 · 地图（12 个有坐标的已登记基地，右下「档案基地」图例，选中海口基地 14 艘卡片） |
| `vessel_archive_detail.png` | 船舶档案详情弹窗（5 组信息 + footer 查看实时动态 / 维护记录 / 关闭，内容区滚动） |
| `vessel_archive_empty.png` | 船舶档案 · 空态「当前条件下暂无船舶」+「重置筛选」 |
| `vessel_archive_error.png` | 船舶档案 · 接口失败态「加载失败，请重试」+「重试」 |
| `vessel_archive_locate.png` | 船舶档案 · 更多→地图定位（760px 小地图，基地名 + 经纬度） |
| `vessel_archive_edit.png` | 船舶档案 · 编辑弹窗（编码/船名必填，船型/管理单位/停靠基地/档案状态/证书信息） |
| `vessel_form_new.png` | 新建船舶档案（独立表单页：左侧四项导航 + 两列表单 + 底部固定取消/保存） |
| `vessel_form_edit.png` | 编辑船舶档案（编码锁定并提示「保存后禁止修改」，回填船名/种类/建造年月/出厂厂家） |
| `vessel_form_validate.png` | 保存前校验（列出 5 条必填/来源标识错误） |
| `vessel_form_duplicate.png` | 编码重复（提示已被「琼港航海口005」使用，按钮「修改编码」「查看已有档案」） |
| `vessel_form_conflict.png` | 版本冲突（外部已更新，按钮「刷新核对」「稍后处理」） |
| `vessel_form_guard.png` | 未保存离开确认（「继续编辑」「离开」） |
| `vessel_form_nocoord.png` | 停靠基地无坐标时的位置预览（「停靠基地暂无位置（未登记坐标），档案仍可正常保存与查看」） |
| `vessel_detail_basic.png` | 船舶档案详情 · 基本信息（页头照片/船名/编码/类型/单位/状态，右停靠基地地图 + 档案概况，三组字段） |
| `vessel_detail_cert.png` | 船舶档案详情 · 证书与资料（证书表 + 资料来源表，附件与当前版本） |
| `vessel_detail_usage.png` | 船舶档案详情 · 使用记录（日期区间筛选，起止/时长/里程/负责人/用途/使用人/轨迹） |
| `vessel_detail_usage_missing.png` | 船舶档案详情 · 使用记录缺失原因（负责人未登记，显示「— ⚠」） |
| `vessel_detail_changes.png` | 船舶档案详情 · 变更记录（时间倒序：停靠基地、管理单位、新建档案、证书有效期） |
| `vessel_detail_archive.png` | 归档确认弹窗（归档影响、系统检查通过、归档原因必填） |
| `vessel_detail_archive_blocked.png` | 归档被阻断（未结束作业 WO-20261129-07，原因与确认按钮禁用） |
| `vessel_detail_archived.png` | 已归档档案详情（提示条、编辑禁用、更多菜单「已归档」禁用） |
| `vessel_detail_archived_after.png` | 刚归档后的详情页（状态转已归档、出现归档提示条） |
| `vessel_query_overview.png` | 工作船舶查询统计 · 默认查询（常用筛选 + 档案状态/统计期间标签 + 4 指标卡 + 台账 38 行） |
| `vessel_query_map.png` | 地图分布 · 38 个最近有效船位 + 电子航道虚线 + 角标「可定位 38 / 匹配 38」 |
| `vessel_query_map_selected.png` | 地图分布 · 列表选中船舶后点位高亮与浮层（区域 / 采集 / 来源） |
| `vessel_query_chart.png` | 分析图表 · 按船型 / 按管理单位横向条形 + 证书状态分布 + 运行趋势（缺失周期与原因） |
| `vessel_query_area.png` | 地图选区对话框 · 最近有效船位口径 + 4 个已授权区域 + 手绘多边形入口 |
| `vessel_query_area_result.png` | 应用选区并查询后（标签「地图选区：琼州海峡东部作业区 · 最近有效船位」、15 艘） |
| `vessel_query_range_map.png` | 时段内经过口径 · 15 点 + 选中浮层「选区片段 2026-11-25 16:58 ~ 2026-11-26 16:28（48 个定位点）」 |
| `vessel_query_tooltip.png` | 台账「最近所在区域」悬停提示（选区经过点数、起止时点、来源与区域字段） |
| `vessel_query_poly.png` | 手绘闭合多边形（4 顶点）已闭合，右侧显示当前选择 |
| `vessel_query_poly_err.png` | 自相交多边形就地提示「多边形存在自相交，请调整顶点后重新闭合」 |
| `vessel_query_drill.png` | 图表下钻 · 点「按船型」条形后标签新增「船舶种类：航标管理船」、台账 3 行、三图重绘 |
| `vessel_query_locate.png` | 台账「地图定位」→ 切到地图分布并高亮该船、打开浮层 |
| `vessel_query_export.png` | 导出对话框 · 明细台账（沿用条件、数据时点、记录数、14 列字段范围、CSV/XLSX 权限、2000 行上限） |
| `vessel_query_export_result.png` | 明细台账生成结果（15 行 3.3 KB + 下载） |
| `vessel_query_stale.png` | 数据指纹变化提示条「数据已更新，当前页面仍是旧查询快照」+ 重新查询 |
| `vessel_query_list_entry.png` | 船舶档案页 · 面包屑动作区已无「统计分析」，侧栏「船舶档案」下方为「工作船舶查询统计」 |

截图脚本：`node tools/shot.cjs --route "/#/spec_project" --out "D:/.../a.png" --wait 5000`（需后端 8088 与 vite 5173 同时在跑）。

注意（本机已验证，2026-11-29 补充）：用 CDP 驱动可见 Chrome 做交互测试时，若窗口被其它窗口完全遮挡，`document.visibilityState` 会变成 `hidden`，`requestAnimationFrame` 被暂停，Element Plus 下拉的进场过渡停在 `el-zoom-in-top-enter-from`（`transform: scaleY(0)`）——表现为「下拉已打开（aria-expanded=true）但高度 0、选项点不到」。这类测试改用无头 Chrome（`--headless=new --remote-debugging-port=9337 --user-data-dir=_tmp/chrome-headless-*`，先把可见窗口的 `yh_token` / `yh_user` 注入 localStorage 再跳路由）即可，rAF 正常、下拉高度 148 px。 `.vue` 改动，页面仍渲染旧模板（表现为改了模板字段却不生效）。改完 `.vue` 若截图没变化，先停掉 vite 再 `node pnpm.mjs dev --host 127.0.0.1 --port 5173 --force` 重启，再截图。

| `live_monitor.png` | 实时动态与围栏 · 实时监控三栏（38 张船卡、36 个船位、待核查摘要与图例） |
| `live_monitor_selected.png` | 实时监控 · 选中琼港航海口005，右栏作业状态 / 实时位置 / 航速 / 航向 / 定位源 / 采集时间 |
| `live_monitor_filter.png` | 实时监控 · 定位状态筛选「已超时」后 8 张船卡与地图 8 点同步 |
| `live_monitor_refresh.png` | 实时监控 · 刷新船位后保留选船与视窗 |
| `live_replay.png` | 轨迹回放 · 48 点轨迹、起终点标记、时轴与右栏当前点 |
| `live_replay_played.png` | 轨迹回放 · 播放到第 3/48 点（2026-11-25 18:00:00） |
| `live_replay_from_alarm.png` | 轨迹回放 · 由告警继承船舶与异常时间窗并标出事件点 |
| `live_fence.png` | 围栏管理 · 8 列台账与右侧地图预览 |
| `live_fence_editor.png` | 围栏编辑 · 地图绘制 + 规则面板（名称 / 类型 / 对象 / 生效 / 触发 / 等级 / 确认与恢复条件） |
| `live_fence_check.png` | 围栏编辑 · 校验通过 9 项（闭合顶点、自相交、坐标基准、权限、重叠、对象冲突等） |
| `live_fence_publish.png` | 发布确认弹窗 · 围栏 / 对象 / 生效时间 / 规则 / 版本 |
| `live_fence_published.png` | 围栏管理 · 新建围栏发布后为 v1 已发布待生效 |
| `live_fence_detail.png` | 围栏详情 · 基本规则与版本历史（v3 生效 / v2 被替换 / v1 已过期） |
| `live_fence_stopped.png` | 围栏停用 · 填写原因后状态改为已停用，规则不再产生新判定 |
| `live_alarm.png` | 告警记录 · 待确认 / 核查中 / 已关闭统计与 10 行事件台账 |
| `live_alarm_drawer.png` | 告警详情抽屉 · 触发点与前后轨迹、来源与定位质量、规则版本、通知记录与处置时间线 |
| `live_alarm_signed.png` | 告警签收 · 负责人 admin、状态核查中、时间线追加签收记录 |
| `live_alarm_check.png` | 记录核查结果 · 现场核实、处置意见与附件 |
| `live_alarm_checked.png` | 告警核查结果已保存并写入事件 |
| `live_alarm_closed.png` | 告警关闭 · 状态已关闭且统计更新为 5 待确认 / 0 核查中 / 10 已关闭 |
| `live_verify_bind.png` | 定位接入核验 · 标识关联列表（来源 / 外部标识 / 归属船舶 / 有效起止 / 最近收到） |
| `live_verify_add.png` | 新增标识关联 · 选择建档船舶、来源、外部标识与生效时间 |
| `live_verify_conflict.png` | 标识关联冲突提示 · 同一来源标识同时段已关联其他船舶 |
| `live_verify_raw.png` | 待核验报文 · 未匹配 / 重复关联 / 质量异常与样例字段 |
| `hk_list_sample.png` | 安全隐患知识库 · 分类树 + 单行筛选 + 22 条生效（含示例条目 HZ010024） |
| `hk_detail_sample.png` | 示例条目详情 · 编号与风险等级都带「示例数据」标签、依据与案例齐全 |
| `hk_detail3.png` | 条目详情 · 当前内容（描述 / 判定条件 / 防范措施 / 整改要求 / 依据记录 / 适用对象明细 / 典型案例） |
| `hk_detail_pending.png` | 条目详情 · 待审核提示条与「退回 / 发布」按钮 |
| `hk_detail_published.png` | 条目详情 · 发布后版本 v1.1 生效 |
| `hk_detail_hist.png` | 历史版本页签（提交审核 / 退回等时间线与逐条对比入口） |
| `hk_detail_refs.png` | 引用记录页签（检查单号 / 船舶 / 检查类型 / 日期 / 结果 / 引用版本 / 问题描述） |
| `hk_detail_snapshot.png` | 引用版本快照弹窗（引用版本、适用范围、风险、判定依据、整改要求 + 现场判定说明） |
| `hk_detail_rejected.png` | 已退回 · 审核意见提示条 + 仅保留「修订」 |
| `hk_detail_stopped.png` | 已停用 · 停用原因提示条、无可用动作 |
| `hk_form_invalid2.png` | 新增条目 · 空表单校验（编号 / 名称 / 适用船型 / 设备类别 / 判定条件 / 整改要求） |
| `hk_form_basis.png` | 新增条目 · 依据与案例分区（依据名称 / 版本 / 条款位置 / 典型案例 / 案例图片） |
| `hk_picker.png` | 检查端取用抽屉 · 筛选条件与可用条目列表 |
| `hk_picker_filled.png` | 取用抽屉 · 选中后回填建议等级、判定依据、整改要求与引用版本 |
| `hk_picker_empty.png` | 取用抽屉空态 · 「暂无适用条目」+ 清空条件 / 返回检查 / 登记隐患 |
| `hk_register_from_empty.png` | 空态「登记新条目」直达新增条目页 |
| `hk_empty.png` | 知识库列表空态（清空条件 / 返回检查 / 登记新条目） |
| `mro_safety_check.png` | 「返回检查」落入的安全检查单通用页（此模块仍为通用增删改） |
| `hk_stop_err.png` | 停用弹窗 · 未填原因时行内红字提示「请填写停用原因」（弹窗不关） |
| `hk_form_sample_edit.png` | 修订示例条目 · 表单回填编号 HZ010024 / 名称 / 生效日期，初始不显示未保存 |
| `sl_list_final.png` | 安全检查台账 · 检查记录（两栏标签、5 项筛选、四色 chip、9 列、草稿行「查看/继续录入」） |
| `sl_todo_final.png` | 安全检查台账 · 整改待办（以隐患编号为行、等级/责任人/整改期限与逾期标记、处理入口） |
| `sl_todo_overdue.png` | 整改待办 · 打开「仅看逾期」后的结果（61 条） |
| `sl_detail_items.png` | 检查详情 · 检查项目（单表 + 类别列、结果 chip、证据数、隐患编号跳转） |
| `sl_detail_hazards.png` | 检查详情 · 隐患与整改（左侧问题/等级/期限/责任人，右侧日志与复查动作） |
| `sl_detail_logs.png` | 检查详情 · 处理记录（全部日志倒序） |
| `sl_detail_rejected.png` | 检查详情 · 退回整改后的隐患状态与单据状态 |
| `sl_dialog_reject_err.png` | 退回整改弹窗 · 未填意见时的行内红字且弹窗不关 |
| `sl_form.png` | 登记检查 · 检查基本信息两列表单与按类别折叠的检查项 |
| `sl_form_items.png` | 登记检查 · 插入标准项后的 12 个检查项（结果/说明/证据常显） |
| `sl_form_invalid.png` | 登记检查 · 空提交时逐项错误与「已定位到首个问题项」 |
| `sl_export.png` | 导出对话框 · 统计时点、筛选条件、记录范围、字段与权限说明 |
| `sl_archive_confirm.png` | 归档确认 · 归档后检查单只读 |
| `sl_menu_flat.png` | 侧栏「船舶智能机务管理」平铺后的一级子项（14 项，无二级折叠） |
| `final_overview.png` | 挖泥船作业效率分析 · 看板全貌（面包屑 / 筛选 / 六卡 / 双图 / 三标签） |
| `dr10_card.png` | 指标卡展开 · 分子、分母、数据时点、参与记录与口径说明 |
| `final_report.png` | 效率分析报告预览 · 筛选、计算版本、有效样本、缺数说明与示例数字 |
| `final_compare.png` | 同类对比 · 4 条可比样本条形图 + 分组原因说明 |
| `dr10_energy.png` | 能耗与成本 · 燃油 / 电耗 / 单位挖方 / 确认后成本与口径 |
| `dr9_benchdrill.png` | 点同类对比条形下钻到「船舶 琼港航东方501」后的明细 |
| `final_verify.png` | 施工数据核对抽屉 · 12 组 56 条、起止时间、等待原因、计量与凭证、核验结果 |
| `tse-final.png` | 船舶技术状态评估 · 工作台全貌（面包屑 / 三栏 / 风险 / 报告预览） |
| `tse-d1-drawer.png` | 设备档案抽屉 · 档案字段与最近工况 / 故障 / 检修 / 现场检查四页签 |
| `tse-d2-rule.png` | 评估依据 · 28 条阈值、适用工况、规则编号与版本 |
| `tse-d3-reportlist.png` | 评估报告列表 · V5~V1 版本、状态、等级、得分、覆盖与评估人 |
| `tse-d4-source.png` | 证据来源 · 采集记录与原始 JSON |
| `tse-d5-history.png` | 设备历史评估 |
| `tse-r3-returned.png` | 复核退回 · 已退回提示、退回依据与「重新计算」 |
| `tse-r5-recomputed.png` | 按退回意见重新计算 · 新版本待复核与趋势图 |
| `tse-f1-failed.png` | 计算失败 · 保留评估条件与重试入口 |
| `tse-f3-retried.png` | 失败后重试 · 新版本待复核 |
| `tse-i1-insufficient.png` | 证据不足 · 不形成综合得分与缺测分组 |
| `tse-i2-missing-detail.png` | 缺测明细 · 缺少字段、期间与来源记录 |
| `tse-c1-create.png` | 发起评估 · 前置校验列出缺测设备 |
| `tse-c2-computing.png` | 计算中 · 进度与三步骤 |
| `tse-c3-pending.png` | 发起评估完成 · 待复核版本 |
| `tse-c4-reportlist.png` | 发起评估后的报告列表 · 新版本置顶 |
| `pm-task.png` | 移动端 · 任务收件箱（分配给我 4 指标、四个状态页签、变更卡 v2 与确认新版本） |
| `pm-patrol.png` | 移动端 · 现场巡查打卡与轨迹（计划虚线/实际实线、检查点带时间与精度、偏航与低精度标记、重复到点） |
| `pm-event.png` | 移动端 · 现场事件上报（定位精度 8m、位置校核、关联对象与问题类别、现场描述） |
| `pm-classify.png` | 移动端 · 事件分类与流转结果（判定依据 rule v3、待人工核定 2 项冲突、候选归属与责任主体） |
| `pm-detail.png` | 移动端 · 任务详情与执行反馈（检查项逐条 ✔/✘ + 原因、执行反馈 FB-0021 待回执） |
| `pm-nearby.png` | 移动端 · 附近设施多维检索（500m 检索圈与图例、按距离排序、类型 chip 与范围切换） |
| `vm-map-1.png` | 综合信息地图展示（新分组「航道养护尺度动态发布 › 综合信息可视化展示」、三组图层树、竖排工具条、鹰眼、比例尺 + CGCS2000 + ECDIS-2026-12、马村幅图幅失败提示） |
| `vm-map-pick.png` | 综合信息地图展示 · 点选 HB-001 一号灯浮的属性卡（名称 / 类型 / 编码 / 所属航段 / 更新时间） |
| `vm-map-cand.png` | 同一位置 3 个对象的候选列表（航标 / 监测站点 / 航道要素 分列，点选后进单一对象卡） |
| `vm-map-measure.png` | 测距结果卡（3 点、线长 10225.0 m、分段 5166.1 / 5058.9 m、测算方法高斯-克吕格 0.5° 带 · CGCS2000、撤销 / 清除 / 完成） |
| `vm-map-area.png` | 测面结果卡（4 点、面积 49 918 615 m²、周长 28 461.4 m、m²/km² 只改显示） |
| `vm-map-box.png` | 框选结果栏（12 个对象 + 北/南/东/西范围，列 序号 / 编码 / 名称 / 类型 / 航段 / 来源 / 操作） |
| `vm-map-export.png` | 导出弹窗（页面主题 / 范围 / 数据时间 / 坐标基准 / 图源版本 / 单位 / 来源版本 / 生成时间 / 复制口径） |
| `vm-map-role.png` | 切换「只读查看」角色后测距 / 测面禁用 + 锁定提示（框选等查询能力保留） |
| `vm-dyn-1.png` | 航道动态信息综合展示 · 修布局前的溢出问题留档（地图盖住页头，已修） |
| `vm-dyn-2.png` | 航道动态信息综合展示（四卡 128 / 12 / 9 / 16 与过期数、自动刷新、地图对象符号、右侧对象列表、迟到样本说明与趋势图） |
| `vm-maint-1.png` | 航道养护信息综合展示 · 尺度主题（区域与期间、快照时刻、选区小地图 30%、尺度曲线与三条口径图例、明细表 9 条） |
| `vm-maint-exec.png` | 航道养护信息综合展示 · 生产执行主题（计划量 vs 验收量并列柱，单位切换） |
| `vm-maint-exec2.png` | 生产执行 · 单位：km 完成率 60%（有效计划 10 km / 已验收 6 km / 待验收 2 km 不计入） |
| `vm-spatial-1.png` | 航道地理空间信息展示 · 时空查询（280px 条件面板、选区面积与坐标基准、命中 13 个对象 / 349 条记录、明细与图例） |
| `vm-spatial-cmp.png` | 航道地理空间信息展示 · 历年对比（基期 A / 对比期 B、差值 B−A、共同覆盖 49%、差异表与可比性检查） |
| `vm-spatial-report.png` | 对比报告预览（报告号、两期测次、坐标基准、匹配方法、共同覆盖、可比性六项、差异表、未匹配单列与限制说明） |
| `pm-route.png` | 移动端 · 巡查路径规划（任务/已存/规划路线三页签、必经点调序删除、覆盖 5/5、受限段） |
| `pm-window.png` | 移动端 · 作业窗口推荐（四项气象 8 列时间带、超限红格、缺测说明、窗口卡与查看依据） |
| `pm-message.png` | 移动端 · 消息通知中心（全部/未读 4、五类筛选、同日合并、未读圆点） |
| `pm-sync.png` | 移动端 · 同步中心与离线资料包（86MB/42MB、逐项下载状态、待传/需处理/已同步、单项重试） |
| `pm-voice.png` | 移动端 · 语音录入与语音搜索（未授权说明、录音中时长与音量条、离线待转写） |
| `rpt-production-plan.png` | 业务报表 · 生产计划报表（筛选 / 版次条 V3 / 汇总-明细-工程量-资源四页签） |
| `rpt-equipment-usage.png` | 业务报表 · 航标器材使用（库存收支与逐料号「平 / 不平 1」对账） |
| `rpt-terminal-online.png` | 业务报表 · 遥测终端在线状态（五张 KPI + 终端×时段热力图 + 单机诊断） |
| `rpt-hydro-met.png` | 业务报表 · 水文气象时序（站点叠加 / 序列曲线 / 统计表 / 序列明细） |
| `rpt-anomaly.png` | 业务报表 · 异常指标解读（原报表异常单元格 + 6 条异常清单与复核状态） |
| `rpt-plan-evaluation.png` | 业务报表 · 养护计划执行考评（方案摘要 4×25% / 排名条形 / 考评结果） |
| `menu-fix.png` | 左侧菜单固定（主区滚动后菜单不动）+ 菜单字号调整后「业务报表与统计分析管理」单行显示 |
| `ext-onemap.png` | 外网域名 https://133152qr82ad5.vicp.fun 打开的登录页（证明隧道与 Host 放行生效） |
| `ext-onemap2.png` | 外网域名登录后进入台账地图联动（证明外网 API 代理与鉴权可用） |
| `publish-manage.png` | 养护尺度数据发布管理：资源目录树、筛选区、九列资源表与空间范围地图 |
| `publish-manage-review.png` | 版本审核：候选版本列表与逐指标差异比对（源版本已更新提示、-0.2m） |
| `publish-manage-anomaly.png` | 尺度异常：四张统计卡与异常列表（缺测、基准不一致、通知成败） |
| `publish-manage-entry.png` | 新增资源弹窗（编码、名称、航段、类型、有效期、责任机构、公开范围） |
| `publish-manage-scale-entry.png` | 录入尺度抽屉：基本信息 / 尺度明细 / 依据与实测专项字段 |
| `publish-release.png` | 养护尺度数据发布：批次台账、渠道结果、批次类型与到期标记 |
| `publish-release-wizard.png` | 新建常态发布向导第 1 步：选择已确认版本并带出内容 |
| `publish-release-step2.png` | 向导第 2 步：六渠道勾选与逐渠道预览（海易办映射、官网公告） |
| `publish-release-detail.png` | 批次详情抽屉：逐渠道投递明细、重试该渠道、下线跟踪与留痕 |
| `publish-digital-base.png` | 与数字底座对接：三张状态卡、批次台账与部级回执状态 |
| `publish-digital-wizard.png` | 生成报送批次弹窗：共享目录、资源多选与字段映射表 |
| `publish-digital-validate.png` | 预校验结果：基准缺失不通过并给补正、公开范围提示、包摘要 10/9/1 |

## 航道养护计划尺度管理（2026-11-30）

对应《需求规格说明书》5.2.1.7，页面依据 `C:/Users/Administrator/Desktop/5.2.1.7_页面设计规格说明.md`（v1.0）。七个页面按「编制 → 审批 → 任务 → 排班 → 指派 → 汇总冲突 → 进度」串成一条链，全部为 Vue 路由页 + `src/mock` 演示数据，未接后端。

### 入口与文件

| 子功能 | 路由 | 文件 |
| --- | --- | --- |
| 养护计划编制 | `/channel-plan/compile` | `frontend/src/views/PlanCompileView.vue` |
| 计划审批与调整 | `/channel-plan/approval` | `frontend/src/views/PlanApprovalView.vue` |
| 生产任务编制 | `/channel-plan/task` | `frontend/src/views/TaskCompileView.vue` |
| 人员船舶排班 | `/channel-plan/shift` | `frontend/src/views/ShiftScheduleView.vue` |
| 任务指派与执行 | `/channel-plan/assign` | `frontend/src/views/TaskAssignView.vue`（右栏含 390×844 移动端模拟） |
| 计划汇总与冲突 | `/channel-plan/summary` | `frontend/src/views/PlanSummaryView.vue` |
| 养护工程进度 | `/channel-plan/progress` | `frontend/src/views/EngineeringProgressView.vue` |

- 数据层：`frontend/src/mock/plan-ops.js`（唯一业务数据源，含字典、权限、单位树、8 条航段、9 份计划、12 个任务、10 个班次、5 条冲突、6 条汇总来源、3 个工程与计划版本窗口、5 条进度预警、3 条调整单与 3 条交接回执，以及候选任务模板、任务草稿、版本递增、调整生效/撤销、归档合并、按日取生效版本等纯函数）。
- 组件：`frontend/src/components/PlanGantt.vue`（计划工期实心条 / 实际工期细线 / 计划调整三角）、`PlanCurve.vue`（echarts 累计曲线，无分期计划时不画计划线）；地图复用 `SurveyMap.vue`。
- 菜单：`frontend/src/config/menu.js` 新增一级菜单「航道养护计划尺度管理」，插在「监测站点管理」之后；路由带 `ownCrumb: true`，页面自带三级面包屑。

### 口径与边界（页面内已落地）

- **一条链上的对象可区分**：计划、计划明细、任务、班次、验收批次各有编号与状态，不混成一个字段；状态链 草稿 → 待审核 → 已批复 → 已下达 → 执行中 → 待验收 → 已归档，逾期只做标记不覆盖状态。
- **量纲**：km²（测绘）/ 万方（疏浚）/ 次（航标养护）分列，量纲不一致不跨专业加总；上下级量分列，合计按唯一明细去重。
- **进度**：正式进度 = 累计验收 ÷ 当前生效计划量；计划量为 0 显示「不适用」；现场已报量单列，不并入进度；超量保留原值并提示核查。
- **冲突**：阻断 / 提示分级；时间冲突用双轨时间轴对齐并框出重叠时段，区域冲突在地图上叠加两个作业范围；处置须记录动作、理由、批准人与批准权限；重检保留前后对比与关闭原因。
- **版本**：计划版本可并列，来源版本变化后旧批次标「数据已变化」，重算 / 更正保留旧报告与变化明细。
- **新建入口**（编制页）在弹窗内选周期、专业范围、上级计划或专项依据，默认本年度与当前权限单位；专项计划未填依据不允许创建，创建后进入草稿，不影响已批复版本。
- **上级目标调整**（编制页「检查计划」内）需填写依据后按权限提交，只登记申请人与依据（状态「待上级批复」），不直接改动上级计划与已批复快照。
- **复制历史计划**（编制页）清空审批与执行记录，并提示复核计划日期、工程量与水位基准。
- **审批快照与批次**（审批页）：提交上报固定快照与上报批次，退回补充后重新提交沿用原批次；审核通过即生成批复预览（批复范围、文号、依据、生效日期、接收单位与角色、正式版本），计划进入「待下达」。审批只认现行批复版本，办理意见与节点都进时间线。
- **下达与重发**（审批页）：按接收单位分别记录 已发送 / 已接收 / 待重发；重发沿用原批次号，不新建批次；接收单位区分主办 / 配合。
- **调整单**（审批页）：原值 ↔ 拟改值按明细并排，逐条写调整原因与变更依据；影响评估按当前班次、未归档任务与预警基线自动统计，受影响对象可勾选并查看原单；批准后建立新版本、记录生效时间并推送责任岗位核对未完成任务；撤销时已执行项保留当时依据，未执行项恢复原值并单列。
- **归档回看**（审批页「归档视图」）：按日期区间与计划筛选，回看旧版本、退回意见与交接回执，标签区分类型，不覆盖现行版本。
- **候选任务生成**（任务编制页）：先选左侧批复计划（列出 v x.y 与待分解量），再点明细（航段 × 专业，标注来源版本）——候选任务按「计划 + 航段 + 专业」从模板生成，未选明细则不可生成；已生成的行去掉后不能再生成同一模板（提示「已全部生成」）。
- **拆 / 合与量纲**（任务编制页）：合并只允许同量纲，量纲不一致直接拒绝；跨专业合并允许，但各自来源（工作包 / 航段 / 专业 / 工程量 / 责任单位）写进「查看来源」，不做跨专业加总；拆分按份均分，尾差并入最后一份，编号形如 `CD-xx-1` / `CD-xx-2`，确认后生成唯一任务号 `TK-日期-序号`。
- **行内校验**（任务编制页）：数量超分（计划量 / 已分解 / 本次）、到期日超出计划周期、同明细下工作包重复，三类问题行内短标签 + 问题清单 + 「定位」；存在阻断级问题时「确认生成任务」禁用，提示级不阻断。
- **草稿**（任务编制页）：保存草稿记录计划、明细、候选行与保存时间，再次进入该计划时自动载入并提示时间与行数；确认生成后草稿自动清除。
- **计划版本更新**（任务编制页）：上级计划版本变化时列出受影响任务（未归档），逐条决定「重新编制（保留编号）」或「对已下发发起变更」；处置结果写进任务单「计划来源」与办理记录，原编号与原任务版本保留。
- **任务单详情**（任务编制页 / 任务指派页共用）：页签 任务要求 / 资源需求 / 计划来源 / 办理记录，状态链 待排班 → 待指派 → 执行中 → 待验收 → 已归档，页头提供「安排班次」「查看指派」两个去向。

- **待排任务需求**（排班页左栏）：每张卡片标注时限、地点、所需工种 / 船型 / 装备（按专业推导），以及拟配责任人与班组，避免只看任务名排班。
- **排班弹窗顺序**（排班页）：顶部固定任务 / 航段 / 工期，字段按「班次起止 → 班组成员 → 责任人 → 船舶 → 装备 → 物资」排列；「推荐组合」给出可用人船搭配与匹配依据（工种是否匹配、当日是否冲突、船型是否匹配），缺资源数据时标「待核实」，不猜测。
- **资源被占用**（排班页）：保存前检查同责任人 / 同船舶 / 同班组在重叠时段的占用，命中时提示最新占用（班次号、任务号、重叠时段、占用资源），保留已填写内容且不落库，可现场「换船 / 换人 / 改期」；开始时间不早于结束时间同样拦在保存前。
- **发布与导出**（排班页）：发布预览给人员船舶组合表（含责任人）、未配齐资源明细（缺哪类资源）与影响任务（任务号 / 工作包 / 班次笔数）；导出按所选周、单位与日历可见资源（人员 / 船舶 / 设备按类别过滤）生成班次表，跨日班次整条导出不按天拆分。
- **调班与回溯**（排班页）：已发布班次可「申请调班」，记录替换资源、原因、生效时点与通知状态（原资源保留）；点日历条回任务详情与原计划。
- **指派与通知**（任务指派页）：指派弹窗只带出该任务的「已发布」班次（草稿态不进指派依据），核对承办人、承办单位、作业内容、目标量、时限与附件后确认；确认即生成通知批次，按接收对象分别记录送达状态（承办人 / 承办单位 / 调度），失败项可就地重发，重发沿用同一批次与同一任务版本，不新建记录。
- **送达与签收分开**（任务指派页 / 移动端）：指派只记通知；班组「签收」记录签收时间，签收后仍需「开始作业」才记录开工时间，三者分别进时间线。
- **移动端反馈**（390 × 844 画布）：「我的任务」按截止时间排序，详情首屏给任务号、位置、作业时间、船舶、负责人与注意事项，底部按钮随状态给 签收 / 开始作业 / 提交反馈；反馈表记录实际数量与单位、作业时段、现场情况与附件类型（照片 / 测量成果 / 作业记录）；勾选「无网络」只存本地草稿且不计入上报量，同一任务同一数量的重复回执按记录去重、不重复计量，成功回执后刷新状态。
- **任务版本已变**（移动端）：来源计划升版后任务仍挂旧版本时，进入详情即弹「核对差异」，列出工程量、期限、验收成果三项差异，确认后反馈按现行版本登记，差异写入任务办理记录。
- **验收并列核验**（任务指派页）：详情并排任务要求、执行反馈与实际完成量，右侧时间线串起 指派 → 签收 → 开工 → 提交 → 退回 / 验收；验收弹窗按数量 / 成果 / 质量 / 附件四项逐项勾选，缺一项不能通过，确认量超上报量只提示核查不截断，退回补充必须写意见。
- **汇总筛选与批次**（汇总页）：先选单位树 / 周期 / 计划类型 / 状态，再「试汇总」；查询条件改动后再次保存批次会被拦下，提示先重新试汇总；来源清单逐条勾选纳入，未纳入的来源整行进不了汇总表，来源升版后旧批次标「数据已变化」。
- **多量纲不合计**（汇总页）：单位—航段—专业逐层展开；同一分组里出现 km² / 万方 / 次 多种量纲时，计划量、分解量、未分解量一律显示「—」并在单位行标注「（多量纲，不合计）」，KPI 未分解量按量纲分列；单量纲分组才给出数值。
- **数值钻取**（汇总页）：点计划量 / 分解量 / 未分解量任一数值，钻取到该行来源明细（来源计划、版本、计划量、是否纳入）；工具栏「汇总明细」列出全部行的来源拆分，便于核对「按唯一明细去重」的口径。
- **冲突定位**（汇总页）：冲突清单按 任务 / 资源 / 时间 / 区域 分组，点行切换定位面板；单日时间冲突用双轨时间轴对齐并框出重叠小时，跨天冲突自动改为日期轴（按天展开并标重叠天数），区域冲突在地图上叠加两块作业范围并给图例；既无时间也无范围的冲突回落到「冲突说明」。
- **阻断与可解释冲突**（汇总页）：处理冲突须填理由、批准人与批准权限；阻断级必须勾选「已确认按该规则处置」且批准权限为局级「航道业务技术」，否则不落库；可解释冲突记录理由与权限后放行，处置结果保留规则版本，「处置状态」列显示已处理 / 待处理。
- **返回原计划**（汇总页）：已批复 / 已下达的计划点「返回原计划调整」走审批页调整流程并带入原单，草稿 / 待审核计划直接回编制页，避免绕过审批改已生效版本。
- **重检对比**（汇总页）：重新检查会按当前纳入范围生成新一条记录，保留检查时间、范围、阻断 / 提示数量、关闭原因与「与上次对比」（阻断 A→B 或「与上次一致」），不覆盖旧批次。
- **归档包与更正**（任务指派页）：归档包含计划版本、任务单、班次、回填与验收凭证；已确认数据更正不改写原验收记录，另建 CR- 开头的关联更正单（原值 → 新值 + 原因 + 处理人），归档包同时保留原值与更正单，进度按最新有效值计算，不重复累加。
- **工程进度筛选联动**（进度页）：工程 / 责任单位 / 航段 / 专业 / 周期五个条件同时作用于 KPI、甘特、累计曲线提示、明细树与预警清单；项目数随筛选变化并注明「共 3 个」的基数，筛选后无执行中 / 逾期任务时 KPI 显示 0 而不是沿用全局值。
- **待验收量与口径**（进度页）：「待验收量 / 笔数」按状态为待验收的任务笔数统计，量按任务单位分列（如 112.00 km²），不同量纲不加总；进度明细按 项目 → 计划 → 任务 → 验收批次 展开，上级计划与下级任务量分列、不重复计入。
- **历史时点版本**（进度页）：改「截至日期」只改变历史时点引用与版本标注，不重算数值；明细「基线版本」列并列给出〈当时生效版本〉，与现行版本不同时显示「当时生效 v0.9（现行 v1.0）」，版本窗口取自已登记的计划版本（PRJ-2026-01 三个窗口、PRJ-2026-02 / 03 各一至两个窗口）。
- **进度预警**（进度页）：超期未完 / 关键节点滞后 / 应报未报 / 施工图进度提醒四类在页内清单按类型着色，逐条给截止时点、规则、责任人与办理结果，可 查看关联任务 / 发起提醒 / 记录办理结果并记入时间线；施工图供图节点不另开页面，页头「查看预警 (n)」按当前筛选统计未处理条数并高亮定位。
- **甘特与曲线口径**（进度页）：甘特左栏计划工期用实心条、实际工期用细线，计划调整在计划条末端标三角并给悬浮原因，未开工任务只画计划条（标「未开工」），单位随任务展示（km² / 万方）不做跨量纲合并；累计曲线为 计划量 / 已报量 / 已验收量 三条，勾选「模拟无分期计划」时不画计划推算线，筛选时曲线只改提示（示例数据为全工程聚合，不随筛选重算）。
- **导出与更正记录**（进度页）：导出预览列 工程 / 计划量 / 已报量 / 已验收量 / 单位 / 进度，并给出报表期间、版本、计量口径、工程范围（N 个工程 · 日期时点）与缺数项；重算或更正生成新报告版本，保留旧报告与变化明细，不覆盖历史。

### 刻意取舍

- 全 mock，固定时间锚 `2026-11-30`；权限用页面右上「演示权限」下拉切换角色（`permState.role` + `can(perm)`），不是真实鉴权。
- 附件上传、导出文件、通知推送均为演示占位：按钮给出结果文案，不产生文件、不发消息。
- 排班日历默认周视图（资源 × 7 天），日视图按 6–24 点展示；跨日班次在周视图里显示完整起止日期。
- 移动端用页面内 390×844 的框模拟手机（约 0.78 缩放），不单独出 H5 路由；离线草稿用本地数据模拟。
- 构建验证用临时配置 `frontend/vite.build.tmp.mjs`（`target: 'esnext'`、`minify: false`）绕开本机 esbuild 的 `Access is denied`，该文件不入库。
- **重新构建后不白屏**：`frontend/index.html` 内置自检脚本——资源加载失败或 chunk 失效时整页提示卡（附「重新加载」），一般脚本异常只弹顶部横幅，12 秒仍无内容则自动重载一次；`frontend/src/main.js` 的 `app.config.errorHandler` 在页面根本没挂出来时兜到同一提示卡；`frontend/src/router/index.js` 的 `router.onError` 识别 `Failed to fetch dynamically imported module` 后自动带 `?v=` 重载，短时间内重复失败才提示。
- 预览服务 `_tmp/serve.cjs`：入口页 `no-store`，带 hash 资源长缓存；旧标签页请求已删除的 hash 资源时，`.js` 返回一个立即 `location.replace` 的小模块（页面自愈重载），`.css` 返回空内容，其余 404——绝不回落 `index.html`（模块脚本拿到 HTML 就是白屏）。

### 构建与验证

```bash
cd frontend
TMP=D:/dsh_work/_tmp/tmp_esb TEMP=D:/dsh_work/_tmp/tmp_esb node node_modules/vite/bin/vite.js build
node node_modules/vite/bin/vite.js build --config vite.build.tmp.mjs   # 本机绕行方案
```

```bash
cd frontend && node node_modules/vite/bin/vite.js preview --port 5177   # 预览 dist
```

## 琼州海峡化改造（2026-11-25）

演示口径全部为编造数据，未接入任何真实系统：

- **品牌**：页头、登录页、浏览器标题统一为「琼州海峡航道养护」；副标题 `Qiongzhou Strait waterway maintenance system`；版权单位「琼州海峡航道养护中心」。
- **组织机构**（`tools/gen_seed.py` 的 `UNITS`）：琼州海峡航道养护中心（省级）+ 海口 / 澄迈 / 临高 / 儋州 / 昌江 / 东方 / 乐东 / 三亚 / 文昌 / 琼海 / 徐闻 / 雷州 12 个市县航道养护中心 + 海安航道养护中心，共 14 个。
- **数据**：航道 71 条（`tools/channels_data.py`）、船闸 8 座、航标 111 座、船舶 42 艘、锚地 30 处、整治建筑物 36 处、水上服务区 30 个、专项项目 17 个、计划项目 20 条，文案里的地名、单位、工程名、文号（琼交航〔YYYY〕NN号）均为虚构。
- **地图**：中心 20.05°N / 110.25°E，缩放 8，边界用 `frontend/public/geo/hainan.json`（DataV 460000）与 `guangdong.json`（440000），加载后自动 `fitBounds`。
- **未改名项**：Java 包名 `com.jsshyh`、库名 `jsshyh_maintenance`、Maven groupId 属工程标识，不影响展示，未改动。

- `vite build` 在本机（Windows）若报 `[vite:esbuild-transpile] remove C:\Users\<用户>\AppData\Local\Temp\esbuild-…: Access is denied`，把 `TMP` / `TEMP` 指到工作区内再跑：`TMP=D:/dsh_work/养护系统复刻/_tmp/tmp_esb TEMP=同上 node node_modules/vite/bin/vite.js build --outDir ../_tmp/dist_check`。

## 说明

- 密码使用 MD5 仅为演示，生产请替换为 BCrypt。
- 地图为 SVG 示意（不依赖外网瓦片），坐标按经纬度线性投影到省域轮廓内。
- 所有列表页共用 `ListView.vue`，字段/筛选项/表单由 `config/modules.js` 的模块配置决定。