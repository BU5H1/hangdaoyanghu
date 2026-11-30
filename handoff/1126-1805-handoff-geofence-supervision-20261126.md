# 交接文档：琼州海峡航道养护复刻（电子围栏 + 船舶动态监管交付后）

生成时间：2026-11-26 18:05　上一份：`handoff/1126-1717-handoff-vessel-dynamics-20261126.md`（船舶动态三表初始化后）

## 0. 本会话一句话

在「数据展示」现有底图上（不另做电子航道图）交付了电子围栏 / 作业禁区 / 安全作业区绘制、船舶越界·偏离航线·非法进入自动告警、42 艘工作船动态监控与轨迹回放，形成「区域管控 / 动态监控 / 告警中心 / 轨迹回放」四页签监管面板。

## 1. 交付内容

### 1.1 两张表接管（写进手写的 `tools/model_e.py`）

设计书里的 `shp_geofence` / `shp_geofence_alarm` 原本由 `tools/gen_doc_model.py` 从设计书自动生成：字段类型是猜的（`points` 没有、`fence_id` 没定长、`course`/`loc` 一类错类型），而且 `write_model()` 只写 `F(c,l,t)`，**不写 `dict=` 与 `req=`**，所以字典、必填、列宽都加不进去。做法与上一份的实时状态表一致：

- `tools/model_e.py` 的 `OVERRIDE_KEYS` 扩为 `{"shp_realtime_status","shp_track","shp_geofence","shp_geofence_alarm"}`；`tools/model.py` 过滤 `_d.MODULES` 里同名 key（表总数仍是 197）。
- `tools/gen_doc_model.py` 的 `EXISTING` 已含 model_e，重跑生成器不会再覆盖（也不会重复生成）。

`shp_geofence`（cn 电子围栏，api `shp/geofence`）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| fence_no | str:50 req | 编号 `WL2026112601…` |
| name | str:100 req w=150 | 名称 |
| fence_type | dict `fence_type` | custom 自定义 / forbidden 作业禁区 / safety 安全作业区 |
| shape | dict `fence_shape` | polygon 多边形 / route 航线走廊 |
| rule_mode | dict `fence_rule` | intrude 禁止进入 / keepin 保持在区内 |
| work_area | dict `vessel_area` | 作用水域，判定时船不在该水域则跳过 |
| points | text | JSON `[[lng,lat],…]` |
| center_lng / center_lat | dec:10,6 | 代表点（列表「定位」用） |
| corridor_m | int | 走廊半宽（米） |
| area_sqkm | dec:10,3 | 面积（多边形按 shoelace×104.6×110.9 估算） |
| alert_level | dict `alarm_level` | normal / warn / serious |
| valid_from / valid_to | date | 有效期 |
| status | dict `fence_status` | enabled / disabled |
| unit_name / remark | str / text | 维护单位、备注 |

`shp_geofence_alarm`（cn 围栏告警，api `shp/geofence-alarm`）：alarm_no(req)、fence_id、fence_name(w=140)、fence_type、alarm_type `alarm_type`、alarm_level、ship_id、ship_name(w=130)、vessel_no、alarm_time(datetime)、lon/lat(w=110)、distance_m(dec:8,1)、speed(dec:6,2)、work_area、status `alarm_handle_status`、handler、handle_time、handle_remark、remark。

### 1.2 新增 7 个字典（`tools/model.py` 的 `DICTS`）

`fence_type`（自定义电子围栏 / 作业禁区 / 安全作业区）、`fence_shape`（多边形区域 / 航线走廊）、`fence_rule`（禁止进入 / 保持在区内）、`fence_status`（启用 / 停用）、`alarm_level`（一般 / 较重 / 严重）、`alarm_type`（非法进入 / 越界驶出 / 偏离航线）、`alarm_handle_status`（未处置 / 已处置 / 已忽略）。

### 1.3 种子口径（`tools/gen_seed.py`，轨迹循环之后）

