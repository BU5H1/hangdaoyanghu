# 船舶智能机务管理板块 交接（2026-11-27 12:30）

需求文档：`D:/Trae/Trae-Work/海口养护系统/需求/船舶智能机务管理PRD.md`
目标：新增与「基础数据管理」「航标遥控遥测」同级的功能板块，子页面覆盖 PRD 的对象模型与 9 个 P0 FR，**从数据库初始化开始**做。

## 一、结论速览

- 新板块「船舶智能机务管理」已在菜单第 2 位，含 1 个总览页 + 15 个子页面。
- 新增/接管 15 张表（`mro_*`），197 → 201 表；种子 1537 行；15 个接口全部可用。
- 页面深度：总览页 8 个 KPI + 6 张 echarts + 近期故障表；15 个子页面走通用增删改查（筛选 / 分页 / 导出 / 批量删除）。

## 二、关键发现（决定了做法）

`tools/model_d.py` 是设计书自动生成的，里面**已经有 11 张 `mro_*` 表**，但：

1. `group` 是设计书的「船舶机务」，**不在 `GROUP_ORDER` 里，所以菜单里根本看不到**；
2. 字段类型是按中文名猜的，错得很离谱：`total_items` 成 `str:128`、`running_time` 成 `datetime`、`efficiency_level` 成 `dec:6,2`、`related_biz_id` 成 `dec:10,7`、`fuel_consumption` 成 `str:128`。

所以采用 `model_e.py` 同款覆盖机制：**不新建重名表**，用 `OVERRIDE_KEYS` 把 11 张表的定义整个换掉，再补 4 张缺的表。

## 三、数据库与模型（产物）

`tools/model_f.py`（新建，约 470 行）：

- `OVERRIDE_KEYS`：11 张被覆盖的表；
- `GROUP = "船舶智能机务管理"`；
- 15 个 MODULES，api 前缀全部 `mro/`：
  `mro/device`、`mro/hazard-kb`、`mro/check-tpl`、`mro/safety-check`、`mro/safety-check-item`、
  `mro/dredge-efficiency`、`mro/tech-status-eval`、`mro/maint-item`、`mro/maint-plan`、
  `mro/spare-part-forecast`、`mro/lifecycle`、`mro/fault`、`mro/energy`、`mro/energy-benchmark`、`mro/repair-forecast`；
- 4 张新增表：`mro_device` 船舶设备档案、`mro_fault` 故障记录、`mro_check_tpl` 安全检查模板、`mro_maint_item` 维保项目配置；
- 文件末尾 `DICTS` 41 个 `mro_*` 字典（值即中文标签，前端不必二次映射）。

`tools/model.py` 改动：

- `_f = _load("model_f", "model_f.py")`；
- `_OVERRIDDEN = _e.OVERRIDE_KEYS | _f.OVERRIDE_KEYS`，`_d_mods` 按它过滤；
- `MODULES` 末尾 `+ _f.MODULES`；
- `GROUP_ORDER` 在「航标遥控遥测」后插入「船舶智能机务管理」（index=2）；
- 末尾 `DICTS.update(_f.DICTS)`。

校验：`MODULES` 201 条、无重复 key、新组 15 条、字典无缺失。

## 四、种子数据

`tools/gen_seed.py` 新增：

- 模块级常量 `MRO_NOW_DATE = date(2026, 11, 26)`、`MRO_NOW = datetime(2026, 11, 26, 16, 30)`、`md(i)`（往前 i 天的日期串）、`mdt(i, hour=9, minute=20)`；
- `build()` 里在「# 技术核查 / 报表」之前插入约 600 行机务种子。

行数：device 126 / hazard_kb 23 / check_tpl 6 / safety_check 60 / safety_check_item 240 / maint_item 84 /
maint_plan 168 / energy 168 / energy_benchmark 10 / dredge_efficiency 96 / tech_status_eval 42 /
spare_part_forecast 84 / repair_forecast 10 / lifecycle 336 / fault 84（合计 1537 行，`data.sql` ≈ 2.5 MB）。

写种子时踩过的点：

