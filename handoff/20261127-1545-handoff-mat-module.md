# 养护物资管理板块 交接（2026-11-27 15:45）

需求文档：`D:/Trae/Trae-Work/海口养护系统/需求/养护物资管理PRD.md`
目标：新增与「基础数据管理」「航标遥控遥测」同级的功能板块，子页面覆盖 PRD 的对象模型与 9 个 P0 FR，**从数据库初始化开始**做。
做法沿用上一轮的机务板块（见 `handoff/20261127-1230-handoff-mro-module.md`）。

## 一、结论速览

- 新板块「养护物资管理」已在菜单第 3 位，含 1 个总览页 + 20 个子页面，分 4 个折叠文件夹。
- 新增/接管 20 张表（`mat_*`），201 → 205 表；种子 1201 行 INSERT；20 个接口全部可用。
- 页面深度：总览页 8 个 KPI + 6 张 echarts + 库存预警表；20 个子页面走通用增删改查（筛选 / 分页 / 导出 / 批量删除）。

## 二、关键发现（决定了做法）

`tools/model_d.py` 里**已经有 16 张 `mat_*` 表**，但 group 是设计书的「养护物资」，不在 `GROUP_ORDER` 里（菜单不可见），字段类型也按中文名猜错了（数量/金额被猜成 `str:128`、状态被猜成 `dec`）。所以同样用 `OVERRIDE_KEYS` 覆盖，再补 4 张 PRD 要求但设计书没有的表：`mat_batch`（批次）、`mat_instance`（单件身份码）、`mat_stock_flow`（库存流水）、`mat_alert`（库存预警）。

## 三、数据库与模型（产物）

`tools/model_g.py`（新建，约 400 行）：

- `OVERRIDE_KEYS`：16 张被覆盖的表 + 4 张新增；
- `GROUP = "养护物资管理"`，api 前缀全部 `mat/`；
- 20 个 MODULES，按 PRD 3.2 对象模型顺序：

| 分类 | 表 / api |
| --- | --- |
| 台账与库存 | `mat_category` 物资分类、`mat_material` 物资品规档案、`mat_batch` 批次、`mat_instance` 单件身份码、`mat_stock` 库存台账、`mat_stock_flow` 库存流水、`mat_inbound` 入库单 |
| 采购与领用 | `mat_purchase_apply` + `mat_purchase_apply_item`、`mat_requisition` + `mat_requisition_item` + `mat_requisition_audit` |
| 出库核销与盘点 | `mat_outbound`、`mat_consume_writeoff`、`mat_inventory_check` + `mat_inventory_check_item` |
| 预测、异常与成本 | `mat_demand_forecast`、`mat_abnormal_usage`、`mat_cost_stat`、`mat_alert` |

- 文件末尾 `DICTS` 39 个 `mat_*` 字典（值即中文标签）。

`tools/model.py` 改动：

- `_g = _load("model_g", "model_g.py")`；
- `_OVERRIDDEN = _e.OVERRIDE_KEYS | _f.OVERRIDE_KEYS | _g.OVERRIDE_KEYS`；
- `MODULES` 末尾 `+ _f.MODULES + _g.MODULES`；
- `GROUP_ORDER` 在「船舶智能机务管理」后插入「养护物资管理」（index=3）；
- 末尾 `DICTS.update(_g.DICTS)`。

校验：`MODULES` 205 条、无重复 key、20 条新组模块、字典无缺失。

## 四、种子数据

`tools/gen_seed.py` 里在 `    # 技术核查 / 报表` 之前插入约 700 行物资种子（该 marker 全文件唯一，便于定位）。

行数：category 23 / material 46 / batch 58 / instance 102 / stock 75 / stock_flow 92 / inbound 92 /
purchase_apply 24（+48 明细）/ requisition 60（+120 明细 +180 审核留痕）/ outbound 48 /
consume_writeoff 40 / inventory_check 6（+18 明细）/ demand_forecast 46 / abnormal_usage 18 /
cost_stat 92 / alert 13（合计 1201 行 INSERT，`data.sql` ≈ 3.17 MB）。

写种子时的口径（PRD 5.x 强制要求，别改坏）：

- `MAT_SPECS` 46 条品规元组 `(一级码, 二级码, 名称, 规格型号, 单位, 管理粒度, 有效期管理, ABC, 安全库存, 参考单价, 仓库, 生产厂家)`；
  仓库三种（海口 H / 秀英 X / 洋浦 Y），库位形如 `H-01-01`；
- 物资编码 = 一级分类码(2) + 二级分类码(2) + 流水(4)；批次码 = 物资编码 + yyyyMMdd + 3 位；单件身份码 = 物资编码 + 入库批次 + 4 位；
- 单据号 `WZ` + 类型码（`CG` 采购 / `CG-RK` 入库 / `LY` 领用 / `CK` 出库 / `HX` 核销 / `PD` 盘点）+ yyyyMMdd + 4 位；
- 账面单价 = 移动加权平均（种子里按 `ref*(0.94 + (i%5)*0.02)` 模拟），现存量/锁定量/可用量三件套一起写；
- 每品规第 2 张入库单是「期初入库」，避免被算进当期采购成本；
- `alert_flag`：可用量 < 安全库存×0.5 → 缺货；`expiry_manage=是` 且 `i%4==0` → 临期；否则正常；`mat_alert` 按该标识过滤生成；
- **所有单据日期必须落在过去**（PRD 要「近 30 天」口径）。第一版 `mdt(45 - i)` / `md(35 - i)` 在 i 大时会生成未来日期，出库金额趋势图出现未来尖峰，已改为循环偏移：
  `roff = (i * 5) % 48 + 2`（领用）、`ooff = (i * 7) % 31`（出库）、`woff = (i * 5) % 35`（核销），明细/审核留痕共用同一偏移。

