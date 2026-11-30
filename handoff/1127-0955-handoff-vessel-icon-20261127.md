# 交接：数据展示 · 船舶点位与图标优化（2026-11-27）

## 0. 一句话
「数据展示」页把船舶从圆点改成按航向旋转的船形图标、把 42 艘船位从陆地挪到可航水域、气泡补上「船舶类型」，并顺手解决了气泡被左上图例压住的问题。

## 1. 本次改动

### 1.1 船位回到可航水域（`tools/gen_seed.py`）
- `vcoord`（12 个市县船位锚点）全部换成港区/航道外侧的水域：
  海口 110.34,20.15 / 澄迈 110.05,20.10 / 临高 109.65,20.05 / 儋州 109.15,19.85 / 昌江 108.65,19.55 / 东方 108.55,19.15 / 乐东 108.60,18.40 / 三亚 109.35,18.18 / 文昌 110.95,19.45 / 琼海 110.75,19.10 / 徐闻 110.25,20.10 / 雷州 110.05,20.05。
- 泊位抖动 `0.01/0.008` → `0.006/0.005`；实时点偏移 `0.012/0.009` → `0.004/0.003`。
- 轨迹起点不再固定减 `0.05/0.03`，改为沿航向反推：`s_lng = lng - 0.022*sin(rad(course))`、`s_lat = lat - 0.022*cos(rad(course))`，摆动 `0.004/0.003` → `0.0015/0.001`。
- 校验脚本 `_tmp_check_anchor.py`（一次性）：对 `frontend/public/geo/{hainan,guangdong}.json` 做射线法点在多边形内判定——**和地图渲染用的是同一份概化海岸线**（该 GeoJSON 仅 104 点、海口一带边界外扩，不能拿真实海岸线当标准）。
- 结果：realtime 42 条、track 1176 条陆地命中均为 0；`data.sql bytes=1336257`，`check_seed.py` → `problems=0`，重建 jar 后生效。

### 1.2 卡通船形图标（`frontend/src/views/OneMapView.vue`）
- 新增 `vesselIcon(v)`：`L.divIcon` + `viewBox="0 0 32 32"` 卡通船 SVG——船舱（白色圆角矩形）+ 两扇舷窗（按航行状态着色）+ 黄色三角船旗 + 圆角船体（状态色填充、白描边、船体高光线），整体按 `course` 旋转；外层 `<span class="vessel-mk" style="--c:...;transform:rotate(<course>deg)">`。
- `vesselSize()` 按缩放档位给 22 / 28 / 32 px；`applyZoomVisibility()` 在 `zoomend` 里发现档位变化就 `renderVessels()` 重绘（`lastVesselSize` 去抖），全景不扎堆、近景看得清。
- `renderVessels()` 由 `L.circleMarker` 换成 `L.marker(..., { icon: vesselIcon(v), keyboard:false, zIndexOffset:100 })`，tooltip `offset:[0,-10]`。
- 新增 CSS `.vessel-icon{background:none;border:none}`、`.vessel-mk{display:block;transform-origin:50% 50%;filter:drop-shadow(0 2px 3px rgba(2,10,24,.55))}`。
- 效果：航标仍是圆点（按状态四色），船舶是带朝向的卡通船，二者不再混淆。

### 1.3 气泡新增「船舶类型」
- 不新增数据库列。前端 `const vesselTypeMap = ref({})` + `loadVesselTypes()`：`crud.list('base/vessel')` 拉全量，建 `id → vesselType` 映射；`onMounted` 的 `Promise.all([...])` 里加入该调用。
- `vesselHtml(v)` 在「船舶编码」行后插入「船舶类型」，值走 `typeLabel('vessel_type', vesselTypeMap.value[v.shipId])`。

### 1.4 气泡不再被图例压住
- 现象：点开左侧船位的气泡，气泡左边被左上角状态图例盖住 16 px。
- 根因：`.leaflet-map-pane` 本身就是 `.leaflet-pane`（`z-index:400`），形成堆叠上下文——把 `.leaflet-popup-pane` 提到 950 也没用，仍压不过同级的 `.status-legend`（500）。
- 改法：新增 `POPUP_OPTS`（`autoPan:true`、`autoPanPaddingTopLeft:[548,26]`、`autoPanPaddingBottomRight:[384,26]`），在 5 处 `bindPopup`（航标 :569、围栏 :610、围栏标签 :626、船舶 :674、告警 :696）统一展开。打开气泡时 Leaflet 会把地图平移到左侧图例（约 540 px）与右侧面板（约 380 px）之外，气泡完整可见。