- `hazards` 每条是 8 元组 `(分类, 名称, 等级, 描述, 防范措施, 整改要求, 典型案例, 适用船型)`，判定标准由 `hz_judge` 按 4 个分类给模板；
- 船名/船型不要硬编码，`vvessels` 元素是 `id/name/no/unit/j`，船型要现取 `ts["biz_vessel"].rows[i].get("vessel_type")`；
- 挖泥统计按 12 天 × 白夜班生成，并在种子里就把指标算好：时间利用率/停工率/小时生产率/生产效率/船产率/单位能耗/成本/效率等级（能量口径 `fuel*1.224 + power*0.1229` kgce，成本 `fuel*7.35 + power*0.78`，生产率 ≥300 优 / ≥240 良 / ≥180 一般 / 否则偏低）；
- 金额字段都是**元**：购置 1200 万级、登记注册 3.6 万级、定期保养 1.2 万级、故障维修 800 元级 —— 上一版被 `guess()` 猜成 0.6 / 420，页面上很假，已改；
- 能耗标杆值按实际数据量级给（疏浚 `kgce/m³` 0.34 / 0.42，航行类 `L/n mile` 5.2–6.8），否则「对标指数」会全员 550% 超标。

校验：`python tools/check_seed.py` → `problems=0`；`python tools/gen_docs.py` → `docs ok 201`。

## 五、后端与接口

`python tools/gen.py` → `tables=201 java_files=804`，Java 落在
`backend/src/main/java/com/jsshyh/maintenance/module/mro/`（60 个文件），控制器 `@RequestMapping("/api/mro/xxx")` extends `BaseCrudController`。

重建 jar 与重启（**两个坑**）：

```bash
# 1) 不能直接用 yh_build4：JVM 正从该目录跑，mvn 会报 rm: cannot remove ... Device or resource busy
YH_BUILD=/d/guanzhou/yh_build5/backend bash tools/build_backend.sh
cp backend/target/maintenance.jar /d/guanzhou/yh_build4/backend/target/maintenance.jar

# 2) 停进程：taskkill //PID 不认（Invalid argument/option - '//PID'）
powershell -NoProfile -Command "Stop-Process -Id <pid> -Force"

# 3) 起服务必须带 tmpdir，否则 Spring 报 Unable to create tempDir（AppData\Local\Temp 无权限）
cd /d/guanzhou/yh_build4/backend/target
"D:/guanzhou/.tools/jdk-17.0.2/bin/java" -Djava.io.tmpdir=D:/guanzhou/yh_build4/tmp \
  -jar maintenance.jar --spring.profiles.active=dev
```

实测 `/api/<api>/page?pageNum=1&pageSize=1` 的 total：126 / 23 / 6 / 60 / 240 / 96 / 42 / 84 / 168 / 84 / 336 / 84 / 168 / 10 / 10，与种子完全一致。

## 六、前端

- `frontend/src/config/menu.js`：`GROUP_ICONS` 加 `'船舶智能机务管理': 'Ship'`；`EXTRA` 加「机务总览」`/mro-overview`；`NEST` 加四个文件夹：
  设备与生命周期（device / lifecycle / fault）、隐患与安全检查（hazard_kb / check_tpl / safety_check / safety_check_item）、
  维保与备件（maint_item / maint_plan / spare_part_forecast）、运行效能分析（dredge_efficiency / tech_status_eval / energy / energy_benchmark / repair_forecast）。
- `frontend/src/router/index.js`：加 `mro-overview` 路由。
- `frontend/src/views/MroOverviewView.vue`（新建，约 320 行）：8 个 KPI + 6 张 echarts（设备状态分布、隐患分类×风险等级、检查结论构成、维保计划状态、挖泥效率趋势、单位能耗对标指数）+ 近期故障表。
  对标指数写法：按作业类型取实际单耗（疏浚用 `energyTotal/workVolume` kgce/m³，航行类用 `fuelQty/voyageDistance` L/nm）除以标杆值算百分比，100% 画虚线，>100% 标红。
- `frontend/src/config/modules.js` 由生成器产出，**禁手改**。列表列取 `list_cols` 前 9 个，超宽会被「操作」列压掉，所以列表字段要挑关键的放前 9 位（本轮已把检查单的「状态」、挖泥的「效率等级」调度进可见区）。

## 七、截图

`_shots/mro-overview-full.png`（总览）、`mro_device.png`、`mro_dredge_efficiency.png`、
`mro_safety_check.png`、`mro_lifecycle.png`。

## 八、后续可做（PRD 里尚未落到页面行为的规则）

1. 检查单「结论可下调不可上调」、整改期限按风险等级自动算（高 3 天 / 中 7 天 / 低 15 天）、检查项逾期为叠加标记；
2. 维保计划按「周期 + 上次日期/运行时长」自动生成待执行、到期自动转已逾期；
3. 备件预测/技改建议的状态机（待确认→已采纳/已忽略/已过期）与人工确认留痕；
4. 5.7 批量导入（Excel 模板 → 校验 → 预览 → 导入 → 报告，失败行不写）；
5. 权限矩阵（船长只见本船）与费用字段的可见性控制。