- 8 个围栏：秀英港施工水域作业禁区（严重，8.7 km²）、海口湾护岸整治安全作业区（keepin，15.66 km²）、铺前湾疏浚作业禁区、洋浦港危险品锚地禁区（34.8 km²）、徐闻—海口航线走廊（1500 m）、八所港进港航线走廊（1200 m）、三亚湾休闲水域电子围栏（64.961 km²）、马村港危险品作业安全区（disabled）。
- 9 条历史告警 `GJA00000001…`：intrude 4 / breach 2 / deviate 3，未处置 5 / 已处置 2 / 已忽略 2，`alarm_time` 在 `2026-11-26 16:30` 之前错开，`create_time = alarm_time`。
- `shp_geofence` / `shp_geofence_alarm` 已加入 `class T` 的 `KEEP_AUDIT`，显式 `create_time` 不会被 `fill()` 覆盖。
- 八所港走廊第一版 `[(108.620,19.090),(108.660,19.160)]` 与船位相差 24 km（页面报「偏 24272 m」），改成 `[(108.810,19.330),(108.745,19.255),(108.700,19.190)]` + 1200 m，偏离量落到 920 m / 8205 m 量级。

### 1.4 前端 `frontend/src/views/OneMapView.vue`（重写，约 1200 行）

- 保留原来的省界、航标点位与左上图例，新增 `fenceLayer / fenceLabelLayer / vesselLayer / alarmLayer / drawLayer / trackLayer`；右侧 352 px 面板四页签。
- 几何判定全部在浏览器端：`distM / segDist / distToRoute / distToPolyEdge / pointInPoly / polyAreaKm2`。禁入型在区内 → `intrude`；保持型在区外 → `breach`（`distance_m` 记到最近边）；走廊型垂直距离 > `corridor_m` → `deviate`；`work_area` 不同的船直接跳过。
- 去重与限流：同船 + 同区域 + 同类型 **24 h 内只报一次**（`sameAlarmExists` 比对已加载告警），每次扫描每区域最多 3 条、整体最多 10 条。
- 绘制：`画多边形围栏` / `画航线走廊` → 地图逐点落点 → `finishDraw` 弹 `el-dialog`（名称/类型/规则/作用水域/告警等级/有效期/备注，面积随比例尺实时算）→ `saveFence` POST `shp/geofence`；列表可「定位 / 停用 / 删除」，`看全部区域` 一键 `fitBounds`。
- 呈现细节（都是自测中改出来的）：围栏名称放独立 `fenceLabelLayer`，**缩放 ≥ 9 级**才显示，避免岛屿级视图标签互相压盖；未处置告警的脉冲红点 **缩放 ≥ 10 级**才画，点行内「定位」自动放大后出现；tab 徽标用绝对定位贴在页签右上角。
- 告警处置：行内「处置」→ PUT 写 `status=handled / handler=省中心管理员 / handleTime / handleRemark`。
- 轨迹回放：选船 → `crud.page('shp/track',{pageNum:1,pageSize:2000})` 客户端按 `shipId` 过滤并按 `collectAt` 升序 → 画线 + 起终点 → 播放/暂停、1×/2×/4×/8×、进度条，播放点跟随平移并显示经纬度/航速/航向。

### 1.5 文档

`docs/README.md`：功能范围「数据展示」条目补四页签说明；新增整节「## 电子围栏与船舶动态监管（2026-11-26）」（两张表字段表、为什么 model_e 接管、7 个字典、判定规则与去重限流口径、四页签能力、种子口径、接口与验证数字）；「验证记录」加两表接管 bullet；截图表加 6 行（`onemap_fence/onemap_zoom/onemap_vessel/onemap_alarm/onemap_draw/onemap_replay`）。

## 2. 验证结果

- `python tools/gen.py` → `tables=197 java_files=788`（替换 model_d 同名表，总数不变）；`gen_seed.py` → `data.sql bytes=1334508`；`check_seed.py` → `problems=0`。
- 接口（登录 `admin/admin123` 取 token）：
  - `/api/shp/geofence/page` total=8（enabled 7 / disabled 1；forbidden 4 · safety 2 · custom 2；polygon 6 · route 2）。
  - `/api/shp/geofence-alarm/page` total=9（intrude 4 / breach 2 / deviate 3；pending 5 · handled 2 · ignored 2）。
  - `/api/shp/realtime-status/page` total=42、`/api/shp/track/page` total=1176、`/api/shp/position-terminal/page` total=56。
