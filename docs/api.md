# 接口清单

统一返回结构：code=200 表示成功，data 为业务数据，msg 为提示；除登录、字典、公共统计外均需请求头 Authorization: Bearer token。

## 通用 CRUD 约定

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/{模块}/page?pageNum=1&pageSize=10 | 分页查询，返回 records/total/current/size/pages |
| GET | /api/{模块}/list | 不分页查询 |
| GET | /api/{模块}/{id} | 详情 |
| POST | /api/{模块} | 新增 |
| PUT | /api/{模块} | 修改（需带 id） |
| DELETE | /api/{模块}/{id} | 逻辑删除 |
| DELETE | /api/{模块}/batch | 批量删除 |

查询参数按字段名等值过滤；后缀 _like 模糊匹配，_start / _end 为区间起止。

## 业务模块

| 模块 | 中文名 | 接口前缀 | 主要过滤字段 |
| --- | --- | --- | --- |
| sys_user | 用户 | /api/sys/user | - |
| sys_role | 角色 | /api/sys/role | - |
| sys_dept | 单位/行政区划 | /api/sys/dept | - |
| sys_dict_type | 字典类型 | /api/sys/dict/type | - |
| sys_dict_data | 字典数据 | /api/sys/dict/data | - |
| sys_file | 附件 | /api/sys/file | - |
| biz_channel | 航道信息 | /api/base/channel | - |
| biz_beacon | 航标基础信息 | /api/base/beacon | - |
| biz_signal | 信号标志 | /api/base/signal | - |
| biz_vessel | 船舶信息 | /api/base/vessel | - |
| biz_anchorage | 锚地信息 | /api/base/anchorage | - |
| biz_regulation | 整治建筑物 | /api/base/regulation | - |
| biz_service_area | 水上服务区 | /api/base/service-area | - |
| biz_lock_area | 船闸管理区 | /api/base/lock-area | - |
| biz_maintain_record | 维护记录 | /api/base/maintain-record | - |
| hb_terminal | 航标终端 | /api/tele/terminal | - |
| hb_telemetry | 遥测数据 | /api/tele/data | - |
| hb_offline | 离线航标处理 | /api/tele/offline | - |
| hb_work_order | 航标动态管理 | /api/tele/work-order | - |
| hb_op_log | 运行统计 | /api/tele/op-log | - |
| plan_project_lib | 重点项目库 | /api/plan/project-lib | - |
| plan_project_lib_item | 项目库明细 | /api/plan/project-lib-item | - |
| plan_year_key | 当年重点项目库 | /api/plan/year-key | - |
| plan_budget | 例行资金预算 | /api/plan/budget | - |
| plan_patrol | 巡查维护计划 | /api/plan/patrol | - |
| plan_patrol_timed | 巡查定时计划 | /api/plan/patrol-timed | - |
| plan_file | 计划文件 | /api/plan/file | - |
| spec_project | 专项养护项目 | /api/spec/project | - |
| spec_project_node | 项目节点 | /api/spec/project-node | - |
| spec_project_month | 项目月度进展 | /api/spec/project-month | - |
| routine_project | 例行养护项目 | /api/routine/project | - |
| routine_month | 例行月度进展 | /api/routine/month | - |
| patrol_task | 巡查任务 | /api/routine/patrol-task | - |
| patrol_record | 巡查记录 | /api/routine/patrol-record | - |
| patrol_track | 巡查轨迹 | /api/routine/patrol-track | - |
| scale_plan | 航道养护计划尺度 | /api/scale/plan | - |
| scale_plan_detail | 计划尺度明细 | /api/scale/plan-detail | - |
| scale_actual | 航道实际维护尺度 | /api/scale/actual | - |
| scale_compare | 航道尺度对比分析 | /api/scale/compare | - |
| kb_doc | 养护资料库 | /api/kb/doc | - |
| kb_model | 行标博物馆 | /api/kb/model | - |
| em_plan | 应急预案 | /api/em/plan | - |
| em_task | 应急任务 | /api/em/task | - |
| em_spare | 备品库存 | /api/em/spare | - |
| em_spare_record | 备品出入库记录 | /api/em/spare-record | - |
| tech_check | 养护技术核查 | /api/check/record | - |
| report_custom | 自定义报表 | /api/report/custom | - |
| sys_user_role | 用户角色关联 | /api/sys/user-role | - |
| sys_permission | 权限资源 | /api/sys/permission | - |
| sys_role_permission | 角色权限关联 | /api/sys/role-permission | - |
| sys_operation_log | 操作审计日志 | /api/sys/operation-log | - |
| sys_approval_flow | 审批流程定义 | /api/sys/approval-flow | - |
| sys_approval_instance | 审批实例 | /api/sys/approval-instance | - |
| sys_approval_task | 审批节点任务 | /api/sys/approval-task | - |
| sys_notice | 公告通知 | /api/sys/notice | - |
| alm_alarm | 统一告警 | /api/alm/alarm | - |
| alm_disposal | 告警处置 | /api/alm/disposal | - |
| bcn_terminal_bind | 航标终端绑定 | /api/bcn/terminal-bind | - |
| bcn_terminal_alarm | 终端异常告警 | /api/bcn/terminal-alarm | - |
| bcn_beacon_alarm | 航标异常告警 | /api/bcn/beacon-alarm | - |
| bcn_beacon_shift_advice | 移标建议 | /api/bcn/beacon-shift-advice | - |
| bcn_beacon_replace | 航标更换 | /api/bcn/beacon-replace | - |
| bcn_beacon_change | 航标异动 | /api/bcn/beacon-change | - |
| bcn_beacon_waterdepth | 航标周边水深 | /api/bcn/beacon-waterdepth | - |
| bcn_beacon_material | 航标器材配置 | /api/bcn/beacon-material | - |
| shp_certificate | 船舶证书 | /api/shp/certificate | - |
| mon_station | 监测站点 | /api/mon/station | - |
| mon_station_metric | 站点监测要素 | /api/mon/station-metric | - |
| mon_observation | 监测观测数据 | /api/mon/observation | - |
| mon_data_supplement | 监测数据补录 | /api/mon/data-supplement | - |
| mon_data_quality | 监测数据质控 | /api/mon/data-quality | - |
| mon_device_runtime | 监测设备运行 | /api/mon/device-runtime | - |
| chn_segment | 航段 | /api/chn/segment | - |
| chn_scale_standard | 尺度标准 | /api/chn/scale-standard | - |
| chn_section | 航道断面 | /api/chn/section | - |
| chn_shoal | 浅点 | /api/chn/shoal | - |
| chn_scale_threshold | 尺度预警阈值 | /api/chn/scale-threshold | - |
| chn_guarantee_stat | 尺度保证率统计 | /api/chn/guarantee-stat | - |
| pln_plan_adjust | 计划审批调整 | /api/pln/plan-adjust | - |
| pln_task | 养护生产任务 | /api/pln/task | - |
| pln_schedule | 养护排班 | /api/pln/schedule | - |
| pln_task_dispatch | 任务指派执行 | /api/pln/task-dispatch | - |
| pln_progress | 养护工程进度 | /api/pln/progress | - |
| pln_conflict | 计划冲突检测 | /api/pln/conflict | - |
| ptl_issue | 巡查问题事件 | /api/ptl/issue | - |
| ptl_device | 巡查设备 | /api/ptl/device | - |
| ptl_route | 巡查路线 | /api/ptl/route | - |
| ptl_issue_kb | 巡查问题库 | /api/ptl/issue-kb | - |
| ptl_archive | 巡查成果归档 | /api/ptl/archive | - |
| ptl_report | 巡查报告 | /api/ptl/report | - |
| ptl_compare | 多期巡查对比 | /api/ptl/compare | - |
| mob_message | 消息中心 | /api/mob/message | - |
| mob_checkin | 移动端打卡 | /api/mob/checkin | - |
| mob_offline_sync | 离线同步日志 | /api/mob/offline-sync | - |
| mob_voice | 语音记录 | /api/mob/voice | - |
| mob_event_report | 移动端事件上报 | /api/mob/event-report | - |
| mob_route_plan | 巡查路径规划 | /api/mob/route-plan | - |
| mob_nearby_search | 周边设施检索 | /api/mob/nearby-search | - |
| mob_message_receiver | 消息接收 | /api/mob/message-receiver | - |
| rpt_evaluation | 计划执行考评 | /api/rpt/evaluation | - |
| rpt_template | 报模板 | /api/rpt/template | - |
| rpt_instance | 报实例 | /api/rpt/instance | - |
| rpt_plan_summary | 生产计划统计 | /api/rpt/plan-summary | - |
| rpt_plan_exec | 计划执行统计 | /api/rpt/plan-exec | - |
| rpt_beacon_status | 航标运行状态统计 | /api/rpt/beacon-status | - |
| rpt_beacon_static | 航标静态信息统计 | /api/rpt/beacon-static | - |
| rpt_beacon_change | 航标异动统计 | /api/rpt/beacon-change | - |
| rpt_beacon_material | 航标器材使用统计 | /api/rpt/beacon-material | - |
| rpt_terminal_online | 终端在线状态统计 | /api/rpt/terminal-online | - |
| rpt_hydro_series | 水文气象时序统计 | /api/rpt/hydro-series | - |
| rpt_ship_performance | 船舶运营绩效 | /api/rpt/ship-performance | - |
| rpt_metric_anomaly | 报异常指标解读 | /api/rpt/metric-anomaly | - |
| rpt_smart_suggest | 智能编制建议 | /api/rpt/smart-suggest | - |
| pub_scale_data | 养护尺度数据 | /api/pub/scale-data | - |
| pub_data_catalog | 尺度数据资源目录 | /api/pub/data-catalog | - |
| pub_edit_log | 尺度数据编辑日志 | /api/pub/edit-log | - |
| pub_update_policy | 数据更新策略 | /api/pub/update-policy | - |
| pub_release | 尺度发布记录 | /api/pub/release | - |
| pub_channel | 发布渠道配置 | /api/pub/channel | - |
| pub_push_log | 渠道推送日志 | /api/pub/push-log | - |
| pub_scale_alarm | 发布尺度报警 | /api/pub/scale-alarm | - |
| pub_external_sync | 外部平台汇聚 | /api/pub/external-sync | - |
| enav_feature | 航道空间要素 | /api/enav/feature | - |
| enav_chart | 电子航道图数据 | /api/enav/chart | - |
| enav_render_rule | 要素渲染规则 | /api/enav/render-rule | - |
| viz_scene | 可视化场景 | /api/viz/scene | - |
| viz_layer | 可视化图层 | /api/viz/layer | - |
| viz_query_log | 空间查询日志 | /api/viz/query-log | - |
| viz_compare | 历年变化对比 | /api/viz/compare | - |
| viz_metric_panel | 专题指标面板 | /api/viz/metric-panel | - |
| sil_survey_task | 水文测量任务 | /api/sil/survey-task | - |
| sil_forecast_result | 淤积预报结果 | /api/sil/forecast-result | - |
| sil_device | 回淤监测终端 | /api/sil/device | - |
| sil_device_maint | 回淤终端运维 | /api/sil/device-maint | - |
| sil_monitor_data | 回淤监测感知数据 | /api/sil/monitor-data | - |
| sil_data_quality | 回淤数据质控 | /api/sil/data-quality | - |
| sil_multisource | 多源测量数据汇聚 | /api/sil/multisource | - |
| sil_depth_compare | 水深变化对比 | /api/sil/depth-compare | - |
| sil_terrain_model | 水下地形重构 | /api/sil/terrain-model | - |
| sil_feature | 淤积特征提取 | /api/sil/feature | - |
| sil_model | 回淤分析模型 | /api/sil/model | - |
| sil_model_param | 模型率定参数 | /api/sil/model-param | - |
| sil_model_validation | 模型验证 | /api/sil/model-validation | - |
| sil_forecast_task | 淤积预报任务 | /api/sil/forecast-task | - |
| sil_period_stat | 周期性淤积统计 | /api/sil/period-stat | - |
| sil_depth_forecast | 航道水深预报 | /api/sil/depth-forecast | - |
| sil_threshold | 淤积预警阈值 | /api/sil/threshold | - |
| sil_alarm | 淤积预警 | /api/sil/alarm | - |
| sil_impact | 淤积影响范围 | /api/sil/impact | - |
| sil_forecast_compare | 预报实测对比 | /api/sil/forecast-compare | - |
| sil_alarm_disposal | 淤积预警处置 | /api/sil/alarm-disposal | - |
| sil_archive | 预报成果归档 | /api/sil/archive | - |
| sil_maint_timing | 养护时机推荐 | /api/sil/maint-timing | - |
| sil_dredge_priority | 疏浚优先级 | /api/sil/dredge-priority | - |
| sil_dredge_volume | 疏浚工程量 | /api/sil/dredge-volume | - |
| sil_maint_scheme | 养护方案建议 | /api/sil/maint-scheme | - |
| sil_multi_period | 多期淤积对比 | /api/sil/multi-period | - |
| sil_capacity | 尺度保障能力评估 | /api/sil/capacity | - |
| sil_resource | 养护资源配置建议 | /api/sil/resource | - |
| sil_typhoon | 台风后淤积评估 | /api/sil/typhoon | - |
| sil_cost_benefit | 降本增效评估 | /api/sil/cost-benefit | - |
| sil_decision_report | 回淤决策成果 | /api/sil/decision-report | - |
| int_system | 外部系统 | /api/intg/system | - |
| int_interface | 接口定义 | /api/intg/interface | - |
| int_sync_log | 数据交换日志 | /api/intg/sync-log | - |
| shp_position_terminal | 船舶定位终端 | /api/shp/position-terminal | - |
| shp_realtime_status | 船舶实时状态 | /api/shp/realtime-status | - |
| shp_track | 船舶轨迹 | /api/shp/track | - |
| shp_geofence | 电子围栏 | /api/shp/geofence | - |
| shp_geofence_alarm | 围栏告警 | /api/shp/geofence-alarm | - |
| mro_device | 船舶设备档案 | /api/mro/device | - |
| mro_hazard_kb | 安全隐患知识库 | /api/mro/hazard-kb | - |
| mro_check_tpl | 安全检查模板 | /api/mro/check-tpl | - |
| mro_safety_check | 安全检查单 | /api/mro/safety-check | - |
| mro_safety_check_item | 安全检查项 | /api/mro/safety-check-item | - |
| mro_maint_item | 维保项目配置 | /api/mro/maint-item | - |
| mro_maint_plan | 维保保养计划 | /api/mro/maint-plan | - |
| mro_energy | 船舶能耗记录 | /api/mro/energy | - |
| mro_energy_benchmark | 能耗标杆 | /api/mro/energy-benchmark | - |
| mro_dredge_efficiency | 挖泥作业统计 | /api/mro/dredge-efficiency | - |
| mro_tech_status_eval | 技术状态评估 | /api/mro/tech-status-eval | - |
| mro_spare_part_forecast | 备件消耗预测 | /api/mro/spare-part-forecast | - |
| mro_repair_forecast | 维修技改建议 | /api/mro/repair-forecast | - |
| mro_lifecycle | 机务全生命周期 | /api/mro/lifecycle | - |
| mro_fault | 故障记录 | /api/mro/fault | - |
| mat_category | 物资分类 | /api/mat/category | - |
| mat_material | 物资品规档案 | /api/mat/material | - |
| mat_batch | 物资批次 | /api/mat/batch | - |
| mat_instance | 物资实例身份码 | /api/mat/instance | - |
| mat_stock | 库存台账 | /api/mat/stock | - |
| mat_stock_flow | 库存流水 | /api/mat/stock-flow | - |
| mat_inbound | 物资入库单 | /api/mat/inbound | - |
| mat_purchase_apply | 采购申请单 | /api/mat/purchase-apply | - |
| mat_purchase_apply_item | 采购申请明细 | /api/mat/purchase-apply-item | - |
| mat_requisition | 领用申请单 | /api/mat/requisition | - |
| mat_requisition_item | 领用申请明细 | /api/mat/requisition-item | - |
| mat_requisition_audit | 领用审核留痕 | /api/mat/requisition-audit | - |
| mat_outbound | 物资出库单 | /api/mat/outbound | - |
| mat_consume_writeoff | 消耗核销单 | /api/mat/consume-writeoff | - |
| mat_inventory_check | 库存盘点单 | /api/mat/inventory-check | - |
| mat_inventory_check_item | 盘点明细 | /api/mat/inventory-check-item | - |
| mat_demand_forecast | 物资需求预测 | /api/mat/demand-forecast | - |
| mat_abnormal_usage | 异常领用线索 | /api/mat/abnormal-usage | - |
| mat_cost_stat | 物资成本统计 | /api/mat/cost-stat | - |
| mat_alert | 库存预警记录 | /api/mat/alert | - |

## 认证与字典

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | /api/auth/login | 登录，body 为 username/password，返回 token 与 user |
| GET | /api/auth/info | 当前用户、角色、权限 |
| POST | /api/auth/logout | 退出登录 |
| GET | /api/dict/all | 全部字典 |
| GET | /api/dict/list/{type} | 单个字典 |

## 统计与大屏

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/stat/dashboard | 养护大屏与首页指标 |
| GET | /api/stat/thematic/{type} | 专题图点位，type 取 project/beacon/patrol/scale/plan/else |
| GET | /api/stat/plan | 计划统计 |
| GET | /api/stat/emergency | 应急抢通统计 |