校验：`python tools/check_seed.py` → `problems=0`；`python tools/gen_docs.py` → `docs ok 205`。

## 五、后端与接口

`python tools/gen.py` → `tables=205 java_files=820`，Java 落在
`backend/src/main/java/com/jsshyh/maintenance/module/mat/`（80 个文件），控制器 `@RequestMapping("/api/mat/xxx")` extends `BaseCrudController`。

重建 jar 与重启（与机务板块同样两个坑，别忘）：

```bash
YH_BUILD=/d/guanzhou/yh_build5/backend bash tools/build_backend.sh   # 不能直接 build 到 yh_build4，JVM 占着目录
cp backend/target/maintenance.jar /d/guanzhou/yh_build4/backend/target/maintenance.jar
powershell -NoProfile -Command "Stop-Process -Id <pid> -Force"        # taskkill //PID 不认
cd /d/guanzhou/yh_build4/backend/target
"D:/guanzhou/.tools/jdk-17.0.2/bin/java" -Djava.io.tmpdir=D:/guanzhou/yh_build4/tmp \
  -jar maintenance.jar --spring.profiles.active=dev                   # 不带 tmpdir 会报 Unable to create tempDir
```

实测 `/api/<api>/page?pageNum=1&pageSize=1` 的 total：category 23 / material 46 / batch 58 / instance 102 /
stock 75 / stock-flow 92 / inbound 92 / purchase-apply 24 / purchase-apply-item 48 / requisition 60 /
requisition-item 120 / requisition-audit 180 / outbound 48 / consume-writeoff 40 / inventory-check 6 /
inventory-check-item 18 / demand-forecast 46 / abnormal-usage 18 / cost-stat 92 / alert 13，与种子完全一致。

## 六、前端

- `frontend/src/config/menu.js`：`GROUP_ICONS` 加 `'养护物资管理': 'Box'`；`EXTRA` 加「物资总览」`/mat-overview`；`NEST` 加四个文件夹：
  台账与库存、采购与领用、出库核销与盘点、预测/异常与成本。
- `frontend/src/router/index.js`：加 `mat-overview` 路由。
- `frontend/src/views/MatOverviewView.vue`（新建，约 380 行）：8 个 KPI（品规数 / 库存账面金额 / 低于安全库存 / 预警待处理 /
  采购待审批 / 领用待审批 / 异常线索待核实 / 本期消耗成本）+ 6 张 echarts（库存金额分类占比、ABC 结构、出库金额趋势、
  仓库库存分布、采购申请状态、核销类型构成）+ 库存预警表。
- `frontend/src/config/modules.js` 由生成器产出，**禁手改**。列表列取 `list_cols`，1600px 下超过 8 列就会被「操作」列压掉，
  本轮把 `mat_stock`（去批次码）、`mat_purchase_apply`（去申请人）、`mat_cost_stat`（去一级分类）、
  `mat_inbound`（去供应商）裁到 8 列；改列请只改 `tools/model_g.py` 的 `list_cols` 再跑 `gen.py`。

## 七、截图

`_shots/mat-overview-full.png`（总览）、`mat_material.png`、`mat_stock.png`、`mat_requisition.png`、
`mat_purchase_apply.png`、`mat_outbound.png`、`mat_consume_writeoff.png`、`mat_inbound.png`、
`mat_cost_stat.png`、`mat_demand_forecast.png`、`mat_abnormal_usage.png`、`mat_alert.png`。

## 八、后续可做（PRD 里尚未落到页面行为的规则）

1. **状态机流转按钮**：采购 草稿→待初审→待复核→待终审→已批准→采购执行中→部分到货→已完成；领用 草稿→待资格审核→待用量校核→待审批→已批准→待出库→部分出库→已完成；出库 待出库/已出库/已签收/已作废（仅未签收可作废并回滚库存）；核销 草稿→待审核→待确认→已确认→已红冲；盘点 草稿→盘点中→待确认→已确认。当前页面只能改字段，没有流转约束。
2. **库存驱动校验**：库存只允许由入库/出库/核销/盘点单驱动，禁止直改 —— 需要 service 层拦截，现在仅靠种子数据体现。
3. **建议采购量自动计算**：`MAX(0, 预测 + 安全库存 − 可用 − 在途)`，现在是种子算好的静态值。
4. **预警触发**：缺货 / 临期（≤90/30/7 天）/ 过期入库实时拦截，现在是种子生成的静态记录。
5. **5.7 批量导入**（Excel 模板 → 校验 → 预览 → 导入 → 报告，失败行不写、记批次可回滚）。
6. **权限矩阵 8 角色**：成本类报表仅成本核算员与物资管理部门负责人及以上可见（4.3 节）。