- 接口自测：`POST /api/shp/geofence` → `GET` 回读 `points/validFrom/validTo/areaSqkm` 一致 → `PUT` 停用生效 → `DELETE` 成功且 total 回到 8。
- 页面自测：首次扫描 9→19（+10，每区域 ≤3），同会话再扫 19→26（+7）、26→32（+6），DB 无同船同区域同类型重复（24 h 去重生效）；手绘 4 点保存后列表 8→9，测试围栏事后经 API 删除；轨迹回放 琼港航海口005 共 48 点（11-25 17:00 → 11-26 16:30），播放到 `2026-11-25 20:00:00` 时点 `110.21466, 19.96162`、10.73 kn、91.2°。
- 截图（`_shots/`，均已目检）：`onemap_fence.png`（区域管控，8 个围栏清单 + 三个按钮）、`onemap_zoom.png`（放大到海口，围栏名称与分类填充）、`onemap_vessel.png`（动态监控 42 条 + 统计 chips）、`onemap_alarm.png`（告警中心种子态 9 条、未处置 5）、`onemap_draw.png`（手绘弹窗，4 顶点 / 1842.641 km²）、`onemap_replay.png`（轨迹回放播放中）。

## 3. 本机运行状态（下次接手先探活）

- 后端 8088（PID 22580）：jar `D:/guanzhou/yh_build4/backend/target/maintenance.jar`，命令
  `mkdir -p /d/guanzhou/yh_build4/tmp && export JAVA_HOME=D:/guanzhou/.tools/jdk-17.0.2 && cd /d/guanzhou/yh_build4/backend/target && "$JAVA_HOME/bin/java" -Djava.io.tmpdir=D:/guanzhou/yh_build4/tmp -jar maintenance.jar --spring.profiles.active=dev`
- 前端 5173：`export PATH="C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin:$PATH"`，然后
  `cd frontend && node "C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.mjs" dev --host 127.0.0.1 --port 5173 --force`
- 探活：`curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8088/api/auth/captcha`、`http://127.0.0.1:5173/`（都应 200）。

## 4. 本次踩到的坑

1. **H2 是内存库**：每次重启后端都回到 `data.sql` 种子态。想回到干净演示态（8 围栏 / 9 告警）就停 8088 再起；页面里「立即扫描」造的告警重启即消失。
2. **改 `.vue` 后必须重启 vite**（`--force`），别指望 HMR 生效；重启前先 `netstat -ano | grep ":5173" | grep LISTENING` 找 PID，`Stop-Process -Id <PID> -Force`，否则 vite 静默落 5174、页面表现成「路由被 catch-all 弹回 `/onemap`」。
3. **`LocalDateTime` 序列化固定 `yyyy-MM-dd HH:mm:ss`**：前端 POST/PUT 时间字段不能传 ISO `T`，否则 Jackson 解析失败。`nowStr()` 就是为此写的。
4. **低缩放下的叠加物**：围栏名称气泡和告警脉冲点在岛屿级视图会糊成一片，全部改成按缩放分级显示（标签 ≥9、告警点 ≥10）。
5. **`gen_doc_model.py` 的 `write_model()` 只写列名/类型**，字典、必填、列宽一律丢，所以设计书里的表要么接受「无字典的裸表」，要么像本次一样搬进 `model_e.py` 手写维护。
6. 重建后端流程不变：先停 8088 → `YH_BUILD=/d/guanzhou/yh_build4/backend bash tools/build_backend.sh` → 再起 java。`data.sql` 打进了 jar，改种子必须重建。

## 5. 可继续的方向

1. 「轨迹回放」目前每次最多取 2000 点，船舶多、跨度大时应改成后端按船 + 时间段查询（`shp/track` 支持 `collect_at_start/_end` 与 `ship_id`），并抽稀。
2. 围栏判定现在是浏览器端算的，只在页面打开时生效。若要真正 7×24 告警，应把 `scanAlarms` 的规则搬成后端定时任务（Spring `@Scheduled` + `shp_realtime_status` 变化事件）。
3. `shp_geofence` 的 `points` 用 TEXT 存 JSON，MySQL 8 侧可换 `GEOMETRY`（`POLYGON`/`LINESTRING`）+ `ST_Contains`/`ST_Distance`，索引与空间查询都会好很多。
4. 轨迹表按设计书"按日期分区"仍未做：MySQL 加 `PARTITION BY RANGE (TO_DAYS(collect_at))`，H2 不建分区。
5. 告警可加通知渠道（站内信/短信/大屏弹窗）与统计（按围栏/按类型/按船）图表。