### 1.5 满屏地图与按钮文案（同日二次调整）
- `frontend/src/layout/AppLayout.vue`：新增 `const flushPage = computed(() => route.path === '/onemap')`，面包屑 `<div class="crumb" v-if="!flushPage">` —— 一张图页不再显示顶部白条，地图直接从顶栏下方铺满；其它页面的面包屑与 `#crumb-actions`（船舶统计等 Teleport 入口）保持不变。
- `OneMapView.vue` 区域管控按钮：`画多边形围栏` → `自定义电子围栏`、`画航线走廊` → `自定义航线走廊`，删除 `看全部区域` 按钮及 `fitAllFences()` 函数。

### 1.6 底图换成 Leaflet 标准瓦片（Esri Dark Gray）
- `OneMapView.vue`：删掉 `AMAP_TILE`（高德 `webrd0{s}.is.autonavi.com`），改为
  - `const BASE_TILE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'`
  - 注记层 `Canvas/World_Dark_Gray_Reference`（透明底，`pane: 'shadowPane'`、`opacity: 0.9`），叠在底图上出地名。
- `.leaflet-tile-pane` 的反色滤镜 `invert(1) hue-rotate(185deg) ...` 删掉，改 `brightness(0.86) saturate(0.9)`（Esri 本来就暗，只需要压一点亮度）。
- 页脚 `map-tip` 改为「底图 © Esri · 航标 / 船舶 / 围栏数据来自本地种子数据」。
- 为什么不是 OSM / CARTO：本机实测 `tile.openstreetmap.org`、`basemaps.cartocdn.com` 均返回 000（不可达），CARTO 瓦片在浏览器里直接显示 `API KEY REQUIRED`；`server.arcgisonline.com` 返回 200 可直接用，故用 Esri。
- 顺带的好处：Esri 是 WGS84 瓦片，与种子船位、`frontend/public/geo/*.json` 省界同一坐标系（高德是 GCJ-02，之前有约 500 m 偏移）。
- 未动：围栏绘制、告警扫描、轨迹回放、气泡避让、图层开关等全部逻辑不变。

## 2. 验证
- 接口：`/api/shp/realtime-status/page` 42 条、`/api/shp/track/page` 1176 条，逐点在两个省 GeoJSON 内判定，陆地 0 条。
- 页面 probe：`.vessel-icon svg` 42 个；气泡文本含 `船舶编码 QZCB0001 / 船舶类型 港航管理船 / 航行状态 航行中 / 作业状态 在航作业 / 作业区域 琼州海峡 / 航速·航向 6 kn · 0° / 数据来源 AIS / 采集时间 2026-11-26 16:30:00`；`wrapRect.left` 由 498 → 764（气泡已移出图例区）。
- 截图：`_shots/onemap_vessel_icon.png`（满屏地图 + 卡通船形图标 + 完整气泡，Esri 底图）；缩放到 12 级后目检图标变大到 32px、Esri 路网与注记正常。
- 文档：`docs/README.md` 功能范围·数据展示条目、验证记录、截图表已同步。

## 3. 运行状态
- 后端 8088：`mkdir -p /d/guanzhou/yh_build4/tmp && export JAVA_HOME=D:/guanzhou/.tools/jdk-17.0.2 && cd /d/guanzhou/yh_build4/backend/target && "$JAVA_HOME/bin/java" -Djava.io.tmpdir=D:/guanzhou/yh_build4/tmp -jar maintenance.jar --spring.profiles.active=dev`
- 前端 5173：`export PATH="C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin:$PATH"; cd frontend && node ".../dependencies/pnpm/bin/pnpm.mjs" dev --host 127.0.0.1 --port 5173 --force`
- 账号 `admin / admin123`；H2 内存库，重启即回到种子态（8 围栏 / 9 告警 / 42 船）。

## 4. 坑
1. 改 `.vue` 后如果页面没变化，先确认 vite 是否在跑（`netstat -ano | grep ":5173" | grep LISTENING`），必要时 `--force` 重启；HMR 对 `<style>` 大段改动有时不刷新。
2. 改种子必须重建 jar（`data.sql` 打进 jar）：停 8088 → `YH_BUILD=/d/guanzhou/yh_build4/backend bash tools/build_backend.sh` → 重启 java。
3. 陆海判定别用真实海岸线：地图渲染的是 `frontend/public/geo/*.json` 概化多边形，判定脚本必须用同一份。
4. Popup 的 z-index 提不上去是 `.leaflet-map-pane` 自建堆叠上下文导致的，别再加 `z-index`，用 `autoPanPadding*` 避让。
5. `bindPopup` 的 `...POPUP_OPTS` 要放在 `className`/`minWidth` 之后展开，否则 `className` 被覆盖（`POPUP_OPTS` 里不带 className，顺序安全，但后续加字段时注意）。

## 5. 后续可做
- 轨迹回放也换成船形图标并按前进方向实时转向。
- 船舶类型改由后端 join（现在前端全量拉 `base/vessel` 一次，船只规模变大后可下推到接口）。
- 图标按 `vessel_type` 分船型（拖轮/疏浚船/巡逻艇不同轮廓），按 `work_status` 加角标（维修/封存）。
