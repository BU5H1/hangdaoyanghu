# 琼州海峡航道养护 - 数据库设计说明

> 本文档由 tools/gen_docs.py 依据 tools/model_a.py、model_b.py、model_c.py 自动生成，与 db/schema.sql（MySQL 8）同源。

## 1. 总体说明

| 项目 | 内容 |
| --- | --- |
| 数据库 | MySQL 8.0（开发环境用 H2 的 MySQL 兼容模式自动建库） |
| 库名 | jsshyh_maintenance |
| 字符集 | utf8mb4 / utf8mb4_general_ci |
| 表数量 | 205 张 |
| 字段数量 | 2308 个业务字段 |
| 主键 | 所有业务表统一 id BIGINT AUTO_INCREMENT |
| 公共字段 | create_time、update_time、del_flag（0 正常 / 1 删除，逻辑删除） |
| 组织机构 | 多数业务表带 unit_id（管理单位）与 unit_name（冗余名称，便于列表展示） |

## 2. 表分组

| 业务域 | 表数量 | 表清单 |
| --- | --- | --- |
| 系统 | 6 | sys_user、sys_role、sys_dept、sys_dict_type、sys_dict_data、sys_file |
| 基础数据管理 | 14 | biz_channel、biz_beacon、biz_signal、biz_vessel、biz_anchorage、biz_regulation、biz_service_area、biz_lock_area、biz_maintain_record、shp_position_terminal、shp_realtime_status、shp_track、shp_geofence、shp_geofence_alarm |
| 航标遥控遥测 | 5 | hb_terminal、hb_telemetry、hb_offline、hb_work_order、hb_op_log |
| 养护计划管理 | 7 | plan_project_lib、plan_project_lib_item、plan_year_key、plan_budget、plan_patrol、plan_patrol_timed、plan_file |
| 专项养护管理 | 3 | spec_project、spec_project_node、spec_project_month |
| 例行养护管理 | 5 | routine_project、routine_month、patrol_task、patrol_record、patrol_track |
| 航道养护尺度管理 | 4 | scale_plan、scale_plan_detail、scale_actual、scale_compare |
| 养护知识库 | 2 | kb_doc、kb_model |
| 应急抢通 | 4 | em_plan、em_task、em_spare、em_spare_record |
| 养护技术核查 | 1 | tech_check |
| 统计分析 | 1 | report_custom |
| 系统支撑 | 8 | sys_user_role、sys_permission、sys_role_permission、sys_operation_log、sys_approval_flow、sys_approval_instance、sys_approval_task、sys_notice |
| 告警处置 | 2 | alm_alarm、alm_disposal |
| 航标管理 | 8 | bcn_terminal_bind、bcn_terminal_alarm、bcn_beacon_alarm、bcn_beacon_shift_advice、bcn_beacon_replace、bcn_beacon_change、bcn_beacon_waterdepth、bcn_beacon_material |
| 工作船舶 | 1 | shp_certificate |
| 监测站点 | 6 | mon_station、mon_station_metric、mon_observation、mon_data_supplement、mon_data_quality、mon_device_runtime |
| 航道尺度 | 6 | chn_segment、chn_scale_standard、chn_section、chn_shoal、chn_scale_threshold、chn_guarantee_stat |
| 养护计划 | 6 | pln_plan_adjust、pln_task、pln_schedule、pln_task_dispatch、pln_progress、pln_conflict |
| 巡查管理 | 7 | ptl_issue、ptl_device、ptl_route、ptl_issue_kb、ptl_archive、ptl_report、ptl_compare |
| 移动巡查 | 8 | mob_message、mob_checkin、mob_offline_sync、mob_voice、mob_event_report、mob_route_plan、mob_nearby_search、mob_message_receiver |
| 报表统计 | 14 | rpt_evaluation、rpt_template、rpt_instance、rpt_plan_summary、rpt_plan_exec、rpt_beacon_status、rpt_beacon_static、rpt_beacon_change、rpt_beacon_material、rpt_terminal_online、rpt_hydro_series、rpt_ship_performance、rpt_metric_anomaly、rpt_smart_suggest |
| 尺度发布 | 9 | pub_scale_data、pub_data_catalog、pub_edit_log、pub_update_policy、pub_release、pub_channel、pub_push_log、pub_scale_alarm、pub_external_sync |
| 一张图与电子航道图 | 8 | enav_feature、enav_chart、enav_render_rule、viz_scene、viz_layer、viz_query_log、viz_compare、viz_metric_panel |
| 人工航道回淤分析 | 32 | sil_survey_task、sil_forecast_result、sil_device、sil_device_maint、sil_monitor_data、sil_data_quality、sil_multisource、sil_depth_compare、sil_terrain_model、sil_feature、sil_model、sil_model_param、sil_model_validation、sil_forecast_task、sil_period_stat、sil_depth_forecast、sil_threshold、sil_alarm、sil_impact、sil_forecast_compare、sil_alarm_disposal、sil_archive、sil_maint_timing、sil_dredge_priority、sil_dredge_volume、sil_maint_scheme、sil_multi_period、sil_capacity、sil_resource、sil_typhoon、sil_cost_benefit、sil_decision_report |
| 接口集成 | 3 | int_system、int_interface、int_sync_log |
| 船舶智能机务管理 | 15 | mro_device、mro_hazard_kb、mro_check_tpl、mro_safety_check、mro_safety_check_item、mro_maint_item、mro_maint_plan、mro_energy、mro_energy_benchmark、mro_dredge_efficiency、mro_tech_status_eval、mro_spare_part_forecast、mro_repair_forecast、mro_lifecycle、mro_fault |
| 养护物资管理 | 20 | mat_category、mat_material、mat_batch、mat_instance、mat_stock、mat_stock_flow、mat_inbound、mat_purchase_apply、mat_purchase_apply_item、mat_requisition、mat_requisition_item、mat_requisition_audit、mat_outbound、mat_consume_writeoff、mat_inventory_check、mat_inventory_check_item、mat_demand_forecast、mat_abnormal_usage、mat_cost_stat、mat_alert |

## 3. 表结构明细

### 3.1 系统

#### sys_user 用户

接口前缀：/api/sys/user

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| username | VARCHAR(50) | 用户名 |  |
| password | VARCHAR(100) | 密码 |  |
| nick_name | VARCHAR(50) | 姓名 |  |
| real_name | VARCHAR(50) | 真实姓名 |  |
| dept_id | BIGINT | 所属单位 |  |
| dept_name | VARCHAR(100) | 单位名称 |  |
| phone | VARCHAR(20) | 手机号 |  |
| email | VARCHAR(100) | 邮箱 |  |
| avatar | VARCHAR(255) | 头像 |  |
| status | VARCHAR(20) | 状态 | 字典 sys_status |
| last_login_time | DATETIME | 最后登录时间 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_role 角色

接口前缀：/api/sys/role

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| role_name | VARCHAR(50) | 角色名称 |  |
| role_key | VARCHAR(50) | 权限字符 |  |
| sort | INT | 排序 |  |
| status | VARCHAR(20) | 状态 | 字典 sys_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_dept 单位/行政区划

接口前缀：/api/sys/dept

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| parent_id | BIGINT | 上级 |  |
| dept_name | VARCHAR(100) | 单位名称 |  |
| ancestors | VARCHAR(255) | 祖级列表 |  |
| sort | INT | 排序 |  |
| leader | VARCHAR(50) | 负责人 |  |
| phone | VARCHAR(20) | 联系电话 |  |
| level_type | VARCHAR(20) | 层级 |  |
| status | VARCHAR(20) | 状态 | 字典 sys_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_dict_type 字典类型

接口前缀：/api/sys/dict/type

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| dict_name | VARCHAR(100) | 字典名称 |  |
| dict_type | VARCHAR(100) | 字典类型 |  |
| status | VARCHAR(20) | 状态 | 字典 sys_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_dict_data 字典数据

接口前缀：/api/sys/dict/data

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| dict_type | VARCHAR(100) | 字典类型 |  |
| dict_label | VARCHAR(100) | 字典标签 |  |
| dict_value | VARCHAR(100) | 字典值 |  |
| sort | INT | 排序 |  |
| tag_type | VARCHAR(20) | 标签样式 |  |
| status | VARCHAR(20) | 状态 | 字典 sys_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_file 附件

接口前缀：/api/sys/file

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| file_name | VARCHAR(255) | 存储名称 |  |
| original_name | VARCHAR(255) | 原始名称 |  |
| file_path | VARCHAR(500) | 存储路径 |  |
| file_size | BIGINT | 大小(字节) |  |
| file_type | VARCHAR(50) | 类型 |  |
| biz_type | VARCHAR(50) | 业务类型 |  |
| biz_id | BIGINT | 业务ID |  |
| upload_by | VARCHAR(50) | 上传人 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.2 基础数据管理

#### biz_channel 航道信息

接口前缀：/api/base/channel

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| city_unit | VARCHAR(100) | 市级单位 |  |
| county_unit | VARCHAR(100) | 县级单位 |  |
| name | VARCHAR(100) | 航道名称 |  |
| code | VARCHAR(50) | 航道编码 |  |
| channel_type | VARCHAR(50) | 航道类型 | 字典 channel_type |
| level_now | VARCHAR(20) | 航道现状等级 | 字典 channel_level |
| level_plan | VARCHAR(20) | 航道规划等级 | 字典 channel_level |
| total_mileage | DECIMAL(10,2) | 航道总里程(km) |  |
| surface_width | DECIMAL(10,2) | 航道面宽(m) |  |
| bottom_width | DECIMAL(10,2) | 航道底宽(m) |  |
| min_nav_water_level | DECIMAL(10,2) | 最低通航水位(m) |  |
| max_nav_water_level | DECIMAL(10,2) | 最高通航水位(m) |  |
| start_point | VARCHAR(100) | 航道起点 |  |
| end_point | VARCHAR(100) | 航道终点 |  |
| cross_province | VARCHAR(10) | 是否跨省 | 字典 yes_no |
| through_cities | VARCHAR(255) | 途经城市 |  |
| lng | DECIMAL(11,6) | 经度 |  |
| lat | DECIMAL(11,6) | 纬度 |  |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### biz_beacon 航标基础信息

接口前缀：/api/base/beacon

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| beacon_no | VARCHAR(50) | 航标编号 |  |
| name | VARCHAR(100) | 航标名称 |  |
| marker_class | VARCHAR(20) | 标志大类 | 字典 beacon_class |
| channel_name | VARCHAR(100) | 航道名称 |  |
| section_name | VARCHAR(100) | 所属航段名称 |  |
| channel_type | VARCHAR(20) | 航道类型 | 字典 channel_type |
| bank | VARCHAR(10) | 岸别 | 字典 bank_side |
| category | VARCHAR(50) | 航标分类 | 字典 beacon_category |
| beacon_type | VARCHAR(50) | 航标类型 | 字典 beacon_type |
| mileage | VARCHAR(50) | 里程桩号 |  |
| maintain_unit | VARCHAR(100) | 维护单位 |  |
| district | VARCHAR(50) | 所在行政区划 |  |
| ownership | VARCHAR(20) | 航标权属 | 字典 beacon_ownership |
| establish_date | DATE | 设标时间 |  |
| rebuild_date | DATE | 最近改造时间 |  |
| has_telemetry | VARCHAR(2) | 是否配置遥测装置 | 字典 yes_no |
| telemetry_no | VARCHAR(50) | 航标遥测号码 |  |
| structure | VARCHAR(50) | 标志结构 | 字典 beacon_structure |
| is_special | VARCHAR(2) | 是否专用标 | 字典 yes_no |
| is_night | VARCHAR(2) | 是否昼夜标 | 字典 yes_no |
| light_quality | VARCHAR(50) | 灯质 | 字典 light_quality |
| light_color | VARCHAR(20) | 灯质颜色 |  |
| light_range | DECIMAL(5,1) | 射程(海里) |  |
| light_period | VARCHAR(50) | 闪光周期(s) |  |
| vendor | VARCHAR(100) | 终端厂商 |  |
| lng | DECIMAL(11,6) | 经度 |  |
| lat | DECIMAL(11,6) | 纬度 |  |
| image_url | VARCHAR(255) | 航标图片 |  |
| status | VARCHAR(20) | 状态 | 字典 beacon_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### biz_signal 信号标志

接口前缀：/api/base/signal

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(100) | 信号标志名称 |  |
| channel_name | VARCHAR(100) | 航道名称 |  |
| section_name | VARCHAR(100) | 所属航段名称 |  |
| bank | VARCHAR(10) | 岸别 | 字典 bank_side |
| signal_type | VARCHAR(50) | 信号标志类型 | 字典 signal_type |
| mileage | VARCHAR(50) | 里程桩号 |  |
| lng | DECIMAL(11,6) | 经度 |  |
| lat | DECIMAL(11,6) | 纬度 |  |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### biz_vessel 船舶信息

接口前缀：/api/base/vessel

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理权属单位 |  |
| name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶唯一编码 |  |
| vessel_type | VARCHAR(50) | 船舶种类 | 字典 vessel_type |
| work_status | VARCHAR(20) | 作业状态 | 字典 vessel_work_status |
| sailing_area | VARCHAR(30) | 航行区域 | 字典 vessel_area |
| length | DECIMAL(8,2) | 总长(m) |  |
| width | DECIMAL(8,2) | 船宽(m) |  |
| depth | DECIMAL(8,2) | 型深(m) |  |
| draft | DECIMAL(8,2) | 平均吃水(m) |  |
| displacement | DECIMAL(10,2) | 排水量(t) |  |
| gross_tonnage | DECIMAL(10,2) | 总吨位(t) |  |
| speed | DECIMAL(6,2) | 航速(kn) |  |
| crew | INT | 定员(人) |  |
| hull_material | VARCHAR(50) | 船质 |  |
| build_unit | VARCHAR(100) | 建造单位(出厂厂家) |  |
| factory_date | DATE | 建造年月 |  |
| work_capacity | VARCHAR(100) | 作业能力 |  |
| maintain_unit | VARCHAR(100) | 维护责任主体 |  |
| berth_base | VARCHAR(100) | 停靠基地 |  |
| maintenance_cycle | VARCHAR(10) | 维保周期 | 字典 vessel_cycle |
| energy_level | VARCHAR(10) | 能耗等级 | 字典 vessel_energy |
| cert_no | VARCHAR(50) | 证书编号 |  |
| cert_expire | DATE | 证书有效期 |  |
| cert_status | VARCHAR(20) | 证书状态 | 字典 vessel_cert_status |
| engine_model | VARCHAR(50) | 主机型号 |  |
| engine_count | INT | 主机台数 |  |
| engine_power | DECIMAL(8,2) | 主机功率(kW) |  |
| engine_speed | INT | 主机转速(r/min) |  |
| engine_maker | VARCHAR(100) | 主机制造单位 |  |
| shaft_generator_power | DECIMAL(8,2) | 轴带发电机功率(kW) |  |
| shaft_generator_count | INT | 轴带发电机台数 |  |
| use_unit | VARCHAR(100) | 使用单位 |  |
| image_url | VARCHAR(200) | 图片 |  |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| lng | DECIMAL(11,6) | 经度 |  |
| lat | DECIMAL(11,6) | 纬度 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### biz_anchorage 锚地信息

接口前缀：/api/base/anchorage

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(100) | 锚地名称 |  |
| district | VARCHAR(50) | 所在行政区划 |  |
| channel_name | VARCHAR(100) | 所属航道名称 |  |
| section_name | VARCHAR(100) | 所属航段名称 |  |
| channel_type | VARCHAR(50) | 航道类型 | 字典 channel_type |
| bank | VARCHAR(10) | 岸别 | 字典 bank_side |
| anchorage_type | VARCHAR(50) | 锚地类型 | 字典 anchorage_type |
| structure | VARCHAR(50) | 结构型式 |  |
| berth_count | INT | 泊位个数 |  |
| shoreline_length | DECIMAL(10,2) | 岸线长度(m) |  |
| area | DECIMAL(10,2) | 锚地面积(万㎡) |  |
| water_depth | DECIMAL(8,2) | 水深(m) |  |
| lng | DECIMAL(11,6) | 经度 |  |
| lat | DECIMAL(11,6) | 纬度 |  |
| image_url | VARCHAR(255) | 图片 |  |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| remark | VARCHAR(500) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### biz_regulation 整治建筑物

接口前缀：/api/base/regulation

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| build_type | VARCHAR(50) | 整治建筑物类型 | 字典 regulation_type |
| name | VARCHAR(100) | 整治建筑物名称 |  |
| district | VARCHAR(50) | 所在行政区划 |  |
| channel_name | VARCHAR(100) | 所属航道名称 |  |
| section_name | VARCHAR(100) | 所属航段名称 |  |
| channel_type | VARCHAR(50) | 航道类型 | 字典 channel_type |
| tech_level | VARCHAR(20) | 航段现状技术等级 | 字典 channel_level |
| tech_category | VARCHAR(50) | 技术状况分类 |  |
| bank | VARCHAR(10) | 标志岸别 | 字典 bank_side |
| shoreline_length | DECIMAL(10,2) | 岸线长度(m) |  |
| build_date | DATE | 建成时间 |  |
| design_top_elevation | DECIMAL(8,2) | 设计顶标高(m) |  |
| design_bottom_elevation | DECIMAL(8,2) | 设计底标高(m) |  |
| structure_nature | VARCHAR(50) | 建筑结构性质 |  |
| structure_form | VARCHAR(50) | 建筑结构形式 |  |
| lng | DECIMAL(11,6) | 经度 |  |
| lat | DECIMAL(11,6) | 纬度 |  |
| image_url | VARCHAR(255) | 图片 |  |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| remark | VARCHAR(500) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### biz_service_area 水上服务区

接口前缀：/api/base/service-area

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(100) | 水上服务区名称 |  |
| district | VARCHAR(50) | 所在行政区划 |  |
| channel_name | VARCHAR(100) | 所属航道名称 |  |
| section_name | VARCHAR(100) | 所属航段名称 |  |
| channel_type | VARCHAR(20) | 航道类型 | 字典 channel_type |
| bank | VARCHAR(10) | 岸别 | 字典 bank_side |
| service_type | VARCHAR(50) | 服务区类型 | 字典 service_area_type |
| service_function | VARCHAR(100) | 服务功能 |  |
| berth_count | INT | 泊位数 |  |
| shoreline_length | DECIMAL(10,2) | 岸线长度(m) |  |
| lng | DECIMAL(11,6) | 经度 |  |
| lat | DECIMAL(11,6) | 纬度 |  |
| image_url | VARCHAR(255) | 图片 |  |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### biz_lock_area 船闸管理区

接口前缀：/api/base/lock-area

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(100) | 船闸管理区名称 |  |
| channel_name | VARCHAR(100) | 所属航道名称 |  |
| lock_type | VARCHAR(50) | 船闸类型 | 字典 lock_type |
| lock_count | INT | 闸室数量 |  |
| lock_level | VARCHAR(20) | 船闸等级 | 字典 channel_level |
| year_throughput | DECIMAL(12,2) | 年通过量(万t) |  |
| manage_unit | VARCHAR(100) | 管理单位 |  |
| lng | DECIMAL(11,6) | 经度 |  |
| lat | DECIMAL(11,6) | 纬度 |  |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### biz_maintain_record 维护记录

接口前缀：/api/base/maintain-record

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 维护单位 |  |
| object_type | VARCHAR(50) | 对象类型 |  |
| object_id | BIGINT | 对象ID |  |
| object_name | VARCHAR(100) | 对象名称 |  |
| record_name | VARCHAR(100) | 维护记录名称 |  |
| maintain_date | DATE | 维护日期 |  |
| cost | DECIMAL(12,2) | 经费(元) |  |
| content | VARCHAR(255) | 维护内容 |  |
| file_id | BIGINT | 附件 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### shp_position_terminal 船舶定位终端

接口前缀：/api/shp/position-terminal

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| terminal_no | VARCHAR(50) | 终端编号 |  |
| terminal_type | VARCHAR(20) | 终端类型 | 字典 pos_terminal_type |
| ship_id | BIGINT | 所属船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶唯一编码 |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| vendor | VARCHAR(100) | 终端厂商 |  |
| device_model | VARCHAR(50) | 设备型号 |  |
| comm_mode | VARCHAR(20) | 通信方式 | 字典 pos_comm_mode |
| card_no | VARCHAR(50) | SIM/北斗卡号 |  |
| install_date | DATE | 安装日期 |  |
| install_pos | VARCHAR(100) | 安装位置 |  |
| report_interval | INT | 上报间隔(s) |  |
| last_heartbeat | DATETIME | 最后心跳时间 |  |
| run_status | VARCHAR(20) | 运行状态 | 字典 pos_run_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### shp_realtime_status 船舶实时状态

接口前缀：/api/shp/realtime-status

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶唯一编码 |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| terminal_no | VARCHAR(50) | 定位终端编号 |  |
| collect_at | DATETIME | 采集时间 |  |
| lon | DECIMAL(10,6) | 经度 |  |
| lat | DECIMAL(10,6) | 纬度 |  |
| geom | VARCHAR(60) | 坐标串(经度,纬度) |  |
| speed | DECIMAL(6,2) | 航速(kn) |  |
| course | DECIMAL(6,1) | 航向(°) |  |
| heading | DECIMAL(6,1) | 船艏向(°) |  |
| nav_status | VARCHAR(20) | 航行状态 | 字典 ship_nav_status |
| work_status | VARCHAR(20) | 作业状态 | 字典 vessel_work_status |
| work_area | VARCHAR(30) | 作业区域 | 字典 vessel_area |
| current_task_id | BIGINT | 当前任务ID |  |
| current_task | VARCHAR(100) | 当前任务 |  |
| data_source | VARCHAR(20) | 数据来源 | 字典 pos_source |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### shp_track 船舶轨迹

接口前缀：/api/shp/track

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶唯一编码 |  |
| terminal_no | VARCHAR(50) | 定位终端编号 |  |
| collect_at | DATETIME | 采集时间 |  |
| lon | DECIMAL(10,6) | 经度 |  |
| lat | DECIMAL(10,6) | 纬度 |  |
| geom | VARCHAR(60) | 坐标串(经度,纬度) |  |
| speed | DECIMAL(6,2) | 航速(kn) |  |
| course | DECIMAL(6,1) | 航向(°) |  |
| heading | DECIMAL(6,1) | 船艏向(°) |  |
| nav_status | VARCHAR(20) | 航行状态 | 字典 ship_nav_status |
| work_area | VARCHAR(30) | 作业区域 | 字典 vessel_area |
| data_source | VARCHAR(20) | 数据来源 | 字典 pos_source |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### shp_geofence 电子围栏

接口前缀：/api/shp/geofence

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| fence_no | VARCHAR(50) | 围栏编号 |  |
| name | VARCHAR(100) | 围栏名称 |  |
| fence_type | VARCHAR(20) | 围栏类型 | 字典 fence_type |
| shape | VARCHAR(20) | 区域形状 | 字典 fence_shape |
| rule_mode | VARCHAR(20) | 管控规则 | 字典 fence_rule |
| work_area | VARCHAR(30) | 作业区域 | 字典 vessel_area |
| points | VARCHAR(255) | 区域顶点(JSON) |  |
| center_lng | DECIMAL(10,6) | 中心经度 |  |
| center_lat | DECIMAL(10,6) | 中心纬度 |  |
| corridor_m | INT | 走廊半宽(m) |  |
| area_sqkm | DECIMAL(10,3) | 区域面积(km²) |  |
| alert_level | VARCHAR(20) | 告警等级 | 字典 alarm_level |
| valid_from | DATE | 生效日期 |  |
| valid_to | DATE | 失效日期 |  |
| status | VARCHAR(20) | 状态 | 字典 fence_status |
| unit_name | VARCHAR(100) | 管理单位 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### shp_geofence_alarm 围栏告警

接口前缀：/api/shp/geofence-alarm

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| alarm_no | VARCHAR(50) | 告警编号 |  |
| fence_id | BIGINT | 围栏ID |  |
| fence_name | VARCHAR(100) | 围栏名称 |  |
| fence_type | VARCHAR(20) | 围栏类型 | 字典 fence_type |
| alarm_type | VARCHAR(20) | 告警类型 | 字典 alarm_type |
| alarm_level | VARCHAR(20) | 告警等级 | 字典 alarm_level |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| alarm_time | DATETIME | 告警时间 |  |
| lon | DECIMAL(10,6) | 经度 |  |
| lat | DECIMAL(10,6) | 纬度 |  |
| distance_m | DECIMAL(8,1) | 偏离/越界距离(m) |  |
| speed | DECIMAL(6,2) | 航速(kn) |  |
| work_area | VARCHAR(30) | 作业区域 | 字典 vessel_area |
| status | VARCHAR(20) | 处置状态 | 字典 alarm_handle_status |
| handler | VARCHAR(50) | 处置人 |  |
| handle_time | DATETIME | 处置时间 |  |
| handle_remark | VARCHAR(255) | 处置说明 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.3 航标遥控遥测

#### hb_terminal 航标终端

接口前缀：/api/tele/terminal

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| telemetry_no | VARCHAR(50) | 遥测号 |  |
| vendor | VARCHAR(100) | 终端厂商 |  |
| sim_no | VARCHAR(50) | SIM卡号 |  |
| beacon_id | BIGINT | 航标ID |  |
| beacon_name | VARCHAR(100) | 航标名称 |  |
| bind_time | DATETIME | 绑定时间 |  |
| last_report_time | DATETIME | 最后上报时间 |  |
| status | VARCHAR(20) | 状态 | 字典 terminal_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### hb_telemetry 遥测数据

接口前缀：/api/tele/data

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| terminal_id | BIGINT | 终端ID |  |
| telemetry_no | VARCHAR(50) | 遥测号 |  |
| report_time | DATETIME | 上报时间 |  |
| voltage | DECIMAL(8,2) | 电压(V) |  |
| current | DECIMAL(8,2) | 电流(A) |  |
| work_status | VARCHAR(20) | 工作状态 |  |
| lng | DECIMAL(11,6) | 经度 |  |
| lat | DECIMAL(11,6) | 纬度 |  |
| offset_value | DECIMAL(8,2) | 偏移量(m) |  |
| signal | INT | 信号强度 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### hb_offline 离线航标处理

接口前缀：/api/tele/offline

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| terminal_no | VARCHAR(50) | 终端序列号 |  |
| beacon_name | VARCHAR(100) | 航标名称 |  |
| channel_name | VARCHAR(100) | 所属航道 |  |
| category | VARCHAR(50) | 航标分类 | 字典 beacon_category |
| beacon_type | VARCHAR(50) | 航标类型 | 字典 beacon_type |
| last_report_time | DATETIME | 最后上报时间 |  |
| district | VARCHAR(50) | 行政区划 |  |
| vendor | VARCHAR(100) | 终端厂商 |  |
| handle_status | VARCHAR(20) | 处理情况 | 字典 handle_status |
| handle_date | DATE | 处理日期 |  |
| handle_result | VARCHAR(255) | 处理结果 |  |
| handle_user | VARCHAR(50) | 处理人 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### hb_work_order 航标动态管理

接口前缀：/api/tele/work-order

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| code | VARCHAR(50) | 工单编号 |  |
| name | VARCHAR(100) | 工单名称 |  |
| category | VARCHAR(50) | 工单类别 | 字典 work_order_category |
| beacon_id | BIGINT | 航标ID |  |
| beacon_name | VARCHAR(100) | 航标名称 |  |
| status | VARCHAR(20) | 工单状态 | 字典 work_order_status |
| content | VARCHAR(255) | 工单内容 |  |
| creator | VARCHAR(50) | 创建人 |  |
| submit_time | DATETIME | 提交时间 |  |
| finish_time | DATETIME | 完成时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### hb_op_log 运行统计

接口前缀：/api/tele/op-log

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_name | VARCHAR(100) | 养护单位 |  |
| month_maintain | INT | 当月养护 |  |
| last_month_maintain | INT | 上月养护 |  |
| year_maintain | INT | 年度养护 |  |
| account | VARCHAR(50) | 账号 |  |
| user_name | VARCHAR(50) | 姓名 |  |
| status | VARCHAR(20) | 状态 |  |
| ip | VARCHAR(50) | IP |  |
| content | VARCHAR(255) | 日志信息 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.4 养护计划管理

#### plan_project_lib 重点项目库

接口前缀：/api/plan/project-lib

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(150) | 项目库名称 |  |
| org_name | VARCHAR(100) | 立项单位 |  |
| year_start | INT | 开始年份 |  |
| year_end | INT | 结束年份 |  |
| item_count | INT | 数量 |  |
| budget | DECIMAL(12,2) | 经费(万) |  |
| status | VARCHAR(20) | 项目库状态 | 字典 lib_status |
| summary_status | VARCHAR(20) | 汇总状态 | 字典 summary_status |
| report_time | DATETIME | 时间 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### plan_project_lib_item 项目库明细

接口前缀：/api/plan/project-lib-item

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| lib_id | BIGINT | 项目库ID |  |
| maintain_type | VARCHAR(50) | 项目类型 | 字典 maintain_type |
| year | INT | 项目年度 | 字典 year |
| project_name | VARCHAR(200) | 项目名称 |  |
| budget | DECIMAL(12,2) | 项目预算(万元) |  |
| category | VARCHAR(50) | 项目类别 | 字典 lib_category |
| dredge_amount | DECIMAL(10,2) | 疏浚(万方) |  |
| revetment_length | DECIMAL(10,2) | 护岸(米) |  |
| beacon_count | INT | 航标(座) |  |
| other_quantity | VARCHAR(100) | 其他工程量 |  |
| channel_name | VARCHAR(100) | 航道名称 |  |
| channel_code | VARCHAR(50) | 航道编号 |  |
| start_stake | VARCHAR(50) | 项目起点桩号 |  |
| end_stake | VARCHAR(50) | 项目终点桩号 |  |
| build_unit | VARCHAR(100) | 建设单位 |  |
| necessity | VARCHAR(1000) | 必要性 |  |
| implement_content | VARCHAR(1000) | 实施内容 |  |
| attachment | VARCHAR(255) | 附件 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### plan_year_key 当年重点项目库

接口前缀：/api/plan/year-key

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| lib_name | VARCHAR(100) | 项目库名称 |  |
| year | INT | 项目年度 | 字典 year |
| project_name | VARCHAR(150) | 项目名称 |  |
| build_unit | VARCHAR(100) | 建设单位 |  |
| quantity | INT | 数量 |  |
| project_type | VARCHAR(50) | 项目类型 | 字典 project_type |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| source_lib_id | BIGINT | 来源项目库 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### plan_budget 例行资金预算

接口前缀：/api/plan/budget

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(100) | 计划名称 |  |
| year | INT | 计划年度 | 字典 year |
| amount | DECIMAL(12,2) | 金额(万元) |  |
| status | VARCHAR(20) | 计划状态 | 字典 plan_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### plan_patrol 巡查维护计划

接口前缀：/api/plan/patrol

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(150) | 巡查维护计划名称 |  |
| duty_unit | VARCHAR(100) | 责任单位 |  |
| budget | DECIMAL(12,2) | 资金预算额度(万) |  |
| cycle_start | DATE | 执行周期开始 |  |
| cycle_end | DATE | 执行周期结束 |  |
| issue_status | VARCHAR(20) | 下发状态 | 字典 issue_status |
| year | INT | 计划年度 | 字典 year |
| patrol_type | VARCHAR(50) | 巡查类型 | 字典 patrol_type |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### plan_patrol_timed 巡查定时计划

接口前缀：/api/plan/patrol-timed

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(150) | 定时计划名称 |  |
| duty_unit | VARCHAR(100) | 责任单位 |  |
| year | INT | 计划年度 | 字典 year |
| issued_tasks | INT | 已下发任务 |  |
| finished_tasks | INT | 已完成任务 |  |
| rule_desc | VARCHAR(255) | 执行规则 |  |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### plan_file 计划文件

接口前缀：/api/plan/file

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 单位名称 |  |
| category | VARCHAR(50) | 文件类别 | 字典 plan_file_type |
| file_name | VARCHAR(200) | 文件名称 |  |
| upload_date | DATE | 上传日期 |  |
| file_id | BIGINT | 附件 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.5 专项养护管理

#### spec_project 专项养护项目

接口前缀：/api/spec/project

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| plan_name | VARCHAR(150) | 计划名称 |  |
| name | VARCHAR(150) | 项目名称 |  |
| year | INT | 工程年度 | 字典 year |
| is_province | VARCHAR(10) | 是否省专项 | 字典 yes_no |
| project_type | VARCHAR(50) | 项目类型 | 字典 maintain_type |
| project_category | VARCHAR(50) | 项目类别 | 字典 spec_category |
| build_unit | VARCHAR(100) | 建设单位 |  |
| establish_date | DATE | 立项时间 |  |
| tender_date | DATE | 招标时间 |  |
| construct_unit | VARCHAR(100) | 施工单位 |  |
| supervise_unit | VARCHAR(100) | 监理单位 |  |
| start_date | DATE | 开工时间 |  |
| end_date | DATE | 完工时间 |  |
| accept_date | DATE | 核验(竣工验收)时间 |  |
| overview | VARCHAR(255) | 工程概况 |  |
| budget | DECIMAL(12,2) | 项目预算(万元) |  |
| contract_amount | DECIMAL(12,2) | 合同金额(万元) |  |
| drawing_budget | DECIMAL(12,2) | 施工图预算(万元) |  |
| settle_amount | DECIMAL(12,2) | 决算金额(万元) |  |
| balance_amount | DECIMAL(12,2) | 结余金额(万元) |  |
| paid_amount | DECIMAL(12,2) | 累计支付(万元) |  |
| attachment | VARCHAR(500) | 项目附件 |  |
| node_status | VARCHAR(50) | 工程节点 | 字典 spec_node |
| status | VARCHAR(20) | 项目状态 | 字典 project_status |
| update_time2 | DATETIME | 更新时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### spec_project_node 项目节点

接口前缀：/api/spec/project-node

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| project_id | BIGINT | 项目ID |  |
| node_code | VARCHAR(50) | 节点编码 |  |
| node_name | VARCHAR(100) | 节点名称 |  |
| node_date | DATE | 节点日期 |  |
| phase | VARCHAR(20) | 所属阶段 | 字典 project_phase |
| status | VARCHAR(20) | 节点状态 | 字典 node_status |
| suggestion_file | VARCHAR(255) | 项目建议书附件 |  |
| basis_file | VARCHAR(255) | 立项依据文件 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### spec_project_month 项目月度进展

接口前缀：/api/spec/project-month

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| project_id | BIGINT | 项目ID |  |
| month | VARCHAR(20) | 填报月份 |  |
| finish_rate | DECIMAL(6,2) | 当月完成率(%) |  |
| progress | DECIMAL(5,2) | 本月进度(%) |  |
| pay_amount | DECIMAL(12,2) | 支付金额(万) |  |
| pay_item | VARCHAR(200) | 支付款项 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.6 例行养护管理

#### routine_project 例行养护项目

接口前缀：/api/routine/project

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(150) | 项目名称 |  |
| year | INT | 年份 | 字典 year |
| project_type | VARCHAR(50) | 项目类型 | 字典 project_type |
| build_unit | VARCHAR(100) | 建设单位 |  |
| contract_amount | DECIMAL(12,2) | 合同金额(万) |  |
| node_status | VARCHAR(50) | 工程节点 | 字典 project_node |
| status | VARCHAR(20) | 项目状态 | 字典 project_status |
| update_time2 | DATETIME | 更新时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### routine_month 例行月度进展

接口前缀：/api/routine/month

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| project_id | BIGINT | 项目ID |  |
| project_name | VARCHAR(150) | 项目名称 |  |
| month | VARCHAR(20) | 月份 |  |
| progress | DECIMAL(5,2) | 本月进度(%) |  |
| amount | DECIMAL(12,2) | 实施资金(万) |  |
| finish_rate | DECIMAL(6,2) | 完成率(%) |  |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### patrol_task 巡查任务

接口前缀：/api/routine/patrol-task

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 单位 |  |
| name | VARCHAR(150) | 任务名称 |  |
| task_type | VARCHAR(50) | 任务类型 | 字典 patrol_type |
| month | VARCHAR(20) | 月份 |  |
| start_time | DATE | 任务开始时间 |  |
| end_time | DATE | 任务结束时间 |  |
| status | VARCHAR(20) | 任务状态 | 字典 task_status |
| plan_id | BIGINT | 来源计划 |  |
| district | VARCHAR(50) | 行政区划 |  |
| handler | VARCHAR(50) | 负责人 |  |
| finish_time | DATETIME | 完成时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### patrol_record 巡查记录

接口前缀：/api/routine/patrol-record

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_id | BIGINT | 任务ID |  |
| unit_name | VARCHAR(100) | 单位 |  |
| name | VARCHAR(150) | 巡查名称 |  |
| event_category | VARCHAR(50) | 事件分类 | 字典 event_category |
| patrol_type | VARCHAR(50) | 巡查类型 | 字典 patrol_type |
| start_time | DATETIME | 开始时间 |  |
| end_time | DATETIME | 结束时间 |  |
| mileage | DECIMAL(10,2) | 巡查里程(km) |  |
| status | VARCHAR(20) | 状态 | 字典 task_status |
| handler | VARCHAR(50) | 处理人 |  |
| result | VARCHAR(255) | 处理结果 |  |
| file_id | BIGINT | 附件 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### patrol_track 巡查轨迹

接口前缀：/api/routine/patrol-track

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_id | BIGINT | 任务ID |  |
| record_time | DATETIME | 记录时间 |  |
| lng | DECIMAL(11,6) | 经度 |  |
| lat | DECIMAL(11,6) | 纬度 |  |
| speed | DECIMAL(8,2) | 速率(km/h) |  |
| mileage | DECIMAL(10,2) | 里程(km) |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.7 航道养护尺度管理

#### scale_plan 航道养护计划尺度

接口前缀：/api/scale/plan

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(150) | 计划名称 |  |
| year | INT | 计划年份 | 字典 year |
| report_dept | VARCHAR(100) | 填报部门 |  |
| report_time | DATETIME | 填报时间 |  |
| audit_status | VARCHAR(20) | 审核状态 | 字典 audit_status |
| report_status | VARCHAR(20) | 上报状态 | 字典 report_status |
| audit_user | VARCHAR(50) | 审核人 |  |
| audit_time | DATETIME | 审核时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### scale_plan_detail 计划尺度明细

接口前缀：/api/scale/plan-detail

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| plan_id | BIGINT | 计划ID |  |
| channel_name | VARCHAR(100) | 航道名称 |  |
| section_start | VARCHAR(50) | 区段起点里程 |  |
| section_end | VARCHAR(50) | 区段讫点里程 |  |
| level_name | VARCHAR(20) | 航道等级 | 字典 channel_level |
| length | DECIMAL(10,2) | 长度(km) |  |
| nav_width | DECIMAL(10,2) | 通航宽度(m) |  |
| min_depth | DECIMAL(8,2) | 最小水深(m) |  |
| bottom_width | DECIMAL(10,2) | 底宽(m) |  |
| bend_radius | DECIMAL(10,2) | 弯曲半径(m) |  |
| design_level | DECIMAL(10,2) | 设计最低通航水位(m) |  |
| bottom_elevation | DECIMAL(10,2) | 底标高(m) |  |
| guarantee_rate | DECIMAL(6,2) | 保证率(%) |  |
| manage_unit | VARCHAR(100) | 管理单位 |  |
| water_station | VARCHAR(100) | 关联水位站 |  |
| collect_time | DATETIME | 采集时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### scale_actual 航道实际维护尺度

接口前缀：/api/scale/actual

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| channel_name | VARCHAR(100) | 航道名称 |  |
| section_start | VARCHAR(50) | 区段起点里程 |  |
| section_end | VARCHAR(50) | 区段讫点里程 |  |
| year | INT | 年份 | 字典 year |
| quarter | VARCHAR(10) | 季度 | 字典 quarter |
| nav_width | DECIMAL(10,2) | 通航宽度(m) |  |
| min_depth | DECIMAL(8,2) | 最小水深(m) |  |
| bottom_width | DECIMAL(10,2) | 底宽(m) |  |
| bend_radius | DECIMAL(10,2) | 弯曲半径(m) |  |
| design_level | DECIMAL(10,2) | 设计最低通航水位(m) |  |
| bottom_elevation | DECIMAL(10,2) | 底标高(m) |  |
| collect_time | DATETIME | 采集时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### scale_compare 航道尺度对比分析

接口前缀：/api/scale/compare

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 责任单位 |  |
| year | INT | 年份 | 字典 year |
| quarter | VARCHAR(10) | 季度 | 字典 quarter |
| abnormal_content | VARCHAR(500) | 异常内容 |  |
| plan_value | VARCHAR(100) | 计划值 |  |
| actual_value | VARCHAR(100) | 实际值 |  |
| threshold | DECIMAL(10,2) | 告警阈值 |  |
| handle_status | VARCHAR(20) | 处理状态 | 字典 handle_status |
| handle_user | VARCHAR(50) | 处理人 |  |
| handle_time | DATETIME | 处理时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.8 养护知识库

#### kb_doc 养护资料库

接口前缀：/api/kb/doc

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| title | VARCHAR(200) | 资料标题 |  |
| doc_no | VARCHAR(100) | 文号 |  |
| doc_type | VARCHAR(50) | 资料类型 | 字典 doc_type |
| publish_unit | VARCHAR(100) | 发布单位 |  |
| publish_time | DATE | 发布时间 |  |
| download_count | INT | 下载次数 |  |
| file_id | BIGINT | 附件 |  |
| content | VARCHAR(255) | 摘要 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### kb_model 行标博物馆

接口前缀：/api/kb/model

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| name | VARCHAR(150) | 模型名称 |  |
| model_type | VARCHAR(50) | 模型类型 | 字典 beacon_category |
| standard_no | VARCHAR(100) | 标准编号 |  |
| spec | VARCHAR(100) | 规格 |  |
| material | VARCHAR(100) | 材质 |  |
| image_url | VARCHAR(500) | 模型图 |  |
| model_url | VARCHAR(500) | 3D模型地址 |  |
| intro | VARCHAR(255) | 说明 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.9 应急抢通

#### em_plan 应急预案

接口前缀：/api/em/plan

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 单位 |  |
| dept | VARCHAR(100) | 部门 |  |
| name | VARCHAR(200) | 预案名称 |  |
| creator | VARCHAR(50) | 创建帐号 |  |
| create_time2 | DATETIME | 创建时间 |  |
| drill_status | VARCHAR(20) | 演习状态 | 字典 drill_status |
| level | VARCHAR(20) | 预案等级 | 字典 em_level |
| content | VARCHAR(255) | 预案内容 |  |
| file_id | BIGINT | 附件 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### em_task 应急任务

接口前缀：/api/em/task

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 责任单位 |  |
| name | VARCHAR(200) | 工程名称 |  |
| duty_dept | VARCHAR(100) | 责任部门 |  |
| actual_amount | DECIMAL(12,2) | 实际经费(万) |  |
| status | VARCHAR(20) | 状态 | 字典 em_task_status |
| node_status | VARCHAR(50) | 节点 | 字典 project_node |
| start_time | DATE | 开始时间 |  |
| end_time | DATE | 结束时间 |  |
| content | VARCHAR(255) | 任务内容 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### em_spare 备品库存

接口前缀：/api/em/spare

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| name | VARCHAR(100) | 备品名称 |  |
| spare_type | VARCHAR(50) | 备品类型 | 字典 spare_type |
| spec | VARCHAR(100) | 规格型号 |  |
| quantity | INT | 库存数量 |  |
| unit | VARCHAR(20) | 单位 |  |
| warn_quantity | INT | 预警数量 |  |
| location | VARCHAR(200) | 存放地点 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### em_spare_record 备品出入库记录

接口前缀：/api/em/spare-record

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| spare_id | BIGINT | 备品ID |  |
| spare_name | VARCHAR(100) | 备品名称 |  |
| biz_type | VARCHAR(20) | 出入库类型 | 字典 spare_biz |
| quantity | INT | 数量 |  |
| unit | VARCHAR(20) | 单位 |  |
| operate_time | DATETIME | 操作时间 |  |
| operator | VARCHAR(50) | 操作人 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.10 养护技术核查

#### tech_check 养护技术核查

接口前缀：/api/check/record

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| unit_id | BIGINT | 管理单位ID |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| dept | VARCHAR(100) | 部门 |  |
| name | VARCHAR(200) | 考核表名称 |  |
| year | INT | 年度 | 字典 year |
| create_user | VARCHAR(50) | 创建人 |  |
| status | VARCHAR(20) | 状态 | 字典 check_status |
| report_time | DATETIME | 上报时间 |  |
| score | DECIMAL(6,2) | 得分 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.11 统计分析

#### report_custom 自定义报表

接口前缀：/api/report/custom

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| name | VARCHAR(150) | 报表名称 |  |
| biz_type | VARCHAR(50) | 业务类型 | 字典 report_biz |
| columns_json | VARCHAR(255) | 列定义 |  |
| creator | VARCHAR(50) | 创建人 |  |
| status | VARCHAR(20) | 状态 | 字典 common_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.12 系统支撑

#### sys_user_role 用户角色关联

接口前缀：/api/sys/user-role

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| user_id | BIGINT | user_id |  |
| role_id | BIGINT | role_id |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_permission 权限资源

接口前缀：/api/sys/permission

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| parent_id | BIGINT | 上级 |  |
| perm_code | VARCHAR(128) | 权限编码 |  |
| perm_name | VARCHAR(128) | 名称 |  |
| perm_type | VARCHAR(128) | 类型 |  |
| path | VARCHAR(128) | 前端路由 |  |
| component | VARCHAR(128) | 组件 |  |
| api | VARCHAR(128) | 接口地址 |  |
| sort_no | INT | 排序 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_role_permission 角色权限关联

接口前缀：/api/sys/role-permission

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| role_id | BIGINT | role_id |  |
| perm_id | BIGINT | perm_id |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_operation_log 操作审计日志

接口前缀：/api/sys/operation-log

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| user_id | BIGINT | user_id |  |
| user_name | VARCHAR(128) | user_name |  |
| module | VARCHAR(128) | 模块 |  |
| operation | VARCHAR(128) | 操作 |  |
| method | VARCHAR(128) | 方法 |  |
| request_uri | VARCHAR(128) | 请求地址 |  |
| params | VARCHAR(255) | 请求参数 |  |
| result_code | VARCHAR(128) | 结果码 |  |
| ip | VARCHAR(128) | ip |  |
| user_agent | VARCHAR(128) | user_agent |  |
| duration | INT | 耗时 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_approval_flow 审批流程定义

接口前缀：/api/sys/approval-flow

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| flow_code | VARCHAR(128) | 流程编码 |  |
| flow_name | VARCHAR(128) | 流程名称 |  |
| biz_type | VARCHAR(128) | 业务类型 |  |
| version | VARCHAR(128) | 版本 |  |
| node_config | VARCHAR(255) | JSON 节点配置 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_approval_instance 审批实例

接口前缀：/api/sys/approval-instance

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| flow_id | BIGINT | flow_id |  |
| biz_type | VARCHAR(128) | 业务类型 |  |
| biz_id | BIGINT | 业务主键 |  |
| title | VARCHAR(128) | 标题 |  |
| applicant_id | BIGINT | 申请人 |  |
| apply_org_id | BIGINT | 申请机构 |  |
| status | VARCHAR(128) | 状态 |  |
| current_node | DECIMAL(12,3) | 当前节点 |  |
| submit_at | VARCHAR(128) | submit_at |  |
| finish_at | VARCHAR(128) | finish_at |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_approval_task 审批节点任务

接口前缀：/api/sys/approval-task

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| instance_id | BIGINT | instance_id |  |
| node_code | VARCHAR(128) | 节点编码 |  |
| node_name | VARCHAR(128) | 节点名称 |  |
| assignee_id | BIGINT | 审批人 |  |
| action | VARCHAR(128) | 动作 |  |
| opinion | VARCHAR(255) | 意见 |  |
| attachment_ids | VARCHAR(255) | 附件 |  |
| deadline | VARCHAR(128) | 时限 |  |
| handled_at | DATETIME | 处理时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sys_notice 公告通知

接口前缀：/api/sys/notice

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| title | VARCHAR(128) | 标题 |  |
| content | VARCHAR(255) | 正文 |  |
| notice_type | VARCHAR(128) | 类型 |  |
| publish_org_id | BIGINT | 发布机构 |  |
| publish_at | DATETIME | 发布时间 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.13 告警处置

#### alm_alarm 统一告警

接口前缀：/api/alm/alarm

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| alarm_no | VARCHAR(128) | 告警编号 |  |
| alarm_domain | VARCHAR(128) | 来源域：beacon/terminal/scale/silt/geofence/ |  |
| alarm_type | VARCHAR(128) | 告警类型 |  |
| alarm_level | VARCHAR(128) | 一般/较重/严重 |  |
| biz_type | VARCHAR(128) | 业务对象类型 |  |
| biz_id | BIGINT | 业务对象主键 |  |
| title | VARCHAR(200) | 告警标题 |  |
| content | VARCHAR(255) | 告警内容 |  |
| lon | DECIMAL(10,7) | 告警位置 |  |
| lat | DECIMAL(10,7) | 告警位置 |  |
| geom | VARCHAR(255) | 告警空间点 |  |
| detect_time | DATETIME | 发现时间 |  |
| detect_source | VARCHAR(128) | 自动识别/人工上报/巡查发现 |  |
| status | VARCHAR(128) | pending/dispatched/handling/closed/inval |  |
| current_handler_id | BIGINT | 当前处置人 |  |
| push_channels | VARCHAR(100) | 推送渠道 |  |
| closed_at | DATETIME | 销号时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### alm_disposal 告警处置

接口前缀：/api/alm/disposal

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| alarm_id | BIGINT | alarm_id |  |
| dispatch_no | VARCHAR(128) | 派单编号 |  |
| dispatch_type | VARCHAR(128) | 派单方式 |  |
| assignee_id | BIGINT | 处置人 |  |
| assignee_org_id | BIGINT | 处置机构 |  |
| deadline | VARCHAR(128) | 处置时限 |  |
| receive_at | DATETIME | 接收时间 |  |
| handle_at | DATETIME | 处置时间 |  |
| measure | VARCHAR(255) | 处置措施 |  |
| result | VARCHAR(128) | 处置结果 |  |
| review_status | VARCHAR(128) | 复核状态 |  |
| reviewer_id | BIGINT | 复核人 |  |
| review_at | VARCHAR(128) | review_at |  |
| close_at | DATETIME | 销号时间 |  |
| attachment_ids | VARCHAR(255) | 附件 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.14 航标管理

#### bcn_terminal_bind 航标终端绑定

接口前缀：/api/bcn/terminal-bind

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| beacon_id | BIGINT | beacon_id |  |
| terminal_id | BIGINT | terminal_id |  |
| bind_type | VARCHAR(128) | 绑定类型 |  |
| bind_at | DATETIME | 绑定时间 |  |
| unbind_at | DATETIME | 解绑时间 |  |
| bind_reason | VARCHAR(255) | 绑定 解绑原因 |  |
| operator | VARCHAR(128) | 操作人 |  |
| approval_instance_id | BIGINT | 审批实例 |  |
| status | VARCHAR(128) | 状态 |  |
| attachment_ids | VARCHAR(255) | 附件 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### bcn_terminal_alarm 终端异常告警

接口前缀：/api/bcn/terminal-alarm

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| alm_alarm_id | BIGINT | alm_alarm_id |  |
| terminal_id | BIGINT | terminal_id |  |
| beacon_id | BIGINT | beacon_id |  |
| alarm_type | VARCHAR(128) | 类型 |  |
| alarm_level | VARCHAR(128) | 等级 |  |
| alarm_value | VARCHAR(128) | 实测值 |  |
| threshold_value | VARCHAR(128) | 阈值 |  |
| first_at | VARCHAR(128) | 首次发生 |  |
| last_at | VARCHAR(128) | 最近发生 |  |
| duration | INT | 持续时长 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### bcn_beacon_alarm 航标异常告警

接口前缀：/api/bcn/beacon-alarm

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| alm_alarm_id | BIGINT | alm_alarm_id |  |
| beacon_id | BIGINT | beacon_id |  |
| alarm_type | VARCHAR(128) | 类型 |  |
| alarm_level | VARCHAR(128) | 等级 |  |
| detect_source | VARCHAR(128) | 来源 |  |
| detect_at | DATETIME | 识别时间 |  |
| lon | DECIMAL(10,7) | 异常位置 |  |
| lat | DECIMAL(10,7) | 异常位置 |  |
| geom | DECIMAL(10,7) | 异常位置 |  |
| affect_range | VARCHAR(128) | 影响范围 |  |
| risk_level | VARCHAR(128) | 风险等级 |  |
| snapshot | VARCHAR(255) | 现场快照 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### bcn_beacon_shift_advice 移标建议

接口前缀：/api/bcn/beacon-shift-advice

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| beacon_id | BIGINT | beacon_id |  |
| trigger_type | VARCHAR(128) | 触发类型 |  |
| survey_id | BIGINT | 关联探测成果 |  |
| sil_feature_id | BIGINT | 关联淤积特征 |  |
| current_depth | DECIMAL(12,3) | 当前水深 |  |
| silt_thickness | DECIMAL(12,3) | 淤积厚度 |  |
| advice_lon | VARCHAR(255) | 建议位置 |  |
| advice_lat | VARCHAR(255) | 建议位置 |  |
| advice_geom | VARCHAR(255) | 建议位置 |  |
| adjust_direction | VARCHAR(128) | 调整方向 |  |
| shift_distance | DECIMAL(12,3) | 移动距离 |  |
| scheme_desc | VARCHAR(255) | 布设优化方案 |  |
| confidence | VARCHAR(128) | 置信度 |  |
| status | VARCHAR(128) | 状态 |  |
| reviewer_id | BIGINT | 审核信息 |  |
| review_at | VARCHAR(128) | 审核信息 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### bcn_beacon_replace 航标更换

接口前缀：/api/bcn/beacon-replace

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| replace_no | VARCHAR(128) | replace_no |  |
| beacon_id | BIGINT | beacon_id |  |
| replace_reason | VARCHAR(255) | 更换原因 |  |
| old_snapshot | VARCHAR(255) | JSON 旧标信息 |  |
| new_beacon_code | VARCHAR(128) | 新标信息 |  |
| new_beacon_type | VARCHAR(128) | 新标信息 |  |
| new_light_char | VARCHAR(128) | 新标信息 |  |
| new_geom | DECIMAL(10,7) | 新标信息 |  |
| apply_user_id | BIGINT | 申请人 |  |
| approval_instance_id | BIGINT | 审批实例 |  |
| dispatch_task_id | BIGINT | 派工任务 |  |
| material_outbound_id | BIGINT | 物资领用出库 |  |
| old_recover_status | VARCHAR(128) | 旧标回收状态 |  |
| new_set_date | DATE | 新标布设日期 |  |
| acceptance_result | VARCHAR(128) | 验收结果 |  |
| archive_at | DATETIME | 归档时间 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### bcn_beacon_change 航标异动

接口前缀：/api/bcn/beacon-change

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| beacon_id | BIGINT | beacon_id |  |
| change_type | VARCHAR(128) | 类型 |  |
| before_snapshot | VARCHAR(255) | JSON |  |
| after_snapshot | VARCHAR(255) | JSON |  |
| change_at | DATETIME | 变更时间 |  |
| reason | VARCHAR(255) | 变更原因 |  |
| operator | VARCHAR(128) | 操作人 |  |
| approval_instance_id | BIGINT | 审批实例 |  |
| related_biz_id | DECIMAL(10,7) | 关联业务 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### bcn_beacon_waterdepth 航标周边水深

接口前缀：/api/bcn/beacon-waterdepth

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| beacon_id | BIGINT | beacon_id |  |
| survey_id | BIGINT | 关联尺度探测 |  |
| survey_date | DATE | 测量日期 |  |
| depth_value | DECIMAL(12,3) | 水深 |  |
| silt_thickness | DECIMAL(12,3) | 淤积厚度 |  |
| terrain_change | VARCHAR(128) | 地形变化 |  |
| shallow_flag | VARCHAR(2) | 是否浅点 |  |
| geom | DECIMAL(10,7) | 监测位置 |  |
| data_source | VARCHAR(128) | 数据来源 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### bcn_beacon_material 航标器材配置

接口前缀：/api/bcn/beacon-material

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| beacon_id | BIGINT | beacon_id |  |
| material_id | BIGINT | material_id |  |
| config_qty | VARCHAR(255) | 配置数量 |  |
| install_date | DATE | 安装日期 |  |
| replace_cycle | VARCHAR(128) | 更换周期 |  |
| last_replace_date | DATE | 最近更换日期 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.15 工作船舶

#### shp_certificate 船舶证书

接口前缀：/api/shp/certificate

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| ship_id | BIGINT | ship_id |  |
| cert_type | VARCHAR(128) | 证书类型 |  |
| cert_no | VARCHAR(128) | 证书编号 |  |
| issue_org | VARCHAR(128) | 发证机构 |  |
| issue_date | DATE | 发证日期 |  |
| valid_from | VARCHAR(128) | 有效期 |  |
| valid_to | VARCHAR(128) | 有效期 |  |
| file_id | BIGINT | 证书附件 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.16 监测站点

#### mon_station 监测站点

接口前缀：/api/mon/station

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| station_code | VARCHAR(128) | 站点编号 |  |
| station_name | VARCHAR(128) | 站点名称 |  |
| station_type | VARCHAR(128) | 水位站/流速站/水文泥沙站/气象站/雷达站/视频监控点 |  |
| lon | DECIMAL(10,7) | 经度、纬度 |  |
| lat | DECIMAL(10,7) | 经度、纬度 |  |
| geom | VARCHAR(255) | 空间点位 |  |
| region_code | VARCHAR(128) | 所属区域 |  |
| mileage | DECIMAL(10,3) | 里程位置 |  |
| channel_id | BIGINT | 所属航道 |  |
| monitor_elements | VARCHAR(200) | 监测要素汇总 |  |
| device_model | VARCHAR(100) | 设备型号 |  |
| default_datum | VARCHAR(50) | 默认基准 |  |
| comm_mode | VARCHAR(50) | 通信方式 |  |
| maint_org_id | BIGINT | 维护单位 |  |
| use_date | DATE | 投用时间 |  |
| run_status | VARCHAR(128) | 在线/离线/故障/停用 |  |
| video_stream_url | VARCHAR(500) | 视频流地址 |  |
| status | VARCHAR(128) | 启用/停用 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mon_station_metric 站点监测要素

接口前缀：/api/mon/station-metric

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| station_id | BIGINT | station_id |  |
| metric_code | VARCHAR(128) | 要素编码 |  |
| metric_name | VARCHAR(128) | 要素名称 |  |
| unit | VARCHAR(128) | 单位 |  |
| precision | VARCHAR(128) | 精度 |  |
| sample_interval | INT | 采样间隔 |  |
| valid_min | VARCHAR(128) | 有效范围 |  |
| valid_max | VARCHAR(128) | 有效范围 |  |
| alarm_threshold | VARCHAR(255) | JSON 告警阈值 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mon_observation 监测观测数据

接口前缀：/api/mon/observation

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| station_id | BIGINT | station_id |  |
| metric_code | VARCHAR(128) | 要素 |  |
| obs_time | DATETIME | 观测时间 |  |
| obs_value | VARCHAR(128) | 观测值 |  |
| quality_flag | VARCHAR(128) | 质量标记 |  |
| data_source | VARCHAR(128) | 来源 |  |
| raw_json | VARCHAR(255) | 原始数据 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mon_data_supplement 监测数据补录

接口前缀：/api/mon/data-supplement

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| station_id | BIGINT | station_id |  |
| metric_code | VARCHAR(128) | 要素 |  |
| start_time | VARCHAR(128) | 断线时段 |  |
| end_time | VARCHAR(128) | 断线时段 |  |
| method | DECIMAL(10,7) | 方式 |  |
| fill_value | VARCHAR(128) | 补录值 |  |
| fill_count | INT | 补录条数 |  |
| operator | VARCHAR(128) | 操作人 |  |
| reason | VARCHAR(255) | 补录原因 |  |
| verify_status | VARCHAR(128) | 校验状态 |  |
| verify_by | VARCHAR(128) | 校验人 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mon_data_quality 监测数据质控

接口前缀：/api/mon/data-quality

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| station_id | BIGINT | station_id |  |
| metric_code | VARCHAR(128) | metric_code |  |
| check_time | DATETIME | 检查时间 |  |
| issue_type | VARCHAR(128) | 问题 |  |
| issue_desc | VARCHAR(255) | 描述 |  |
| issue_count | INT | 数量 |  |
| handle_method | VARCHAR(128) | 处理方式 |  |
| handle_result | VARCHAR(128) | 处理结果 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mon_device_runtime 监测设备运行

接口前缀：/api/mon/device-runtime

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| station_id | BIGINT | station_id |  |
| report_time | DATETIME | 上报时间 |  |
| online_status | VARCHAR(128) | 在线状态 |  |
| signal_strength | VARCHAR(128) | 信号强度 |  |
| supply_voltage | DECIMAL(12,3) | 供电电压 |  |
| data_interval | INT | 上报间隔 |  |
| missing_count | INT | 缺测条数 |  |
| alarm_flag | VARCHAR(2) | 是否告警 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.17 航道尺度

#### chn_segment 航段

接口前缀：/api/chn/segment

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| channel_id | BIGINT | channel_id |  |
| segment_code | VARCHAR(128) | segment_code |  |
| segment_name | VARCHAR(128) | 航段名称 |  |
| start_mileage | DECIMAL(12,3) | 起止里程 |  |
| end_mileage | DECIMAL(12,3) | 起止里程 |  |
| segment_type | VARCHAR(128) | 类型 |  |
| design_depth | DECIMAL(12,3) | 设计尺度 |  |
| design_width | DECIMAL(12,3) | 设计尺度 |  |
| design_bend_radius | DECIMAL(12,3) | 设计尺度 |  |
| maint_depth | DECIMAL(12,3) | 维护尺度 |  |
| maint_width | DECIMAL(12,3) | 维护尺度 |  |
| maint_bend_radius | DECIMAL(12,3) | 维护尺度 |  |
| geom | DECIMAL(10,7) | GEO_LINE 航段范围 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### chn_scale_standard 尺度标准

接口前缀：/api/chn/scale-standard

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| standard_type | VARCHAR(128) | 类型 |  |
| depth | DECIMAL(12,3) | 水深 |  |
| width | DECIMAL(12,3) | 宽度 |  |
| bend_radius | DECIMAL(12,3) | 弯曲半径 |  |
| nav_level | VARCHAR(128) | 通航等级 |  |
| effective_from | VARCHAR(128) | 有效期 |  |
| effective_to | VARCHAR(128) | 有效期 |  |
| version | VARCHAR(128) | 版本 |  |
| approve_status | VARCHAR(128) | 审批状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### chn_section 航道断面

接口前缀：/api/chn/section

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| survey_id | BIGINT | survey_id |  |
| segment_id | BIGINT | segment_id |  |
| mileage | DECIMAL(12,3) | 里程 |  |
| section_no | VARCHAR(128) | 断面号 |  |
| water_level | VARCHAR(128) | 水位 |  |
| section_points | VARCHAR(255) | JSON 断面点列 |  |
| width | DECIMAL(12,3) | 断面宽度 |  |
| area | DECIMAL(12,3) | 断面面积 |  |
| geom | DECIMAL(10,7) | GEO_LINE 断面线 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### chn_shoal 浅点

接口前缀：/api/chn/shoal

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| survey_id | BIGINT | survey_id |  |
| shoal_name | VARCHAR(128) | 浅点名称 |  |
| depth | DECIMAL(12,3) | 水深 |  |
| area | DECIMAL(12,3) | 面积 |  |
| silt_thickness | DECIMAL(12,3) | 淤积厚度 |  |
| change_trend | VARCHAR(128) | 变化趋势 |  |
| severity | VARCHAR(128) | 严重程度 |  |
| lon | DECIMAL(10,7) | 位置 |  |
| lat | DECIMAL(10,7) | 位置 |  |
| geom | DECIMAL(10,7) | 位置 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### chn_scale_threshold 尺度预警阈值

接口前缀：/api/chn/scale-threshold

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| channel_level | VARCHAR(128) | 航道等级 |  |
| season | VARCHAR(128) | 季节 |  |
| depth_min | DECIMAL(12,3) | 水深下限 |  |
| width_min | DECIMAL(12,3) | 宽度下限 |  |
| bend_radius_min | DECIMAL(12,3) | 弯曲半径下限 |  |
| warn_level | VARCHAR(128) | 预警等级 |  |
| effective_from | VARCHAR(128) | 有效期 |  |
| effective_to | VARCHAR(128) | 有效期 |  |
| version | VARCHAR(128) | 版本 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### chn_guarantee_stat 尺度保证率统计

接口前缀：/api/chn/guarantee-stat

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period_type | VARCHAR(128) | 周期类型 |  |
| period | VARCHAR(128) | 周期值 |  |
| region_code | VARCHAR(128) | 区域 |  |
| org_id | BIGINT | 机构 |  |
| segment_id | BIGINT | 航段 |  |
| total_count | INT | 统计总次数 |  |
| qualified_count | INT | 达标次数 |  |
| guarantee_rate | DECIMAL(6,2) | 保证率 |  |
| reaching_rate | DECIMAL(6,2) | 达标率 |  |
| excellent_rate | DECIMAL(6,2) | 优良率 |  |
| rank_no | VARCHAR(128) | 排名 |  |
| score | VARCHAR(128) | 得分 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.18 养护计划

#### pln_plan_adjust 计划审批调整

接口前缀：/api/pln/plan-adjust

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| plan_id | BIGINT | plan_id |  |
| adjust_type | VARCHAR(128) | 类型 |  |
| before_snapshot | VARCHAR(255) | JSON |  |
| after_snapshot | VARCHAR(255) | JSON |  |
| reason | VARCHAR(255) | 原因 |  |
| apply_by | VARCHAR(128) | 申请人 |  |
| approval_instance_id | BIGINT | 审批实例 |  |
| adjust_at | DATETIME | 调整时间 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pln_task 养护生产任务

接口前缀：/api/pln/task

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_no | VARCHAR(128) | task_no |  |
| plan_id | BIGINT | plan_id |  |
| plan_item_id | BIGINT | plan_item_id |  |
| task_name | VARCHAR(128) | 任务名称 |  |
| task_type | VARCHAR(128) | 类型 |  |
| work_content | VARCHAR(255) | 作业内容 |  |
| work_scope | VARCHAR(128) | 作业范围 |  |
| segment_id | BIGINT | segment_id |  |
| engineering_qty | VARCHAR(128) | 工程量 |  |
| deadline | VARCHAR(128) | 完成时限 |  |
| resp_org_id | BIGINT | 责任机构 |  |
| resp_person_id | BIGINT | 责任人 |  |
| resource_config | VARCHAR(255) | JSON 资源配置 |  |
| source | VARCHAR(128) | 来源 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pln_schedule 养护排班

接口前缀：/api/pln/schedule

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_id | BIGINT | task_id |  |
| ship_id | BIGINT | ship_id |  |
| crew_ids | VARCHAR(255) | 作业人员 |  |
| device_ids | VARCHAR(255) | 设备器材 |  |
| start_time | VARCHAR(128) | 作业时段 |  |
| end_time | VARCHAR(128) | 作业时段 |  |
| work_area | DECIMAL(12,3) | 作业区域 |  |
| conflict_flag | VARCHAR(2) | 是否冲突 |  |
| conflict_reason | VARCHAR(255) | 冲突原因 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pln_task_dispatch 任务指派执行

接口前缀：/api/pln/task-dispatch

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_id | BIGINT | task_id |  |
| dispatch_target | VARCHAR(128) | 指派对象类型 |  |
| target_id | BIGINT | 对象主键 |  |
| dispatch_at | DATETIME | 指派时间 |  |
| dispatcher_id | BIGINT | 指派人 |  |
| push_channel | VARCHAR(128) | 推送渠道 |  |
| receive_at | DATETIME | 接收时间 |  |
| progress | VARCHAR(128) | 执行进度 |  |
| finish_at | DATETIME | 完成时间 |  |
| feedback | VARCHAR(255) | 反馈内容 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pln_progress 养护工程进度

接口前缀：/api/pln/progress

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_id | BIGINT | task_id |  |
| plan_id | BIGINT | plan_id |  |
| report_date | DATE | 上报日期 |  |
| planned_qty | VARCHAR(128) | 计划工程量 |  |
| completed_qty | VARCHAR(128) | 已完成工程量 |  |
| completion_rate | DECIMAL(6,2) | 完成比例 |  |
| overdue_days | INT | 逾期天数 |  |
| progress_status | VARCHAR(128) | 状态 |  |
| warn_level | VARCHAR(128) | 预警等级 |  |
| attachment_ids | VARCHAR(255) | 附件 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pln_conflict 计划冲突检测

接口前缀：/api/pln/conflict

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| check_batch | VARCHAR(128) | 检测批次 |  |
| conflict_type | VARCHAR(128) | 类型 |  |
| plan_ids | VARCHAR(255) | 涉及计划 |  |
| task_ids | VARCHAR(255) | 涉及任务 |  |
| description | VARCHAR(255) | 冲突描述 |  |
| level | VARCHAR(128) | 冲突等级 |  |
| suggest | VARCHAR(255) | 调整建议 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.19 巡查管理

#### ptl_issue 巡查问题事件

接口前缀：/api/ptl/issue

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| issue_no | VARCHAR(128) | 问题编号 |  |
| record_id | BIGINT | 所属巡查记录 |  |
| source | VARCHAR(128) | pc/mobile/auto |  |
| issue_type | VARCHAR(128) | 隐患/异常/碍航物/浅点/设施损坏 |  |
| issue_level | VARCHAR(128) | 一般/较重/严重 |  |
| issue_desc | VARCHAR(255) | 问题描述 |  |
| lon | DECIMAL(10,7) | 位置 |  |
| lat | DECIMAL(10,7) | 位置 |  |
| geom | VARCHAR(255) | 空间点 |  |
| image_ids | VARCHAR(500) | 现场影像 |  |
| report_at | DATETIME | 上报时间 |  |
| reporter_id | BIGINT | 上报人 |  |
| auto_classify | VARCHAR(100) | 自动分类结果 |  |
| kb_id | BIGINT | 匹配问题库 |  |
| resp_org_id | BIGINT | 责任单位 |  |
| process_flow | VARCHAR(50) | 处置流程标识 |  |
| alarm_id | BIGINT | 关联告警 |  |
| status | VARCHAR(128) | reported/dispatched/handling/closed |  |
| close_at | DATETIME | 销号时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### ptl_device 巡查设备

接口前缀：/api/ptl/device

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| device_code | VARCHAR(128) | device_code |  |
| device_name | VARCHAR(128) | 设备名称 |  |
| device_type | VARCHAR(128) | 类型 |  |
| model | VARCHAR(128) | 型号 |  |
| sn | VARCHAR(128) | 序列号 |  |
| org_id | BIGINT | 所属机构 |  |
| bind_user_id | BIGINT | 绑定人员 |  |
| use_date | DATETIME | 投用时间 |  |
| status | VARCHAR(128) | 状态 |  |
| maint_record | VARCHAR(128) | 维护记录 |  |
| lon | DECIMAL(10,7) | 当前位置 |  |
| lat | DECIMAL(10,7) | 当前位置 |  |
| geom | DECIMAL(10,7) | 当前位置 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### ptl_route 巡查路线

接口前缀：/api/ptl/route

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| route_name | VARCHAR(128) | 路线名称 |  |
| channel_id | BIGINT | channel_id |  |
| route_type | VARCHAR(128) | 类型 |  |
| waypoints | VARCHAR(255) | JSON 路径点 |  |
| geom | DECIMAL(10,7) | GEO_LINE 路线 |  |
| distance | DECIMAL(12,3) | 里程 |  |
| est_duration | INT | 预计时长 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### ptl_issue_kb 巡查问题库

接口前缀：/api/ptl/issue-kb

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| issue_category | VARCHAR(128) | 问题分类 |  |
| issue_desc | VARCHAR(255) | 标准描述 |  |
| level | VARCHAR(128) | 等级 |  |
| dispose_measure | VARCHAR(255) | 处置措施 |  |
| resp_org_id | BIGINT | 责任单位 |  |
| typical_case | VARCHAR(128) | 典型案例 |  |
| version | VARCHAR(128) | 版本 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### ptl_archive 巡查成果归档

接口前缀：/api/ptl/archive

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| record_id | BIGINT | record_id |  |
| plan_id | BIGINT | plan_id |  |
| archive_type | VARCHAR(128) | 类型 |  |
| file_id | BIGINT | 文件 |  |
| survey_id | BIGINT | 关联测量成果 |  |
| archive_at | DATETIME | 归档时间 |  |
| archive_by | VARCHAR(128) | 归档人 |  |
| retention | VARCHAR(128) | 保存期限 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### ptl_report 巡查报告

接口前缀：/api/ptl/report

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| report_no | VARCHAR(128) | report_no |  |
| record_id | BIGINT | record_id |  |
| plan_id | BIGINT | plan_id |  |
| period | VARCHAR(128) | 报告周期 |  |
| summary | VARCHAR(128) | 总结 |  |
| issue_stat | VARCHAR(255) | JSON 隐患统计 |  |
| dispose_stat | VARCHAR(255) | JSON 处置统计 |  |
| content | VARCHAR(255) | TEXT 报告正文 |  |
| file_id | BIGINT | 报告文件 |  |
| report_at | DATETIME | 生成时间 |  |
| report_by | VARCHAR(128) | 生成人 |  |
| seal_status | VARCHAR(128) | 盖章状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### ptl_compare 多期巡查对比

接口前缀：/api/ptl/compare

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| channel_id | BIGINT | 对比范围 |  |
| segment_id | BIGINT | 对比范围 |  |
| period_a | VARCHAR(128) | 对比期次 |  |
| period_b | VARCHAR(128) | 对比期次 |  |
| compare_dim | VARCHAR(128) | 对比维度 |  |
| result_json | VARCHAR(255) | 对比结果 |  |
| trend_desc | VARCHAR(255) | 趋势说明 |  |
| file_id | BIGINT | 对比图件 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.20 移动巡查

#### mob_message 消息中心

接口前缀：/api/mob/message

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| msg_type | VARCHAR(128) | alarm/task/progress/notice/audit |  |
| title | VARCHAR(200) | 消息标题 |  |
| content | VARCHAR(255) | 消息内容 |  |
| biz_type | VARCHAR(128) | 业务类型 |  |
| biz_id | BIGINT | 业务主键 |  |
| level | VARCHAR(128) | 提示/警告/严重 |  |
| sender_id | BIGINT | 发送人 |  |
| send_time | DATETIME | 发送时间 |  |
| push_channel | VARCHAR(100) | 推送渠道 |  |
| target_scope | VARCHAR(128) | all/org/role/user |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mob_checkin 移动端打卡

接口前缀：/api/mob/checkin

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| user_id | BIGINT | user_id |  |
| task_id | BIGINT | task_id |  |
| patrol_record_id | BIGINT | patrol_record_id |  |
| checkin_type | VARCHAR(128) | 类型 |  |
| checkin_time | DATETIME | 打卡时间 |  |
| lon | DECIMAL(10,7) | 位置 |  |
| lat | DECIMAL(10,7) | 位置 |  |
| geom | DECIMAL(10,7) | 位置 |  |
| address | VARCHAR(128) | 地址 |  |
| track_id | BIGINT | 轨迹 |  |
| device_info | VARCHAR(128) | 设备信息 |  |
| valid_flag | VARCHAR(2) | 位置校验是否通过 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mob_offline_sync 离线同步日志

接口前缀：/api/mob/offline-sync

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| user_id | BIGINT | user_id |  |
| device_id | BIGINT | 设备 |  |
| data_type | VARCHAR(128) | 数据类型 |  |
| local_id | BIGINT | 本地标识 |  |
| record_count | VARCHAR(128) | 记录数 |  |
| sync_at | DATETIME | 同步时间 |  |
| sync_status | VARCHAR(128) | 状态 |  |
| fail_count | VARCHAR(128) | 失败数 |  |
| error_msg | VARCHAR(128) | 错误信息 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mob_voice 语音记录

接口前缀：/api/mob/voice

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| user_id | BIGINT | user_id |  |
| biz_type | VARCHAR(128) | 关联业务 |  |
| biz_id | BIGINT | 关联业务 |  |
| voice_file_id | BIGINT | 语音文件 |  |
| duration | INT | 时长 |  |
| transcript | VARCHAR(128) | 转写文本 |  |
| asr_status | VARCHAR(128) | 转写状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mob_event_report 移动端事件上报

接口前缀：/api/mob/event-report

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| user_id | BIGINT | user_id |  |
| issue_id | BIGINT | issue_id |  |
| event_type | VARCHAR(128) | 事件类型 |  |
| event_desc | VARCHAR(255) | 描述 |  |
| lon | DECIMAL(10,7) | 位置 |  |
| lat | DECIMAL(10,7) | 位置 |  |
| geom | DECIMAL(10,7) | 位置 |  |
| report_time | DATETIME | 上报时间 |  |
| media_ids | VARCHAR(255) | 影像 |  |
| voice_id | BIGINT | 语音 |  |
| device_info | VARCHAR(128) | 设备信息 |  |
| sync_status | VARCHAR(128) | 同步状态 |  |
| auto_classify_result | VARCHAR(128) | 自动分类结果 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mob_route_plan 巡查路径规划

接口前缀：/api/mob/route-plan

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| user_id | BIGINT | user_id |  |
| task_id | BIGINT | task_id |  |
| plan_type | VARCHAR(128) | 类型 |  |
| route_id | BIGINT | route_id |  |
| waypoints | VARCHAR(255) | JSON 路径 |  |
| distance | DECIMAL(12,3) | 里程 |  |
| est_duration | INT | 预计时长 |  |
| weather_snapshot | VARCHAR(255) | 气象快照 |  |
| tide_window | VARCHAR(128) | 潮汐窗口 |  |
| recommend_reason | VARCHAR(255) | 推荐理由 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mob_nearby_search 周边设施检索

接口前缀：/api/mob/nearby-search

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| user_id | BIGINT | user_id |  |
| biz_types | VARCHAR(128) | 检索类型集合 |  |
| center_lon | DECIMAL(10,7) | 检索中心 |  |
| center_lat | DECIMAL(10,7) | 检索中心 |  |
| center_geom | DECIMAL(10,7) | 检索中心 |  |
| radius | DECIMAL(12,3) | 检索半径 |  |
| keyword | VARCHAR(128) | 关键词 |  |
| result_count | VARCHAR(128) | 结果数 |  |
| search_at | DATETIME | 检索时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mob_message_receiver 消息接收

接口前缀：/api/mob/message-receiver

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| msg_id | BIGINT | msg_id |  |
| receiver_id | BIGINT | receiver_id |  |
| read_flag | VARCHAR(2) | 是否已读 |  |
| read_at | DATETIME | 阅读时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.21 报表统计

#### rpt_evaluation 计划执行考评

接口前缀：/api/rpt/evaluation

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 考评周期 |  |
| org_id | BIGINT | 被考评机构 |  |
| plan_exec_rate | DECIMAL(6,2) | 计划执行率 |  |
| task_completion_rate | DECIMAL(6,2) | 任务完成率 |  |
| scale_guarantee_rate | DECIMAL(6,2) | 尺度保证率 |  |
| hazard_rectify_rate | DECIMAL(6,2) | 隐患整改率 |  |
| score | DECIMAL(6,2) | 综合得分 |  |
| rank_no | VARCHAR(100) | 排名 |  |
| result_level | VARCHAR(128) | 优秀/良好/合格/不合格 |  |
| report_file_id | BIGINT | 考评报告 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_template 报模板

接口前缀：/api/rpt/template

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| template_code | DECIMAL(10,7) | template_code |  |
| template_name | DECIMAL(10,7) | 模板名称 |  |
| report_type | VARCHAR(128) | 类型 |  |
| biz_domain | VARCHAR(128) | 业务域 |  |
| content_config | VARCHAR(255) | JSON 内容配置 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_instance 报实例

接口前缀：/api/rpt/instance

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| template_id | DECIMAL(10,7) | template_id |  |
| report_period | VARCHAR(128) | 报告周期 |  |
| report_date | DATE | 生成日期 |  |
| org_id | BIGINT | 机构 |  |
| file_id | BIGINT | 报表文件 |  |
| status | VARCHAR(128) | 状态 |  |
| generated_by | VARCHAR(128) | 生成人 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_plan_summary 生产计划统计

接口前缀：/api/rpt/plan-summary

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 周期 |  |
| org_id | BIGINT | 机构 |  |
| plan_type | VARCHAR(128) | 计划类型 |  |
| plan_count | VARCHAR(128) | 计划数 |  |
| total_qty | VARCHAR(128) | 总工程量 |  |
| completed_qty | VARCHAR(128) | 已完成量 |  |
| resource_summary | VARCHAR(255) | JSON 资源配置汇总 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_plan_exec 计划执行统计

接口前缀：/api/rpt/plan-exec

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 周期 |  |
| org_id | BIGINT | 机构 |  |
| plan_id | BIGINT | plan_id |  |
| plan_completion_rate | DECIMAL(6,2) | 计划完成率 |  |
| task_exec_rate | DECIMAL(6,2) | 任务执行率 |  |
| timely_dispose_rate | DECIMAL(6,2) | 及时处置率 |  |
| overdue_rate | DECIMAL(6,2) | 逾期率 |  |
| compare_json | VARCHAR(255) | 计划执行对比 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_beacon_status 航标运行状态统计

接口前缀：/api/rpt/beacon-status

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| stat_date | DATE | 统计日期 |  |
| period_type | VARCHAR(128) | 周期类型 |  |
| total_count | VARCHAR(128) | 航标总数 |  |
| normal_count | VARCHAR(128) | 正常数 |  |
| abnormal_count | VARCHAR(128) | 异常数 |  |
| offline_count | VARCHAR(128) | 离线数 |  |
| fault_times | INT | 失常次数 |  |
| recovery_timely_rate | DECIMAL(6,2) | 恢复及时率 |  |
| normal_rate | DECIMAL(6,2) | 正常率 |  |
| trend_json | VARCHAR(255) | 趋势数据 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_beacon_static 航标静态信息统计

接口前缀：/api/rpt/beacon-static

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 周期 |  |
| dimension | VARCHAR(128) | 维度 |  |
| dimension_value | VARCHAR(128) | 维度值 |  |
| count | INT | 数量 |  |
| ratio | DECIMAL(6,2) | 占比 |  |
| structure_json | VARCHAR(255) | 结构分析 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_beacon_change 航标异动统计

接口前缀：/api/rpt/beacon-change

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 周期 |  |
| org_id | BIGINT | 机构 |  |
| change_type | VARCHAR(128) | 异动类型 |  |
| count | INT | 数量 |  |
| detail_json | VARCHAR(255) | 明细 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_beacon_material 航标器材使用统计

接口前缀：/api/rpt/beacon-material

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 周期 |  |
| material_id | BIGINT | material_id |  |
| consume_qty | VARCHAR(128) | 消耗量 |  |
| replace_freq | VARCHAR(128) | 更换频次 |  |
| use_efficiency | DECIMAL(6,2) | 使用效率 |  |
| stock_change | VARCHAR(128) | 库存变化 |  |
| trend_json | VARCHAR(255) | 趋势 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_terminal_online 终端在线状态统计

接口前缀：/api/rpt/terminal-online

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 周期 |  |
| terminal_id | BIGINT | 终端 |  |
| terminal_group | VARCHAR(128) | 终端分组 |  |
| total_count | VARCHAR(128) | 总数 |  |
| online_count | VARCHAR(128) | 在线数 |  |
| offline_count | VARCHAR(128) | 离线数 |  |
| fault_count | VARCHAR(128) | 故障数 |  |
| online_rate | DECIMAL(6,2) | 在线率 |  |
| comm_qualified_rate | DECIMAL(6,2) | 通信合格率 |  |
| data_integrity_rate | DECIMAL(6,2) | 数据完好率 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_hydro_series 水文气象时序统计

接口前缀：/api/rpt/hydro-series

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 周期 |  |
| station_id | BIGINT | station_id |  |
| metric_code | VARCHAR(128) | 要素 |  |
| max_value | VARCHAR(128) | 极值与均值 |  |
| min_value | VARCHAR(128) | 极值与均值 |  |
| avg_value | VARCHAR(128) | 极值与均值 |  |
| trend | VARCHAR(128) | 趋势 |  |
| cycle_desc | VARCHAR(255) | 周期分析 |  |
| series_json | VARCHAR(255) | 时序序列 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_ship_performance 船舶运营绩效

接口前缀：/api/rpt/ship-performance

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 周期 |  |
| ship_id | BIGINT | ship_id |  |
| attendance_rate | DECIMAL(6,2) | 出勤率 |  |
| work_hours | INT | 作业时长 |  |
| efficiency | DECIMAL(6,2) | 作业效率 |  |
| energy_level | VARCHAR(128) | 能耗水平 |  |
| maint_cost | DECIMAL(14,2) | 维保成本 |  |
| task_completion_rate | DECIMAL(6,2) | 任务完成率 |  |
| score | VARCHAR(128) | 绩效得分 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_metric_anomaly 报异常指标解读

接口前缀：/api/rpt/metric-anomaly

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| report_type | VARCHAR(128) | 报表类型 |  |
| report_instance_id | BIGINT | report_instance_id |  |
| metric_name | VARCHAR(128) | 指标 |  |
| metric_value | VARCHAR(128) | 指标值 |  |
| normal_range | VARCHAR(128) | 正常范围 |  |
| anomaly_type | VARCHAR(128) | 类型 |  |
| cause_analysis | VARCHAR(255) | 成因解读 |  |
| impact_analysis | VARCHAR(255) | 影响分析 |  |
| suggest | VARCHAR(255) | 建议 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### rpt_smart_suggest 智能编制建议

接口前缀：/api/rpt/smart-suggest

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| suggest_type | VARCHAR(255) | 类型 |  |
| basis | VARCHAR(128) | 依据 |  |
| content | VARCHAR(255) | 建议内容 |  |
| confidence | VARCHAR(128) | 置信度 |  |
| adopted_flag | VARCHAR(2) | 是否采纳 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.22 尺度发布

#### pub_scale_data 养护尺度数据

接口前缀：/api/pub/scale-data

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| catalog_id | BIGINT | 所属数据目录 |  |
| segment_id | BIGINT | 所属航段 |  |
| scale_type | VARCHAR(128) | plan/actual/forecast |  |
| depth | DECIMAL(8,2) | 水深 |  |
| width | DECIMAL(8,2) | 宽度 |  |
| bend_radius | DECIMAL(10,2) | 弯曲半径 |  |
| obstacle | VARCHAR(255) | 障碍物说明 |  |
| limit_condition | VARCHAR(255) | 限制条件 |  |
| valid_from | DATETIME | 有效时段 |  |
| valid_to | DATETIME | 有效时段 |  |
| data_source | VARCHAR(128) | auto/system/manual |  |
| audit_status | VARCHAR(128) | 待审核/已审核/退回 |  |
| publish_status | VARCHAR(128) | 未发布/已发布/已下线 |  |
| data_version | VARCHAR(20) | 数据版本 |  |
| editor_id | BIGINT | 编辑人 |  |
| edit_at | DATETIME | 编辑时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pub_data_catalog 尺度数据资源目录

接口前缀：/api/pub/data-catalog

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| catalog_code | VARCHAR(128) | catalog_code |  |
| catalog_name | VARCHAR(128) | 目录名称 |  |
| category_code | VARCHAR(128) | 分类编码 |  |
| data_type | VARCHAR(128) | 数据类型 |  |
| owner_org_id | BIGINT | 数据责任机构 |  |
| meta_json | VARCHAR(255) | JSON 元数据 |  |
| update_cycle | VARCHAR(128) | 更新周期 |  |
| publish_status | VARCHAR(128) | 发布状态 |  |
| security_level | VARCHAR(128) | 密级 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pub_edit_log 尺度数据编辑日志

接口前缀：/api/pub/edit-log

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| scale_id | BIGINT | scale_id |  |
| edit_type | VARCHAR(128) | 类型 |  |
| before_snapshot | VARCHAR(255) | JSON |  |
| after_snapshot | VARCHAR(255) | JSON |  |
| editor_id | BIGINT | 编辑人 |  |
| edit_at | DATETIME | 编辑时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pub_update_policy 数据更新策略

接口前缀：/api/pub/update-policy

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| catalog_id | BIGINT | catalog_id |  |
| data_type | VARCHAR(128) | 数据类型 |  |
| update_freq | DECIMAL(6,2) | 更新频率 |  |
| update_mode | VARCHAR(128) | 方式 |  |
| source_system | VARCHAR(128) | 来源系统 |  |
| enabled | VARCHAR(2) | 是否启用 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pub_release 尺度发布记录

接口前缀：/api/pub/release

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| release_no | VARCHAR(128) | release_no |  |
| release_type | VARCHAR(128) | 类型 |  |
| scale_ids | VARCHAR(255) | 发布数据集合 |  |
| period | VARCHAR(128) | 发布周期 |  |
| channel_ids | VARCHAR(255) | 发布渠道 |  |
| release_title | VARCHAR(128) | 发布标题 |  |
| content | VARCHAR(255) | 发布内容 |  |
| approval_instance_id | BIGINT | 审批实例 |  |
| release_at | DATETIME | 发布时间 |  |
| releaser_id | BIGINT | 发布人 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pub_channel 发布渠道配置

接口前缀：/api/pub/channel

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| channel_code | VARCHAR(128) | 渠道编码 |  |
| channel_name | VARCHAR(128) | 渠道名称 |  |
| channel_type | VARCHAR(128) | 渠道类型 |  |
| endpoint | VARCHAR(128) | 接口地址 |  |
| auth_config | VARCHAR(255) | JSON 鉴权配置 |  |
| enabled | VARCHAR(2) | 是否启用 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pub_push_log 渠道推送日志

接口前缀：/api/pub/push-log

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| release_id | BIGINT | release_id |  |
| channel_id | BIGINT | channel_id |  |
| target | VARCHAR(128) | 推送对象 |  |
| payload | VARCHAR(255) | JSON 报文 |  |
| push_at | DATETIME | 推送时间 |  |
| result | VARCHAR(128) | 结果 |  |
| response | VARCHAR(128) | 响应 |  |
| retry_count | INT | 重试次数 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pub_scale_alarm 发布尺度报警

接口前缀：/api/pub/scale-alarm

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| scale_id | BIGINT | scale_id |  |
| segment_id | BIGINT | segment_id |  |
| alarm_type | VARCHAR(128) | 类型 |  |
| alarm_value | VARCHAR(128) | 实测值 |  |
| threshold_value | VARCHAR(128) | 阈值 |  |
| notify_targets | VARCHAR(128) | 通知人员 |  |
| notify_channel | VARCHAR(128) | 通知方式 |  |
| notify_at | DATETIME | 通知时间 |  |
| alm_alarm_id | BIGINT | alm_alarm_id |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### pub_external_sync 外部平台汇聚

接口前缀：/api/pub/external-sync

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| target_system | DECIMAL(10,7) | 目标系统 |  |
| data_type | VARCHAR(128) | 数据类型 |  |
| batch_no | VARCHAR(128) | 批次号 |  |
| data_count | VARCHAR(128) | 数据量 |  |
| sync_at | DATETIME | 同步时间 |  |
| result | VARCHAR(128) | 结果 |  |
| receipt_no | VARCHAR(128) | 回执编号 |  |
| error_msg | VARCHAR(128) | 错误信息 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.23 一张图与电子航道图

#### enav_feature 航道空间要素

接口前缀：/api/enav/feature

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| chart_id | BIGINT | 所属海图版本 |  |
| feature_code | VARCHAR(128) | CJ-52 要素编码 |  |
| feature_type | VARCHAR(128) | 航道线/航标/泊位/禁航区/水深点/岸线 |  |
| feature_name | VARCHAR(200) | 要素名称 |  |
| attributes | VARCHAR(255) | 要素属性集 |  |
| geom | VARCHAR(100) | 空间几何 |  |
| layer_code | VARCHAR(128) | 所属图层编码 |  |
| biz_table | VARCHAR(128) | 关联业务表 |  |
| biz_id | BIGINT | 关联业务主键 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### enav_chart 电子航道图数据

接口前缀：/api/enav/chart

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| chart_code | VARCHAR(128) | chart_code |  |
| chart_name | VARCHAR(128) | 海图名称 |  |
| chart_format | VARCHAR(128) | 格式 |  |
| chart_scale | DECIMAL(6,2) | 比例尺 |  |
| chart_version | VARCHAR(128) | 版本 |  |
| publish_date | DATE | 发布日期 |  |
| bbox | VARCHAR(128) | 范围 |  |
| file_id | BIGINT | 数据文件 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### enav_render_rule 要素渲染规则

接口前缀：/api/enav/render-rule

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| feature_code | VARCHAR(128) | 要素编码 |  |
| render_standard | VARCHAR(128) | 渲染标准 |  |
| symbol_config | VARCHAR(255) | JSON 符号配置 |  |
| label_config | VARCHAR(255) | JSON 注记配置 |  |
| min_zoom | INT | 显示层级 |  |
| max_zoom | INT | 显示层级 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### viz_scene 可视化场景

接口前缀：/api/viz/scene

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| scene_name | VARCHAR(128) | 场景名称 |  |
| scene_type | VARCHAR(128) | 类型 |  |
| layout_config | VARCHAR(255) | JSON 布局 |  |
| org_id | BIGINT | 机构 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### viz_layer 可视化图层

接口前缀：/api/viz/layer

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| scene_id | BIGINT | scene_id |  |
| layer_name | VARCHAR(128) | 图层名称 |  |
| layer_type | VARCHAR(128) | 类型 |  |
| data_source | VARCHAR(128) | 数据源 |  |
| style_config | VARCHAR(255) | JSON 样式 |  |
| z_index | INT | 层级 |  |
| default_visible | VARCHAR(128) | 默认显示 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### viz_query_log 空间查询日志

接口前缀：/api/viz/query-log

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| user_id | BIGINT | user_id |  |
| query_type | VARCHAR(128) | 类型 |  |
| params | VARCHAR(255) | JSON 查询条件 |  |
| result_count | VARCHAR(128) | 结果数 |  |
| query_at | DATETIME | 查询时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### viz_compare 历年变化对比

接口前缀：/api/viz/compare

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| compare_type | VARCHAR(128) | 类型 |  |
| period_a | VARCHAR(128) | 对比期 |  |
| period_b | VARCHAR(128) | 对比期 |  |
| result_json | VARCHAR(255) | 对比结果 |  |
| geom_area | VARCHAR(255) | 分析范围 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### viz_metric_panel 专题指标面板

接口前缀：/api/viz/metric-panel

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| scene_id | BIGINT | scene_id |  |
| panel_name | VARCHAR(128) | 面板名称 |  |
| metric_codes | VARCHAR(128) | 指标集合 |  |
| chart_type | VARCHAR(128) | 图表类型 |  |
| config | VARCHAR(255) | JSON 配置 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.24 人工航道回淤分析

#### sil_survey_task 水文测量任务

接口前缀：/api/sil/survey-task

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_no | VARCHAR(128) | 任务编号 |  |
| task_name | VARCHAR(128) | 任务名称 |  |
| task_type | VARCHAR(128) | hydro_survey/depth_survey/sediment_surve |  |
| channel_id | BIGINT | 航道 |  |
| segment_ids | VARCHAR(200) | 涉及航段 |  |
| plan_start | DATE | 计划工期 |  |
| plan_end | DATE | 计划工期 |  |
| ship_id | BIGINT | 作业船舶 |  |
| device_ids | VARCHAR(200) | 测量设备 |  |
| leader_id | BIGINT | 负责人 |  |
| progress | DECIMAL(6,2) | 执行进度 |  |
| status | VARCHAR(128) | planned/doing/done/archived |  |
| archive_status | VARCHAR(128) | 未归档/已归档 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_forecast_result 淤积预报结果

接口前缀：/api/sil/forecast-result

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_id | BIGINT | 预报任务 |  |
| segment_id | BIGINT | 航段 |  |
| forecast_date | DATE | 预报日期 |  |
| forecast_type | VARCHAR(128) | short/long/depth |  |
| silt_thickness | DECIMAL(8,2) | 预报淤积厚度 |  |
| silt_range | DECIMAL(12,2) | 预报淤积范围 |  |
| direction | VARCHAR(50) | 发展方向 |  |
| forecast_depth | DECIMAL(8,2) | 预报水深 |  |
| confidence | DECIMAL(5,2) | 置信度 |  |
| data_version | VARCHAR(20) | 结果版本 |  |
| geom | VARCHAR(100) | 预报淤积区 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_device 回淤监测终端

接口前缀：/api/sil/device

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| device_code | VARCHAR(128) | device_code |  |
| device_name | VARCHAR(128) | 设备名称 |  |
| device_type | VARCHAR(128) | 类型 |  |
| model | VARCHAR(128) | 型号 |  |
| sn | VARCHAR(128) | 序列号 |  |
| install_position | VARCHAR(128) | 安装位置 |  |
| lon | DECIMAL(10,7) | 坐标 |  |
| lat | DECIMAL(10,7) | 坐标 |  |
| geom | DECIMAL(10,7) | 坐标 |  |
| channel_id | BIGINT | 关联航道航段 |  |
| segment_id | BIGINT | 关联航道航段 |  |
| use_date | DATETIME | 投用时间 |  |
| run_status | VARCHAR(128) | 运行状态 |  |
| maint_org_id | BIGINT | 维护单位 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_device_maint 回淤终端运维

接口前缀：/api/sil/device-maint

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| device_id | BIGINT | device_id |  |
| maint_type | VARCHAR(128) | 类型 |  |
| maint_date | DATE | 维护日期 |  |
| fault_desc | VARCHAR(255) | 故障描述 |  |
| handle_desc | VARCHAR(255) | 处理说明 |  |
| operator | VARCHAR(128) | 维护人 |  |
| next_date | VARCHAR(128) | 下次维护 |  |
| attachment_ids | VARCHAR(255) | 附件 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_monitor_data 回淤监测感知数据

接口前缀：/api/sil/monitor-data

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| device_id | BIGINT | device_id |  |
| station_id | BIGINT | 关联监测站 |  |
| metric_code | VARCHAR(128) | 要素 |  |
| obs_time | DATETIME | 观测时间 |  |
| value | VARCHAR(128) | 观测值 |  |
| lon | DECIMAL(10,7) | 位置 |  |
| lat | DECIMAL(10,7) | 位置 |  |
| quality_flag | VARCHAR(128) | 质量标记 |  |
| data_source | VARCHAR(128) | 来源 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_data_quality 回淤数据质控

接口前缀：/api/sil/data-quality

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| data_id | BIGINT | data_id |  |
| source_batch | VARCHAR(128) | 来源批次 |  |
| issue_type | VARCHAR(128) | 类型 |  |
| description | VARCHAR(255) | 描述 |  |
| diagnose_result | VARCHAR(128) | 诊断结果 |  |
| handle_method | VARCHAR(128) | 处理方式 |  |
| handle_result | VARCHAR(128) | 处理结果 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_multisource 多源测量数据汇聚

接口前缀：/api/sil/multisource

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| data_type | VARCHAR(128) | 类型 |  |
| source_system | VARCHAR(128) | 来源系统 |  |
| survey_task_id | BIGINT | survey_task_id |  |
| survey_date | DATE | 测量日期 |  |
| spatial_ref | VARCHAR(128) | 空间基准 |  |
| point_count | VARCHAR(128) | 点数 |  |
| file_id | BIGINT | 数据文件 |  |
| align_status | VARCHAR(128) | 对齐状态 |  |
| quality_status | VARCHAR(128) | 质量状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_depth_compare 水深变化对比

接口前缀：/api/sil/depth-compare

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| survey_a_id | BIGINT | 对比期次 |  |
| survey_b_id | BIGINT | 对比期次 |  |
| compare_type | VARCHAR(128) | 对比类型 |  |
| silt_thickness_avg | DECIMAL(12,3) | 淤积厚度 |  |
| silt_thickness_max | DECIMAL(12,3) | 淤积厚度 |  |
| scour_depth | DECIMAL(12,3) | 冲刷强度 |  |
| change_area | DECIMAL(12,3) | 变化面积 |  |
| change_trend | VARCHAR(128) | 变化趋势 |  |
| result_file_id | BIGINT | 成果文件 |  |
| geom | DECIMAL(10,7) | GEO_POLY 变化区域 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_terrain_model 水下地形重构

接口前缀：/api/sil/terrain-model

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| model_type | VARCHAR(128) | 类型 |  |
| survey_ids | VARCHAR(255) | 数据来源 |  |
| resolution | DECIMAL(6,2) | 分辨率 |  |
| file_id | BIGINT | 成果文件 |  |
| build_date | DATE | 构建日期 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_feature 淤积特征提取

接口前缀：/api/sil/feature

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| survey_period | VARCHAR(128) | 数据期次 |  |
| silt_thickness | DECIMAL(12,3) | 淤积厚度 |  |
| silt_area | DECIMAL(12,3) | 淤积面积 |  |
| silt_volume | DECIMAL(12,3) | 淤积体积 |  |
| intensity_level | VARCHAR(128) | 强度等级 |  |
| gravity_lon | DECIMAL(10,7) | 淤积重心 |  |
| gravity_lat | DECIMAL(10,7) | 淤积重心 |  |
| high_freq_area | DECIMAL(12,3) | 高发区域 |  |
| trend_desc | VARCHAR(255) | 发展趋势 |  |
| geom | DECIMAL(10,7) | GEO_POLY 淤积分布 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_model 回淤分析模型

接口前缀：/api/sil/model

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| model_name | VARCHAR(128) | 模型名称 |  |
| model_type | VARCHAR(128) | 类型 |  |
| model_version | VARCHAR(128) | 版本 |  |
| algorithm_desc | VARCHAR(255) | 算法说明 |  |
| input_params | VARCHAR(255) | JSON 输入参数 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_model_param 模型率定参数

接口前缀：/api/sil/model-param

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| model_id | BIGINT | model_id |  |
| param_name | VARCHAR(128) | 参数名 |  |
| param_value | VARCHAR(128) | 参数值 |  |
| unit | VARCHAR(128) | 单位 |  |
| calib_period | DECIMAL(6,2) | 率定周期 |  |
| calib_by | DECIMAL(6,2) | 率定人 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_model_validation 模型验证

接口前缀：/api/sil/model-validation

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| model_id | BIGINT | model_id |  |
| validate_period | VARCHAR(128) | 验证期 |  |
| observed_ref | VARCHAR(128) | 实测数据来源 |  |
| mae | VARCHAR(128) | 平均绝对误差 |  |
| rmse | VARCHAR(128) | 均方根误差 |  |
| accuracy | VARCHAR(128) | 精度 |  |
| conclusion | VARCHAR(255) | 验证结论 |  |
| validate_at | DATETIME | 验证时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_forecast_task 淤积预报任务

接口前缀：/api/sil/forecast-task

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_no | VARCHAR(128) | task_no |  |
| model_id | BIGINT | model_id |  |
| forecast_type | DECIMAL(10,7) | 类型 |  |
| forecast_range | VARCHAR(128) | 预报时效 |  |
| start_date | VARCHAR(128) | 预报期 |  |
| end_date | VARCHAR(128) | 预报期 |  |
| segment_ids | VARCHAR(255) | 预报航段 |  |
| input_data_ref | VARCHAR(128) | 输入数据批次 |  |
| run_status | VARCHAR(128) | 运行状态 |  |
| run_at | DATETIME | 运行时间 |  |
| operator | VARCHAR(128) | 操作人 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_period_stat 周期性淤积统计

接口前缀：/api/sil/period-stat

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period_type | VARCHAR(128) | 周期类型 |  |
| period | VARCHAR(128) | 周期 |  |
| segment_id | BIGINT | segment_id |  |
| silt_volume | DECIMAL(12,3) | 淤积量 |  |
| silt_rate | DECIMAL(6,2) | 淤积速率 |  |
| accum_thickness | DECIMAL(12,3) | 累积厚度 |  |
| rule_desc | VARCHAR(255) | 规律描述 |  |
| trend_json | VARCHAR(255) | 趋势序列 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_depth_forecast 航道水深预报

接口前缀：/api/sil/depth-forecast

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_id | BIGINT | task_id |  |
| segment_id | BIGINT | segment_id |  |
| forecast_date | DATE | 预报日期 |  |
| water_level | VARCHAR(128) | 水位 |  |
| tide | VARCHAR(128) | 潮汐 |  |
| weather | VARCHAR(128) | 气象条件 |  |
| forecast_depth | DECIMAL(12,3) | 预报水深 |  |
| navigable_depth | DECIMAL(12,3) | 可通航水深 |  |
| condition_desc | VARCHAR(255) | 通航条件 |  |
| geom | DECIMAL(10,7) | GEO_POLY 预报分布 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_threshold 淤积预警阈值

接口前缀：/api/sil/threshold

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| channel_level | VARCHAR(128) | 航道等级 |  |
| threshold_type | VARCHAR(128) | 类型 |  |
| level | VARCHAR(128) | 等级 |  |
| threshold_value | VARCHAR(128) | 阈值 |  |
| effective_from | VARCHAR(128) | 有效期 |  |
| effective_to | VARCHAR(128) | 有效期 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_alarm 淤积预警

接口前缀：/api/sil/alarm

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| alm_alarm_id | BIGINT | alm_alarm_id |  |
| segment_id | BIGINT | segment_id |  |
| alarm_type | VARCHAR(128) | 类型 |  |
| alarm_level | VARCHAR(128) | 等级 |  |
| threshold_id | BIGINT | threshold_id |  |
| forecast_result_id | BIGINT | forecast_result_id |  |
| alarm_value | VARCHAR(128) | 触发值 |  |
| threshold_value | VARCHAR(128) | 阈值 |  |
| alarm_time | DATETIME | 预警时间 |  |
| affected_length | DECIMAL(12,3) | 影响长度 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_impact 淤积影响范围

接口前缀：/api/sil/impact

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| alarm_id | BIGINT | alarm_id |  |
| segment_ids | VARCHAR(255) | 影响航段 |  |
| nav_risk | VARCHAR(128) | 通航风险 |  |
| restricted_ship_types | VARCHAR(128) | 受限船型 |  |
| affected_area | DECIMAL(12,3) | 影响范围 |  |
| risk_level | VARCHAR(128) | 风险等级 |  |
| description | VARCHAR(255) | 说明 |  |
| geom | DECIMAL(10,7) | GEO_POLY |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_forecast_compare 预报实测对比

接口前缀：/api/sil/forecast-compare

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| forecast_result_id | BIGINT | forecast_result_id |  |
| observed_survey_id | BIGINT | 实测数据 |  |
| forecast_value | VARCHAR(128) | 预报值 |  |
| actual_value | VARCHAR(128) | 实测值 |  |
| error_value | VARCHAR(128) | 误差 |  |
| error_rate | DECIMAL(6,2) | 误差率 |  |
| compare_at | DATETIME | 对比时间 |  |
| optimize_suggest | VARCHAR(255) | 参数优化建议 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_alarm_disposal 淤积预警处置

接口前缀：/api/sil/alarm-disposal

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| alarm_id | BIGINT | alarm_id |  |
| receiver_id | BIGINT | 接收人 |  |
| receive_at | DATETIME | 接收时间 |  |
| handle_at | DATETIME | 处置时间 |  |
| measure | VARCHAR(255) | 处理措施 |  |
| review_result | VARCHAR(128) | 复核结果 |  |
| review_by | VARCHAR(128) | 复核人 |  |
| close_status | VARCHAR(128) | 销号状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_archive 预报成果归档

接口前缀：/api/sil/archive

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| result_type | VARCHAR(128) | 类型 |  |
| task_id | BIGINT | task_id |  |
| report_id | BIGINT | 关联报告 |  |
| data_version | VARCHAR(128) | 版本 |  |
| archive_at | DATETIME | 归档时间 |  |
| archiver_id | BIGINT | 归档人 |  |
| retention | VARCHAR(128) | 保存期限 |  |
| file_id | BIGINT | 成果文件 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_maint_timing 养护时机推荐

接口前缀：/api/sil/maint-timing

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| silt_trend | VARCHAR(128) | 淤积趋势 |  |
| weather_window | VARCHAR(128) | 气象窗口 |  |
| tide_window | VARCHAR(128) | 潮汐窗口 |  |
| nav_pressure | VARCHAR(128) | 通航压力 |  |
| recommend_start | VARCHAR(128) | 推荐时段 |  |
| recommend_end | VARCHAR(128) | 推荐时段 |  |
| reason | VARCHAR(255) | 推荐理由 |  |
| score | VARCHAR(128) | 推荐分值 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_dredge_priority 疏浚优先级

接口前缀：/api/sil/dredge-priority

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| risk_level | VARCHAR(128) | 风险等级 |  |
| obstruction_degree | VARCHAR(128) | 碍航程度 |  |
| nav_density | VARCHAR(128) | 通航密度 |  |
| urgency | VARCHAR(128) | 紧急程度 |  |
| priority_score | VARCHAR(128) | 优先级得分 |  |
| rank_no | INT | 排序 |  |
| period | VARCHAR(128) | 周期 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_dredge_volume 疏浚工程量

接口前缀：/api/sil/dredge-volume

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| priority_id | BIGINT | priority_id |  |
| silt_area | DECIMAL(12,3) | 疏浚面积 |  |
| avg_thickness | DECIMAL(12,3) | 平均厚度 |  |
| dredge_volume | DECIMAL(12,3) | 疏浚方量 |  |
| work_zone | VARCHAR(128) | 作业区段 |  |
| calc_method | VARCHAR(128) | 计算方式 |  |
| list_json | VARCHAR(255) | 工程量清单 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_maint_scheme 养护方案建议

接口前缀：/api/sil/maint-scheme

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| forecast_ref | VARCHAR(128) | 预报依据 |  |
| maint_content | VARCHAR(255) | 养护内容 |  |
| work_method | VARCHAR(128) | 作业方式 |  |
| resource_config | VARCHAR(255) | JSON 资源配置 |  |
| schedule | VARCHAR(128) | 工期安排 |  |
| cost_estimate | DECIMAL(14,2) | 费用估算 |  |
| data_version | VARCHAR(128) | 版本 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_multi_period 多期淤积对比

接口前缀：/api/sil/multi-period

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| segment_id | BIGINT | segment_id |  |
| periods | VARCHAR(128) | 对比期次集合 |  |
| distribution_diff | VARCHAR(128) | 分布差异 |  |
| thickness_diff | DECIMAL(12,3) | 厚度差异 |  |
| change_volume | DECIMAL(12,3) | 变化量 |  |
| governance_effect | VARCHAR(128) | 治理效果 |  |
| chart_file_id | BIGINT | 对比图件 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_capacity 尺度保障能力评估

接口前缀：/api/sil/capacity

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 周期 |  |
| region_code | VARCHAR(128) | 区域 |  |
| segment_id | BIGINT | segment_id |  |
| forecast_ref | VARCHAR(128) | 预报依据 |  |
| scale_standard_id | BIGINT | scale_standard_id |  |
| guarantee_rate | DECIMAL(6,2) | 达标率 |  |
| assess_level | VARCHAR(128) | 保障水平 |  |
| risk_points | VARCHAR(128) | 风险点 |  |
| report_file_id | BIGINT | 评估报告 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_resource 养护资源配置建议

接口前缀：/api/sil/resource

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| task_id | BIGINT | task_id |  |
| segment_id | BIGINT | segment_id |  |
| ship_config | VARCHAR(255) | JSON 船舶配置 |  |
| person_config | VARCHAR(255) | JSON 人员配置 |  |
| material_config | VARCHAR(255) | JSON 物资配置 |  |
| basis | VARCHAR(128) | 依据 |  |
| cost_estimate | DECIMAL(14,2) | 费用估算 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_typhoon 台风后淤积评估

接口前缀：/api/sil/typhoon

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| typhoon_name | VARCHAR(128) | 台风名称 |  |
| typhoon_no | VARCHAR(128) | 台风编号 |  |
| before_survey_id | BIGINT | 台风前测量 |  |
| after_survey_id | BIGINT | 台风后测量 |  |
| silt_increment | VARCHAR(128) | 淤积增量 |  |
| obstruction_desc | VARCHAR(255) | 碍航情况 |  |
| resume_condition | VARCHAR(128) | 复航条件 |  |
| assess_at | DATETIME | 评估时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_cost_benefit 降本增效评估

接口前缀：/api/sil/cost-benefit

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(128) | 周期 |  |
| project_id | BIGINT | 关联养护工程 |  |
| maint_cost | DECIMAL(14,2) | 养护成本 |  |
| saved_days | VARCHAR(128) | 节约工期 |  |
| efficiency_gain | DECIMAL(6,2) | 效率提升 |  |
| reduced_dredge_volume | DECIMAL(12,3) | 减少疏浚量 |  |
| benefit_amount | DECIMAL(14,2) | 效益金额 |  |
| report_file_id | BIGINT | 评估报告 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### sil_decision_report 回淤决策成果

接口前缀：/api/sil/decision-report

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| report_type | VARCHAR(128) | 类型 |  |
| period | VARCHAR(128) | 周期 |  |
| segment_ids | VARCHAR(255) | 涉及航段 |  |
| content | VARCHAR(255) | TEXT 报告正文 |  |
| chart_ids | VARCHAR(255) | 图表集合 |  |
| map_config | VARCHAR(255) | JSON 一张图配置 |  |
| file_id | BIGINT | 导出文件 |  |
| export_at | DATETIME | 导出时间 |  |
| report_by | VARCHAR(128) | 编制人 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.25 接口集成

#### int_system 外部系统

接口前缀：/api/intg/system

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| system_code | VARCHAR(128) | 系统编码 |  |
| system_name | VARCHAR(128) | 系统名称 |  |
| system_type | VARCHAR(128) | 监测/海图/生产/调度/政务/部级 |  |
| direction | VARCHAR(128) | input/output/bidirectional |  |
| protocol | VARCHAR(128) | MQTT/RESTful/WebSocket/SSE/Database/File |  |
| endpoint | VARCHAR(500) | 接入地址 |  |
| owner_org_id | BIGINT | 责任单位 |  |
| status | VARCHAR(128) | 启用/停用 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### int_interface 接口定义

接口前缀：/api/intg/interface

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| system_id | BIGINT | system_id |  |
| interface_code | VARCHAR(128) | interface_code |  |
| interface_name | VARCHAR(128) | 接口名称 |  |
| data_content | VARCHAR(255) | 数据内容 |  |
| direction | VARCHAR(128) | 方向 |  |
| protocol | VARCHAR(128) | 协议 |  |
| frequency | DECIMAL(6,2) | 频率 |  |
| last_sync_at | DATETIME | 最近同步时间 |  |
| status | VARCHAR(128) | 状态 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### int_sync_log 数据交换日志

接口前缀：/api/intg/sync-log

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| interface_id | BIGINT | interface_id |  |
| batch_no | VARCHAR(128) | 批次号 |  |
| sync_type | VARCHAR(128) | 类型 |  |
| data_count | VARCHAR(128) | 数据量 |  |
| success_count | VARCHAR(128) | 成功数 |  |
| fail_count | VARCHAR(128) | 失败数 |  |
| start_at | DATETIME | 起止时间 |  |
| end_at | DATETIME | 起止时间 |  |
| result | VARCHAR(128) | 结果 |  |
| error_msg | VARCHAR(128) | 错误信息 |  |
| payload_sample | VARCHAR(255) | 报文样例 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.26 船舶智能机务管理

#### mro_device 船舶设备档案

接口前缀：/api/mro/device

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| device_no | VARCHAR(50) | 设备编号 |  |
| ship_id | BIGINT | 所属船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| device_system | VARCHAR(20) | 设备系统 | 字典 mro_device_system |
| device_name | VARCHAR(100) | 设备名称 |  |
| model_spec | VARCHAR(100) | 型号规格 |  |
| manufacturer | VARCHAR(100) | 生产厂家 |  |
| factory_date | DATE | 出厂日期 |  |
| use_date | DATE | 投用日期 |  |
| rated_param | VARCHAR(255) | 额定参数 |  |
| design_life | DECIMAL(8,1) | 设计寿命 |  |
| life_unit | VARCHAR(20) | 寿命单位 | 字典 mro_life_unit |
| total_runtime | DECIMAL(10,1) | 累计运行时长(h) |  |
| maintain_cycle | DECIMAL(8,1) | 厂家建议维保周期 |  |
| cycle_unit | VARCHAR(20) | 周期单位 | 字典 mro_life_unit |
| status | VARCHAR(20) | 当前状态 | 字典 mro_device_status |
| doc_no | VARCHAR(255) | 技术资料 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_hazard_kb 安全隐患知识库

接口前缀：/api/mro/hazard-kb

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| hazard_code | VARCHAR(50) | 隐患编码 |  |
| hazard_category | VARCHAR(20) | 隐患分类 | 字典 mro_hazard_category |
| hazard_name | VARCHAR(100) | 隐患名称 |  |
| hazard_desc | VARCHAR(255) | 隐患描述 |  |
| risk_level | VARCHAR(20) | 风险等级 | 字典 mro_risk_level |
| judge_criteria | VARCHAR(255) | 判定标准 |  |
| prevention | VARCHAR(255) | 防范措施 |  |
| rectify_requirement | VARCHAR(255) | 整改要求 |  |
| typical_case | VARCHAR(255) | 典型案例 |  |
| applicable_ship_type | VARCHAR(200) | 适用船型 |  |
| version | VARCHAR(20) | 版本号 |  |
| use_count | INT | 引用次数 |  |
| status | VARCHAR(20) | 状态 | 字典 mro_hazard_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_check_tpl 安全检查模板

接口前缀：/api/mro/check-tpl

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| tpl_no | VARCHAR(50) | 模板编号 |  |
| tpl_name | VARCHAR(100) | 模板名称 |  |
| check_type | VARCHAR(20) | 检查类型 | 字典 mro_check_type |
| vessel_type | VARCHAR(20) | 适用船型 | 字典 vessel_type |
| item_count | INT | 检查项数 |  |
| standard_ref | VARCHAR(200) | 标准依据 |  |
| version | VARCHAR(20) | 版本号 |  |
| effective_date | DATE | 生效日期 |  |
| status | VARCHAR(20) | 状态 | 字典 mro_tpl_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_safety_check 安全检查单

接口前缀：/api/mro/safety-check

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| check_no | VARCHAR(50) | 检查单号 |  |
| ship_id | BIGINT | 受检船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| vessel_type | VARCHAR(20) | 船型 | 字典 vessel_type |
| unit_name | VARCHAR(100) | 管理单位 |  |
| check_type | VARCHAR(20) | 检查类型 | 字典 mro_check_type |
| check_date | DATE | 检查日期 |  |
| check_org | VARCHAR(100) | 检查机构 |  |
| checkers | VARCHAR(100) | 检查人员 |  |
| standard_ref | VARCHAR(200) | 标准依据 |  |
| total_items | INT | 检查项数 |  |
| pass_items | INT | 合格项数 |  |
| issue_count | INT | 问题数 |  |
| high_risk_count | INT | 高风险问题数 |  |
| conclusion | VARCHAR(20) | 检查结论 | 字典 mro_check_conclusion |
| status | VARCHAR(20) | 状态 | 字典 mro_check_status |
| overdue_days | INT | 逾期天数 |  |
| duplicate_flag | VARCHAR(10) | 重复检查 | 字典 mro_yes_no |
| close_date | DATE | 闭环日期 |  |
| attachment | VARCHAR(255) | 附件 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_safety_check_item 安全检查项

接口前缀：/api/mro/safety-check-item

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| check_id | BIGINT | 检查单ID |  |
| check_no | VARCHAR(50) | 检查单号 |  |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| item_name | VARCHAR(150) | 检查项名称 |  |
| hazard_id | BIGINT | 关联隐患ID |  |
| hazard_name | VARCHAR(150) | 关联隐患 |  |
| check_result | VARCHAR(20) | 检查结果 | 字典 mro_check_result |
| issue_desc | VARCHAR(255) | 问题描述 |  |
| risk_level | VARCHAR(20) | 风险等级 | 字典 mro_risk_level |
| rectify_deadline | DATE | 整改期限 |  |
| rectify_owner | VARCHAR(50) | 整改责任人 |  |
| overdue_flag | VARCHAR(10) | 是否逾期 | 字典 mro_yes_no |
| rectify_result | VARCHAR(255) | 整改结果 |  |
| rectify_date | DATE | 整改完成日期 |  |
| recheck_result | VARCHAR(20) | 复查结果 | 字典 mro_recheck_result |
| rechecker | VARCHAR(50) | 复查人 |  |
| recheck_at | DATETIME | 复查时间 |  |
| item_status | VARCHAR(20) | 检查项状态 | 字典 mro_item_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_maint_item 维保项目配置

接口前缀：/api/mro/maint-item

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| item_no | VARCHAR(50) | 项目编号 |  |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| device_id | BIGINT | 设备ID |  |
| device_name | VARCHAR(100) | 设备名称 |  |
| item_name | VARCHAR(150) | 项目名称 |  |
| maint_type | VARCHAR(20) | 维保类型 | 字典 mro_maint_type |
| cycle_type | VARCHAR(20) | 周期类型 | 字典 mro_cycle_type |
| cycle_value | DECIMAL(8,1) | 周期值 |  |
| vendor_cycle | DECIMAL(8,1) | 厂家建议周期 |  |
| last_date | DATE | 上次执行日期 |  |
| last_runtime | DECIMAL(10,1) | 上次执行运行时长(h) |  |
| duty_team | VARCHAR(100) | 责任班组 |  |
| std_hours | DECIMAL(6,1) | 标准工时(h) |  |
| est_cost | DECIMAL(12,2) | 预估费用(元) |  |
| spare_name | VARCHAR(150) | 所需备件 |  |
| advise_cycle | DECIMAL(8,1) | 建议周期 |  |
| advise_reason | VARCHAR(255) | 调整依据 |  |
| status | VARCHAR(20) | 状态 | 字典 mro_tpl_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_maint_plan 维保保养计划

接口前缀：/api/mro/maint-plan

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| plan_no | VARCHAR(50) | 计划号 |  |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| device_id | BIGINT | 设备ID |  |
| device_name | VARCHAR(100) | 设备名称 |  |
| device_system | VARCHAR(20) | 设备系统 | 字典 mro_device_system |
| maint_type | VARCHAR(20) | 维保类型 | 字典 mro_maint_type |
| item_name | VARCHAR(150) | 维保项目 |  |
| planned_date | DATE | 计划日期 |  |
| cycle_days | INT | 周期天数 |  |
| basis | VARCHAR(20) | 生成依据 | 字典 mro_maint_basis |
| source | VARCHAR(20) | 来源 | 字典 mro_maint_source |
| status | VARCHAR(20) | 状态 | 字典 mro_maint_status |
| remind_date | DATE | 提醒时间 |  |
| exec_user | VARCHAR(50) | 执行人 |  |
| actual_date | DATE | 实际完成日期 |  |
| work_content | VARCHAR(255) | 工作内容 |  |
| cost | DECIMAL(12,2) | 费用(元) |  |
| req_no | VARCHAR(50) | 关联领用单 |  |
| approve_status | VARCHAR(20) | 审批状态 | 字典 mro_approve_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_energy 船舶能耗记录

接口前缀：/api/mro/energy

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| record_no | VARCHAR(50) | 记录编号 |  |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| stat_date | DATE | 统计日期 |  |
| voyage_no | VARCHAR(50) | 航次 |  |
| work_type | VARCHAR(20) | 作业类型 | 字典 mro_work_type |
| fuel_type | VARCHAR(20) | 燃油类型 | 字典 mro_fuel_type |
| fuel_qty | DECIMAL(12,2) | 燃油消耗(L) |  |
| power_qty | DECIMAL(12,2) | 电耗(kWh) |  |
| fuel_price | DECIMAL(8,2) | 燃油单价(元/L) |  |
| power_price | DECIMAL(8,2) | 电价(元/kWh) |  |
| voyage_distance | DECIMAL(10,2) | 航行里程(nm) |  |
| work_hours | DECIMAL(8,2) | 作业时长(h) |  |
| work_volume | DECIMAL(12,2) | 作业量(m³) |  |
| energy_total | DECIMAL(12,2) | 综合能耗(kgce) |  |
| navigate_unit | DECIMAL(10,3) | 航行单耗(L/n mile) |  |
| volume_unit | DECIMAL(10,4) | 方量单耗(L/m³) |  |
| data_source | VARCHAR(20) | 数据来源 | 字典 mro_energy_source |
| status | VARCHAR(20) | 状态 | 字典 mro_data_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_energy_benchmark 能耗标杆

接口前缀：/api/mro/energy-benchmark

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| benchmark_no | VARCHAR(50) | 标杆编号 |  |
| ship_type | VARCHAR(20) | 船型 | 字典 vessel_type |
| work_type | VARCHAR(20) | 作业类型 | 字典 mro_work_type |
| period | VARCHAR(20) | 周期 | 字典 mro_period |
| stat_year | INT | 年度 |  |
| benchmark_value | DECIMAL(10,3) | 标杆值 |  |
| unit | VARCHAR(20) | 计量单位 |  |
| source | VARCHAR(20) | 标杆来源 | 字典 mro_benchmark_source |
| effective_date | DATE | 生效时间 |  |
| status | VARCHAR(20) | 状态 | 字典 mro_tpl_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_dredge_efficiency 挖泥作业统计

接口前缀：/api/mro/dredge-efficiency

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| stat_no | VARCHAR(50) | 统计编号 |  |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| task_name | VARCHAR(150) | 关联养护任务 |  |
| stat_date | DATE | 统计日期 |  |
| shift | VARCHAR(20) | 班次 | 字典 mro_shift |
| work_hours | DECIMAL(8,2) | 施工时长(h) |  |
| running_hours | DECIMAL(8,2) | 运转时间(h) |  |
| standby_hours | DECIMAL(8,2) | 停工等待时间(h) |  |
| volume | DECIMAL(12,2) | 有效挖方量(m³) |  |
| fuel_qty | DECIMAL(12,2) | 燃油消耗(L) |  |
| power_qty | DECIMAL(12,2) | 电力消耗(kWh) |  |
| fuel_price | DECIMAL(8,2) | 燃油单价(元/L) |  |
| power_price | DECIMAL(8,2) | 电价(元/kWh) |  |
| time_util | DECIMAL(6,2) | 时间利用率(%) |  |
| stop_rate | DECIMAL(6,2) | 停工率(%) |  |
| hour_productivity | DECIMAL(10,2) | 小时生产率(m³/h) |  |
| productivity | DECIMAL(10,2) | 生产效率(m³/h) |  |
| ship_productivity | DECIMAL(10,2) | 船产率(m³/天) |  |
| unit_energy | DECIMAL(10,4) | 单位能耗(kgce/m³) |  |
| cost | DECIMAL(14,2) | 成本(元) |  |
| efficiency_level | VARCHAR(20) | 效率等级 | 字典 mro_eff_level |
| status | VARCHAR(20) | 状态 | 字典 mro_data_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_tech_status_eval 技术状态评估

接口前缀：/api/mro/tech-status-eval

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| eval_no | VARCHAR(50) | 评估编号 |  |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| eval_date | DATE | 评估日期 |  |
| model_version | VARCHAR(20) | 模型版本 |  |
| main_score | DECIMAL(6,2) | 主机得分 |  |
| aux_score | DECIMAL(6,2) | 辅机得分 |  |
| nav_score | DECIMAL(6,2) | 导航得分 |  |
| aid_score | DECIMAL(6,2) | 助航得分 |  |
| hull_score | DECIMAL(6,2) | 船体得分 |  |
| health_index | DECIMAL(6,2) | 健康指数 |  |
| aging_degree | DECIMAL(6,2) | 老化程度(%) |  |
| risk_level | VARCHAR(20) | 风险等级 | 字典 mro_eval_risk |
| eval_conclusion | VARCHAR(255) | 评估结论 |  |
| maint_advice | VARCHAR(255) | 维修建议 |  |
| status | VARCHAR(20) | 状态 | 字典 mro_eval_status |
| eval_user | VARCHAR(50) | 评估人 |  |
| confirm_user | VARCHAR(50) | 确认人 |  |
| report_file | VARCHAR(255) | 报告文件 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_spare_part_forecast 备件消耗预测

接口前缀：/api/mro/spare-part-forecast

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| forecast_no | VARCHAR(50) | 预测编号 |  |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| part_name | VARCHAR(100) | 备件名称 |  |
| part_spec | VARCHAR(100) | 规格 |  |
| device_system | VARCHAR(20) | 所属设备 | 字典 mro_device_system |
| part_type | VARCHAR(20) | 备件类型 | 字典 mro_part_type |
| forecast_period | VARCHAR(20) | 预测周期 | 字典 mro_forecast_period |
| history_qty | DECIMAL(10,2) | 历史消耗量 |  |
| forecast_qty | DECIMAL(10,2) | 预测需求量 |  |
| qty_unit | VARCHAR(20) | 单位 |  |
| replace_node | DATE | 更换节点 |  |
| confidence | VARCHAR(10) | 置信度 | 字典 mro_confidence |
| stock_qty | DECIMAL(10,2) | 当前库存 |  |
| suggest_qty | DECIMAL(10,2) | 建议采购量 |  |
| model_version | VARCHAR(20) | 模型版本 |  |
| gen_time | DATETIME | 生成时间 |  |
| confirm_status | VARCHAR(20) | 确认状态 | 字典 mro_confirm_status |
| ignore_reason | VARCHAR(255) | 忽略原因 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_repair_forecast 维修技改建议

接口前缀：/api/mro/repair-forecast

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| advice_no | VARCHAR(50) | 建议编号 |  |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| device_system | VARCHAR(20) | 设备系统 | 字典 mro_device_system |
| forecast_type | VARCHAR(20) | 预测类型 | 字典 mro_forecast_type |
| necessity | VARCHAR(20) | 必要性 | 字典 mro_necessity |
| best_timing | VARCHAR(50) | 最佳实施时机 |  |
| content | VARCHAR(255) | 技改内容 |  |
| budget_value | DECIMAL(12,2) | 预算建议(万元) |  |
| budget_note | VARCHAR(255) | 预算依据 |  |
| plan_desc | VARCHAR(255) | 实施计划 |  |
| basis_desc | VARCHAR(255) | 依据说明 |  |
| model_version | VARCHAR(20) | 模型版本 |  |
| gen_time | DATETIME | 生成时间 |  |
| audit_status | VARCHAR(20) | 审核状态 | 字典 mro_advice_status |
| audit_user | VARCHAR(50) | 审核人 |  |
| audit_time | DATETIME | 审核时间 |  |
| reject_reason | VARCHAR(255) | 否决原因 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_lifecycle 机务全生命周期

接口前缀：/api/mro/lifecycle

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| event_no | VARCHAR(50) | 事件编号 |  |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| stage | VARCHAR(20) | 阶段 | 字典 mro_life_stage |
| event_date | DATE | 事件日期 |  |
| event_type | VARCHAR(100) | 事件类型 |  |
| event_desc | VARCHAR(255) | 事件描述 |  |
| cost | DECIMAL(12,2) | 费用(元) |  |
| doc_no | VARCHAR(255) | 技术资料 |  |
| operator | VARCHAR(50) | 经办人 |  |
| related_biz | VARCHAR(100) | 关联业务 |  |
| data_source | VARCHAR(20) | 数据来源 | 字典 mro_life_source |
| source_flag | VARCHAR(10) | 补录标记 | 字典 mro_yes_no |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mro_fault 故障记录

接口前缀：/api/mro/fault

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| fault_no | VARCHAR(50) | 故障编号 |  |
| ship_id | BIGINT | 船舶ID |  |
| ship_name | VARCHAR(100) | 船名 |  |
| vessel_no | VARCHAR(50) | 船舶编码 |  |
| unit_name | VARCHAR(100) | 管理单位 |  |
| device_id | BIGINT | 设备ID |  |
| device_name | VARCHAR(100) | 设备名称 |  |
| discover_time | DATETIME | 发现时间 |  |
| fault_desc | VARCHAR(255) | 故障现象 |  |
| fault_level | VARCHAR(20) | 故障等级 | 字典 mro_fault_level |
| stop_flag | VARCHAR(10) | 是否停机 | 字典 mro_yes_no |
| stop_hours | DECIMAL(8,2) | 停机时长(h) |  |
| handle_way | VARCHAR(255) | 处理方式 |  |
| fix_time | DATETIME | 修复时间 |  |
| fault_cost | DECIMAL(12,2) | 维修费用(元) |  |
| related_plan_no | VARCHAR(50) | 关联维保计划 |  |
| status | VARCHAR(20) | 状态 | 字典 mro_fault_status |
| register_user | VARCHAR(50) | 登记人 |  |
| repeat_flag | VARCHAR(10) | 重复故障 | 字典 mro_yes_no |
| attachment | VARCHAR(255) | 附件 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

### 3.27 养护物资管理

#### mat_category 物资分类

接口前缀：/api/mat/category

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| category_code | VARCHAR(10) | 分类编码 |  |
| category_name | VARCHAR(50) | 分类名称 |  |
| parent_code | VARCHAR(10) | 上级分类编码 |  |
| level | INT | 层级 |  |
| status | VARCHAR(10) | 状态 | 字典 mat_common_status |
| sort_no | INT | 排序 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_material 物资品规档案

接口前缀：/api/mat/material

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| spec_model | VARCHAR(100) | 规格型号 |  |
| unit | VARCHAR(10) | 计量单位 | 字典 mat_unit |
| cat1 | VARCHAR(20) | 一级分类 | 字典 mat_cat1 |
| cat2 | VARCHAR(30) | 二级分类 |  |
| manage_granularity | VARCHAR(12) | 管理粒度 | 字典 mat_granularity |
| expiry_manage | VARCHAR(4) | 有效期管理 | 字典 mat_yes_no |
| abc_class | VARCHAR(2) | ABC分类 | 字典 mat_abc |
| safety_stock | DECIMAL(12,2) | 安全库存 |  |
| ref_price | DECIMAL(12,2) | 参考单价(元) |  |
| warehouse | VARCHAR(30) | 默认仓库 |  |
| location | VARCHAR(30) | 默认库位 |  |
| default_supplier | VARCHAR(100) | 默认供应商 |  |
| manufacturer | VARCHAR(100) | 生产厂家 |  |
| qty_on_hand | DECIMAL(12,2) | 现存量 |  |
| qty_locked | DECIMAL(12,2) | 锁定量 |  |
| qty_available | DECIMAL(12,2) | 可用量 |  |
| book_price | DECIMAL(12,2) | 账面单价(元) |  |
| book_amount | DECIMAL(14,2) | 账面金额(元) |  |
| last_in_date | DATE | 最近入库日期 |  |
| last_out_date | DATE | 最近领用日期 |  |
| alert_flag | VARCHAR(10) | 预警标识 | 字典 mat_alert_flag |
| status | VARCHAR(10) | 状态 | 字典 mat_material_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_batch 物资批次

接口前缀：/api/mat/batch

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| batch_no | VARCHAR(40) | 批次码 |  |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| spec_model | VARCHAR(100) | 规格型号 |  |
| manufacturer | VARCHAR(100) | 生产厂家 |  |
| produce_date | DATE | 生产日期 |  |
| expiry_date | DATE | 有效期至 |  |
| qty_in | DECIMAL(12,2) | 入库数量 |  |
| qty_left | DECIMAL(12,2) | 批次余量 |  |
| warehouse | VARCHAR(30) | 存放仓库 |  |
| location | VARCHAR(30) | 库位 |  |
| inbound_no | VARCHAR(30) | 来源入库单 |  |
| status | VARCHAR(10) | 批次状态 | 字典 mat_batch_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_instance 物资实例身份码

接口前缀：/api/mat/instance

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| instance_code | VARCHAR(30) | 身份码 |  |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| spec_model | VARCHAR(100) | 规格型号 |  |
| batch_no | VARCHAR(40) | 入库批次 |  |
| warehouse | VARCHAR(30) | 存放仓库 |  |
| location | VARCHAR(30) | 库位 |  |
| status | VARCHAR(12) | 实例状态 | 字典 mat_instance_status |
| holder | VARCHAR(30) | 当前持有人 |  |
| holder_org | VARCHAR(50) | 持有人单位 |  |
| grant_date | DATE | 发放日期 |  |
| return_date | DATE | 归还日期 |  |
| writeoff_no | VARCHAR(30) | 核销单号 |  |
| label_printed | VARCHAR(4) | 标签已打印 | 字典 mat_yes_no |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_stock 库存台账

接口前缀：/api/mat/stock

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| warehouse | VARCHAR(30) | 仓库 |  |
| location | VARCHAR(30) | 库位 |  |
| batch_no | VARCHAR(40) | 批次码 |  |
| qty_on_hand | DECIMAL(12,2) | 现存量 |  |
| qty_locked | DECIMAL(12,2) | 锁定量 |  |
| qty_available | DECIMAL(12,2) | 可用量 |  |
| book_price | DECIMAL(12,2) | 账面单价(元) |  |
| book_amount | DECIMAL(14,2) | 账面金额(元) |  |
| stock_age_days | INT | 库龄(天) |  |
| last_in_at | DATETIME | 最近入库时间 |  |
| last_out_at | DATETIME | 最近出库时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_stock_flow 库存流水

接口前缀：/api/mat/stock-flow

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| flow_no | VARCHAR(30) | 流水号 |  |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| batch_no | VARCHAR(40) | 批次码 |  |
| instance_code | VARCHAR(30) | 身份码 |  |
| change_type | VARCHAR(10) | 变动类型 | 字典 mat_flow_type |
| change_qty | DECIMAL(12,2) | 变动数量 |  |
| qty_before | DECIMAL(12,2) | 变动前数量 |  |
| qty_after | DECIMAL(12,2) | 变动后数量 |  |
| bill_no | VARCHAR(30) | 关联单据号 |  |
| warehouse | VARCHAR(30) | 仓库 |  |
| operator | VARCHAR(30) | 操作人 |  |
| op_at | DATETIME | 操作时间 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_inbound 物资入库单

接口前缀：/api/mat/inbound

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| inbound_no | VARCHAR(30) | 入库单号 |  |
| inbound_type | VARCHAR(12) | 入库类型 | 字典 mat_inbound_type |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| spec_model | VARCHAR(100) | 规格型号 |  |
| batch_no | VARCHAR(40) | 批次码 |  |
| qty | DECIMAL(12,2) | 入库数量 |  |
| unit | VARCHAR(10) | 计量单位 | 字典 mat_unit |
| unit_price | DECIMAL(12,2) | 入库单价(元) |  |
| amount | DECIMAL(14,2) | 入库金额(元) |  |
| manufacturer | VARCHAR(100) | 生产厂家 |  |
| produce_date | DATE | 生产日期 |  |
| expiry_date | DATE | 有效期至 |  |
| warehouse | VARCHAR(30) | 仓库 |  |
| location | VARCHAR(30) | 库位 |  |
| purchase_no | VARCHAR(30) | 采购单号 |  |
| supplier | VARCHAR(100) | 供应商 |  |
| inbound_at | DATETIME | 入库时间 |  |
| operator | VARCHAR(30) | 经办人 |  |
| status | VARCHAR(10) | 状态 | 字典 mat_inbound_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_purchase_apply 采购申请单

接口前缀：/api/mat/purchase-apply

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| apply_no | VARCHAR(30) | 申请单号 |  |
| apply_org | VARCHAR(50) | 申请单位 |  |
| applicant | VARCHAR(30) | 申请人 |  |
| reason_type | VARCHAR(12) | 事由类型 | 字典 mat_reason_type |
| reason | VARCHAR(255) | 申请事由 |  |
| plan_task_no | VARCHAR(30) | 关联养护计划/工单 |  |
| expect_date | DATE | 需求到货日期 |  |
| item_count | INT | 明细行数 |  |
| total_amount | DECIMAL(14,2) | 预计金额(元) |  |
| approved_amount | DECIMAL(14,2) | 批准金额(元) |  |
| supplier_suggest | VARCHAR(255) | 建议供应商 |  |
| arrive_rate | DECIMAL(6,2) | 到货率(%) |  |
| status | VARCHAR(14) | 状态 | 字典 mat_purchase_status |
| apply_date | DATE | 申请日期 |  |
| finish_date | DATE | 完成日期 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_purchase_apply_item 采购申请明细

接口前缀：/api/mat/purchase-apply-item

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| apply_no | VARCHAR(30) | 申请单号 |  |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| spec_model | VARCHAR(100) | 规格型号 |  |
| unit | VARCHAR(10) | 计量单位 | 字典 mat_unit |
| apply_qty | DECIMAL(12,2) | 申请数量 |  |
| ref_price | DECIMAL(12,2) | 参考单价(元) |  |
| amount | DECIMAL(14,2) | 预计金额(元) |  |
| arrive_qty | DECIMAL(12,2) | 累计到货数量 |  |
| purpose | VARCHAR(255) | 用途说明 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_requisition 领用申请单

接口前缀：/api/mat/requisition

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| req_no | VARCHAR(30) | 领用单号 |  |
| req_org | VARCHAR(50) | 领用单位 |  |
| requisitioner | VARCHAR(30) | 领用人 |  |
| real_user | VARCHAR(30) | 实际使用人 |  |
| use_type | VARCHAR(12) | 用途类型 | 字典 mat_use_type |
| use_desc | VARCHAR(255) | 用途说明 |  |
| plan_task_no | VARCHAR(30) | 关联养护任务/工单 |  |
| item_count | INT | 明细行数 |  |
| total_qty | DECIMAL(12,2) | 申请总量 |  |
| approved_qty | DECIMAL(12,2) | 批准总量 |  |
| issued_qty | DECIMAL(12,2) | 已出库量 |  |
| expect_date | DATE | 期望领用日期 |  |
| emergency_flag | VARCHAR(4) | 应急领用 | 字典 mat_yes_no |
| status | VARCHAR(14) | 状态 | 字典 mat_req_status |
| apply_date | DATE | 申请日期 |  |
| finish_date | DATE | 完成日期 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_requisition_item 领用申请明细

接口前缀：/api/mat/requisition-item

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| req_no | VARCHAR(30) | 领用单号 |  |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| spec_model | VARCHAR(100) | 规格型号 |  |
| unit | VARCHAR(10) | 计量单位 | 字典 mat_unit |
| apply_qty | DECIMAL(12,2) | 申请数量 |  |
| approved_qty | DECIMAL(12,2) | 核准数量 |  |
| issued_qty | DECIMAL(12,2) | 实发数量 |  |
| use_location | VARCHAR(50) | 使用位置 |  |
| expect_use_date | DATE | 预计使用时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_requisition_audit 领用审核留痕

接口前缀：/api/mat/requisition-audit

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| req_no | VARCHAR(30) | 领用单号 |  |
| node_name | VARCHAR(20) | 审批节点 | 字典 mat_audit_node |
| auditor | VARCHAR(30) | 操作人 |  |
| post_name | VARCHAR(30) | 岗位 |  |
| audit_result | VARCHAR(10) | 审核结果 | 字典 mat_audit_result |
| audit_opinion | VARCHAR(255) | 审核意见 |  |
| before_qty | DECIMAL(12,2) | 修改前数量 |  |
| after_qty | DECIMAL(12,2) | 修改后数量 |  |
| cost_hours | DECIMAL(8,1) | 节点耗时(h) |  |
| audit_at | DATETIME | 操作时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_outbound 物资出库单

接口前缀：/api/mat/outbound

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| outbound_no | VARCHAR(30) | 出库单号 |  |
| req_no | VARCHAR(30) | 关联领用单 |  |
| outbound_type | VARCHAR(12) | 出库类型 | 字典 mat_outbound_type |
| warehouse | VARCHAR(30) | 出库仓库 |  |
| requisitioner | VARCHAR(30) | 领用人 |  |
| req_org | VARCHAR(50) | 领用单位 |  |
| item_count | INT | 明细行数 |  |
| total_qty | DECIMAL(12,2) | 出库总量 |  |
| total_amount | DECIMAL(14,2) | 出库金额(元) |  |
| emergency_flag | VARCHAR(4) | 应急标记 | 字典 mat_yes_no |
| sign_status | VARCHAR(10) | 签收状态 | 字典 mat_sign_status |
| signer | VARCHAR(30) | 签收人 |  |
| sign_at | DATETIME | 签收时间 |  |
| issued_at | DATETIME | 出库时间 |  |
| operator | VARCHAR(30) | 出库人 |  |
| status | VARCHAR(10) | 状态 | 字典 mat_outbound_status |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_consume_writeoff 消耗核销单

接口前缀：/api/mat/consume-writeoff

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| writeoff_no | VARCHAR(30) | 核销单号 |  |
| writeoff_type | VARCHAR(12) | 核销类型 | 字典 mat_writeoff_type |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| batch_no | VARCHAR(40) | 批次码 |  |
| instance_code | VARCHAR(30) | 身份码 |  |
| qty | DECIMAL(12,2) | 核销数量 |  |
| amount | DECIMAL(14,2) | 核销金额(元) |  |
| reason | VARCHAR(255) | 核销原因 |  |
| evidence | VARCHAR(255) | 证据材料 |  |
| req_no | VARCHAR(30) | 关联领用单 |  |
| outbound_no | VARCHAR(30) | 关联出库单 |  |
| apply_by | VARCHAR(30) | 提交人 |  |
| audit_by | VARCHAR(30) | 审核人 |  |
| confirm_by | VARCHAR(30) | 确认人 |  |
| confirm_at | DATETIME | 确认时间 |  |
| red_flag | VARCHAR(4) | 是否红冲 | 字典 mat_yes_no |
| status | VARCHAR(10) | 状态 | 字典 mat_writeoff_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_inventory_check 库存盘点单

接口前缀：/api/mat/inventory-check

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| check_no | VARCHAR(30) | 盘点单号 |  |
| warehouse | VARCHAR(30) | 盘点仓库 |  |
| check_date | DATE | 盘点日期 |  |
| check_type | VARCHAR(12) | 盘点类型 | 字典 mat_check_type |
| checker | VARCHAR(50) | 盘点人 |  |
| item_count | INT | 品规数 |  |
| book_total | DECIMAL(12,2) | 账面总数量 |  |
| actual_total | DECIMAL(12,2) | 实盘总数量 |  |
| diff_total | DECIMAL(12,2) | 差异总数量 |  |
| status | VARCHAR(10) | 状态 | 字典 mat_check_status |
| confirm_at | DATETIME | 确认时间 |  |
| remark | VARCHAR(255) | 备注 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_inventory_check_item 盘点明细

接口前缀：/api/mat/inventory-check-item

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| check_no | VARCHAR(30) | 盘点单号 |  |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| batch_no | VARCHAR(40) | 批次码 |  |
| book_qty | DECIMAL(12,2) | 账面数量 |  |
| actual_qty | DECIMAL(12,2) | 实盘数量 |  |
| diff_qty | DECIMAL(12,2) | 差异数量 |  |
| diff_type | VARCHAR(14) | 差异原因 | 字典 mat_diff_type |
| diff_reason | VARCHAR(255) | 差异说明 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_demand_forecast 物资需求预测

接口前缀：/api/mat/demand-forecast

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| forecast_no | VARCHAR(30) | 预测编号 |  |
| forecast_period | VARCHAR(20) | 预测周期 | 字典 mat_forecast_period |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| cat1 | VARCHAR(20) | 一级分类 | 字典 mat_cat1 |
| history_avg | DECIMAL(12,2) | 历史月均消耗 |  |
| season_factor | DECIMAL(6,3) | 季节因子 |  |
| plan_qty | DECIMAL(12,2) | 计划驱动量 |  |
| forecast_qty | DECIMAL(12,2) | 预测需求量 |  |
| lower_qty | DECIMAL(12,2) | 预测下限 |  |
| upper_qty | DECIMAL(12,2) | 预测上限 |  |
| safety_stock | DECIMAL(12,2) | 安全库存 |  |
| available_qty | DECIMAL(12,2) | 可用量 |  |
| onway_qty | DECIMAL(12,2) | 在途采购量 |  |
| suggest_qty | DECIMAL(12,2) | 建议采购量 |  |
| manual_qty | DECIMAL(12,2) | 人工调整值 |  |
| adjust_reason | VARCHAR(255) | 调整原因 |  |
| model_version | VARCHAR(20) | 模型版本 |  |
| data_status | VARCHAR(12) | 数据完备性 | 字典 mat_data_status |
| status | VARCHAR(10) | 状态 | 字典 mat_forecast_status |
| generated_at | DATETIME | 生成时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_abnormal_usage 异常领用线索

接口前缀：/api/mat/abnormal-usage

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| clue_no | VARCHAR(30) | 线索编号 |  |
| req_no | VARCHAR(30) | 领用单号 |  |
| outbound_no | VARCHAR(30) | 出库单号 |  |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| user_name | VARCHAR(30) | 涉及人员 |  |
| org_name | VARCHAR(50) | 所属单位 |  |
| rule_type | VARCHAR(14) | 触发规则 | 字典 mat_rule_type |
| risk_level | VARCHAR(4) | 风险等级 | 字典 mat_risk_level |
| base_value | DECIMAL(12,2) | 基准值 |  |
| actual_value | DECIMAL(12,2) | 实际值 |  |
| deviation | DECIMAL(8,2) | 偏离倍数 |  |
| evidence | VARCHAR(255) | 证据快照 |  |
| status | VARCHAR(10) | 线索状态 | 字典 mat_clue_status |
| identify_at | DATETIME | 识别时间 |  |
| handler | VARCHAR(30) | 核实人 |  |
| verify_result | VARCHAR(12) | 核实结论 | 字典 mat_verify_result |
| handle_way | VARCHAR(14) | 处置方式 | 字典 mat_handle_way |
| handle_result | VARCHAR(255) | 处置结果 |  |
| close_at | DATETIME | 关闭时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_cost_stat 物资成本统计

接口前缀：/api/mat/cost-stat

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| period | VARCHAR(20) | 统计周期 |  |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| cat1 | VARCHAR(20) | 一级分类 | 字典 mat_cat1 |
| org_name | VARCHAR(50) | 领用单位 |  |
| purchase_cost | DECIMAL(16,2) | 采购成本(元) |  |
| consume_cost | DECIMAL(16,2) | 消耗成本(元) |  |
| holding_cost | DECIMAL(16,2) | 库存持有成本(元) |  |
| scrap_cost | DECIMAL(16,2) | 废弃成本(元) |  |
| life_cycle_cost | DECIMAL(16,2) | 全生命周期成本(元) |  |
| unit_use_cost | DECIMAL(12,2) | 单位使用成本(元) |  |
| snapshot_at | DATETIME | 快照时间 |  |
| status | VARCHAR(10) | 状态 | 字典 mat_cost_status |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

#### mat_alert 库存预警记录

接口前缀：/api/mat/alert

| 字段 | 类型 | 中文名 | 说明 |
| --- | --- | --- | --- |
| alert_no | VARCHAR(30) | 预警编号 |  |
| alert_type | VARCHAR(12) | 预警类型 | 字典 mat_alert_type |
| material_code | VARCHAR(20) | 物资编码 |  |
| material_name | VARCHAR(100) | 物资名称 |  |
| warehouse | VARCHAR(30) | 仓库 |  |
| level | VARCHAR(4) | 预警级别 | 字典 mat_alert_level |
| content | VARCHAR(255) | 预警内容 |  |
| target_role | VARCHAR(30) | 接收角色 |  |
| status | VARCHAR(10) | 处理状态 | 字典 mat_alert_status |
| fired_at | DATETIME | 触发时间 |  |
| handled_at | DATETIME | 处理时间 |  |
| create_time | DATETIME | 创建时间 | 自动填充 |
| update_time | DATETIME | 更新时间 | 自动填充 |
| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |

## 4. 字典

sys_dict_type / sys_dict_data 保存全部枚举，前端 config/modules.js 内置同一份字典用于渲染标签。

| 字典编码 | 取值 |
| --- | --- |
| sys_status | 0=正常、1=停用 |
| common_status | 0=正常、1=停用 |
| project_status | 1=未开工、2=实施中、3=已完工、4=已验收 |
| yes_no | Y=是、N=否 |
| channel_type | 干线航道=干线航道、支线航道=支线航道、专用航道=专用航道 |
| channel_level | I级=I级、II级=II级、III级=III级、IV级=IV级、V级=V级、等外级=等外级 |
| bank_side | 左岸=左岸、右岸=右岸、其他=其他 |
| beacon_category | 视觉航标=视觉航标、音响航标=音响航标、无线电航标=无线电航标 |
| beacon_type | 侧面标=侧面标、方位标=方位标、危险标=危险标、安全水域标=安全水域标、专用标=专用标、桥涵标=桥涵标、信号标=信号标 |
| signal_type | 通行信号标=通行信号标、鸣笛标=鸣笛标、界限标=界限标、水深信号标=水深信号标、横流标=横流标 |
| beacon_status | 0=正常、1=失常、2=维护中、3=已撤除 |
| beacon_class | 航行标志=航行标志、信号标志=信号标志、警示标志=警示标志、专用标志=专用标志、虚拟航标=虚拟航标 |
| beacon_ownership | 自管=自管、委托管理=委托管理、属地管理=属地管理 |
| beacon_structure | 柱形灯桩=柱形灯桩、框架式灯桩=框架式灯桩、浮标=浮标、灯塔=灯塔、灯船=灯船 |
| light_quality | 莫尔斯光=莫尔斯光、单闪光=单闪光、定光=定光、互闪光=互闪光、明暗光=明暗光 |
| vessel_type | 港航管理船=港航管理船、工作保障艇=工作保障艇、航标管理船=航标管理船、船闸管理船=船闸管理船、航道维护船=航道维护船、疏浚船=疏浚船、测量船=测量船、应急抢险船=应急抢险船、打捞船=打捞船、趸船=趸船、工程船=工程船 |
| vessel_work_status | 在航作业=在航作业、停泊待命=停泊待命、维修保养=维修保养、停航封存=停航封存 |
| vessel_area | 琼州海峡=琼州海峡、海口湾=海口湾、洋浦港区=洋浦港区、八所港区=八所港区、三亚湾=三亚湾、环岛沿海=环岛沿海、内河航道=内河航道 |
| vessel_cycle | 月度=月度、季度=季度、半年=半年、年度=年度 |
| vessel_energy | 一级=一级、二级=二级、三级=三级 |
| vessel_cert_status | 有效=有效、即将到期=即将到期、已过期=已过期 |
| ship_nav_status | sailing=航行中、working=作业中、anchor=锚泊、standby=待命、offline=离线 |
| pos_source | AIS=AIS、北斗=北斗、定位终端=定位终端、多模=多模 |
| pos_terminal_type | AIS终端=AIS终端、北斗终端=北斗终端、4G定位终端=4G定位终端、多模终端=多模终端 |
| pos_comm_mode | 4G=4G、北斗短报文=北斗短报文、卫星=卫星、4G+北斗=4G+北斗 |
| pos_run_status | 在线=在线、离线=离线、故障=故障、停用=停用 |
| fence_type | custom=自定义电子围栏、forbidden=作业禁区、safety=安全作业区 |
| fence_shape | polygon=多边形区域、route=航线走廊 |
| fence_rule | intrude=禁止进入、keepin=保持在区内 |
| fence_status | enabled=启用、disabled=停用 |
| alarm_level | normal=一般、warn=较重、serious=严重 |
| alarm_type | intrude=非法进入、breach=越界驶出、deviate=偏离航线 |
| alarm_handle_status | pending=未处置、handled=已处置、ignored=已忽略 |
| anchorage_type | 小型船系泊区=小型船系泊区、小型船锚地=小型船锚地、无限制的锚地=无限制的锚地、待闸锚地=待闸锚地、避风锚地=避风锚地、危险品锚地=危险品锚地 |
| regulation_type | 护岸=护岸、丁坝=丁坝、顺坝=顺坝、锁坝=锁坝、护滩=护滩 |
| service_area_type | 水供给站=水供给站、电=电、其他=其他、水供给站,电=水供给站,电、电,其他=电,其他 |
| lock_type | 单线船闸=单线船闸、双线船闸=双线船闸、三线船闸=三线船闸 |
| terminal_status | 0=在线、1=离线、2=未绑定 |
| handle_status | 0=待处理、1=处理中、2=已处理 |
| work_order_category | 航标失常=航标失常、终端故障=终端故障、移位报警=移位报警、电压告警=电压告警 |
| work_order_status | 0=待派发、1=处理中、2=已完成、3=已关闭 |
| lib_status | 已上报=已上报、未上报=未上报 |
| maintain_type | 航道专项养护=航道专项养护、船闸专项养护=船闸专项养护、船闸大修改造=船闸大修改造、养护装备更新改造=养护装备更新改造、应急抢通=应急抢通 |
| lib_category | 护岸新建改建=护岸新建改建、航道疏浚=航道疏浚、航标新建改建=航标新建改建、船闸大修改造=船闸大修改造、装备购置=装备购置、应急抢通=应急抢通 |
| summary_status | 0=未汇总、1=已汇总 |
| plan_status | 0=草稿、1=已下达、2=执行中、3=已完成 |
| issue_status | 0=未下发、1=已下发 |
| project_type | 航道工程=航道工程、船闸工程=船闸工程、航标工程=航标工程、信息化工程=信息化工程、养护工程=养护工程 |
| project_category | 新建=新建、改建=改建、养护=养护、维修=维修 |
| project_node | 前期工作=前期工作、实施阶段=实施阶段、后期工作=后期工作、已完工=已完工 |
| project_phase | 前期工作=前期工作、实施阶段=实施阶段、后期工作=后期工作 |
| node_status | 0=未开始、1=进行中、2=已完成 |
| spec_category | 护岸项目=护岸项目、疏浚项目=疏浚项目、航标工程=航标工程、船闸机电=船闸机电、其他=其他 |
| spec_node | 项目立项=项目立项、技术方案审查=技术方案审查、施工图设计审查=施工图设计审查、项目招投标=项目招投标、合同管理=合同管理、项目实施=项目实施、竣工验收=竣工验收 |
| plan_file_type | 重点任务清单=重点任务清单、养护实施计划=养护实施计划 |
| patrol_type | 航道巡查=航道巡查、航标巡查=航标巡查、船舶巡查=船舶巡查、综合巡查=综合巡查 |
| task_status | 0=待执行、1=执行中、2=已完成、3=已超期 |
| event_category | 航标失常=航标失常、碍航物=碍航物、航道淤积=航道淤积、护岸损坏=护岸损坏、其他=其他 |
| audit_status | 0=待审核、1=已通过、2=已驳回 |
| report_status | 0=未上报、1=已上报 |
| quarter | 1=第一季度、2=第二季度、3=第三季度、4=第四季度 |
| doc_type | 规范标准=规范标准、技术指南=技术指南、管理办法=管理办法、图纸资料=图纸资料 |
| drill_status | 0=未演习、1=已演习 |
| em_level | I级=I级、II级=II级、III级=III级、IV级=IV级 |
| em_task_status | 0=待启动、1=实施中、2=已完成 |
| spare_type | 航标器材=航标器材、灯具=灯具、电缆=电缆、护岸材料=护岸材料、抢修工具=抢修工具 |
| spare_biz | in=入库、out=出库 |
| check_status | 0=待上报、1=已上报、2=已审核 |
| report_biz | vessel=船舶台账、channel=航道台账、project=专项项目、patrol=巡查任务 |
| year | 2021=2021、2022=2022、2023=2023、2024=2024、2025=2025、2026=2026 |
| mro_device_system | 主机系统=主机系统、辅机设备=辅机设备、导航设备=导航设备、助航设施=助航设施、船体结构=船体结构、其他=其他 |
| mro_device_status | 正常=正常、关注=关注、故障=故障、维修中=维修中、停用=停用、已报废=已报废 |
| mro_life_unit | 年=年、小时=小时 |
| mro_hazard_category | 设备故障=设备故障、操作风险=操作风险、航行隐患=航行隐患、维修缺陷=维修缺陷 |
| mro_risk_level | 低=低、中=中、高=高 |
| mro_hazard_status | 草稿=草稿、有效=有效、停用=停用 |
| mro_check_type | 日常检查=日常检查、专项检查=专项检查、年度检查=年度检查 |
| mro_check_conclusion | 合格=合格、基本合格=基本合格、不合格=不合格 |
| mro_check_status | 草稿=草稿、待整改=待整改、待复查=待复查、已闭环=已闭环、已作废=已作废 |
| mro_check_result | 合格=合格、不合格=不合格、不适用=不适用 |
| mro_item_status | 待整改=待整改、已整改=已整改、复查通过=复查通过、复查不通过=复查不通过 |
| mro_recheck_result | 通过=通过、不通过=不通过、未复查=未复查 |
| mro_tpl_status | 启用=启用、停用=停用 |
| mro_yes_no | 是=是、否=否 |
| mro_maint_type | 保养=保养、维修=维修、大修=大修 |
| mro_cycle_type | 按日历天=按日历天、按运行小时=按运行小时、按故障次数=按故障次数 |
| mro_maint_basis | 厂家周期=厂家周期、运行时长=运行时长、故障频次=故障频次、人工指定=人工指定 |
| mro_maint_source | 系统自动=系统自动、人工创建=人工创建 |
| mro_maint_status | 待执行=待执行、执行中=执行中、已完成=已完成、已逾期=已逾期、已取消=已取消 |
| mro_approve_status | 未提交=未提交、待审批=待审批、已审批=已审批、已退回=已退回 |
| mro_work_type | 航行=航行、疏浚作业=疏浚作业、测量=测量、待命=待命、其他=其他 |
| mro_fuel_type | 0#柴油=0#柴油、轻柴油=轻柴油、重油=重油 |
| mro_energy_source | 人工填报=人工填报、加油记录=加油记录、批量导入=批量导入、设备采集=设备采集 |
| mro_benchmark_source | 上级指标=上级指标、历史均值=历史均值、人工配置=人工配置 |
| mro_period | 年度=年度、季度=季度、月度=月度 |
| mro_data_status | 草稿=草稿、已归档=已归档、已修订=已修订 |
| mro_shift | 白班=白班、夜班=夜班、全日=全日 |
| mro_eff_level | 优=优、良=良、一般=一般、偏低=偏低 |
| mro_eval_risk | 良好=良好、关注=关注、预警=预警、严重=严重 |
| mro_eval_status | 待确认=待确认、已确认=已确认、已替代=已替代、已过期=已过期 |
| mro_part_type | 易损件=易损件、常用件=常用件、关键备件=关键备件 |
| mro_forecast_period | 未来1个月=未来1个月、未来3个月=未来3个月、未来6个月=未来6个月、未来12个月=未来12个月 |
| mro_confidence | 高=高、中=中、低=低 |
| mro_confirm_status | 待确认=待确认、已采纳=已采纳、已忽略=已忽略、已过期=已过期 |
| mro_forecast_type | 大修=大修、维修=维修、更新改造=更新改造 |
| mro_necessity | 高=高、中=中、低=低 |
| mro_advice_status | 待审核=待审核、已采纳=已采纳、已否决=已否决、已过期=已过期 |
| mro_life_stage | 购置=购置、登记注册=登记注册、运行使用=运行使用、维护保养=维护保养、故障维修=故障维修、技术改造=技术改造、退役报废=退役报废 |
| mro_life_source | 系统自动=系统自动、人工补录=人工补录 |
| mro_fault_level | 一般=一般、重大=重大 |
| mro_fault_status | 待处理=待处理、处理中=处理中、已修复=已修复、已关闭=已关闭、误报=误报 |
| mat_unit | 个=个、套=套、件=件、米=米、千克=千克、升=升、卷=卷、台=台、张=张、盒=盒 |
| mat_cat1 | 航标器材=航标器材、船用物资=船用物资、养护耗材=养护耗材、应急器材=应急器材、安全消防器材=安全消防器材、维修工具=维修工具 |
| mat_granularity | 单件管理=单件管理、批次管理=批次管理 |
| mat_yes_no | 是=是、否=否 |
| mat_abc | A=A、B=B、C=C |
| mat_material_status | 启用=启用、停用=停用 |
| mat_common_status | 启用=启用、停用=停用 |
| mat_alert_flag | 正常=正常、缺货=缺货、临期=临期 |
| mat_batch_status | 在库=在库、已用完=已用完、已过期=已过期 |
| mat_instance_status | 在库=在库、已发放=已发放、已核销=已核销 |
| mat_flow_type | 入库=入库、出库=出库、核销=核销、盘盈=盘盈、盘亏=盘亏、红冲=红冲 |
| mat_inbound_type | 采购入库=采购入库、期初入库=期初入库、归还入库=归还入库、调拨入库=调拨入库 |
| mat_inbound_status | 草稿=草稿、已入库=已入库、已红冲=已红冲 |
| mat_reason_type | 补库=补库、计划需求=计划需求、应急=应急、更新替换=更新替换 |
| mat_purchase_status | 草稿=草稿、待初审=待初审、待复核=待复核、待终审=待终审、已批准=已批准、采购执行中=采购执行中、部分到货=部分到货、已完成=已完成、已驳回=已驳回、已作废=已作废 |
| mat_use_type | 航标作业=航标作业、船舶养护=船舶养护、日常保洁=日常保洁、应急抢修=应急抢修、安全消防=安全消防、其他=其他 |
| mat_req_status | 草稿=草稿、待资格审核=待资格审核、待用量校核=待用量校核、待审批=待审批、已批准=已批准、待出库=待出库、部分出库=部分出库、已完成=已完成、已驳回=已驳回、已取消=已取消、待补审=待补审 |
| mat_audit_node | 部门负责人初审=部门负责人初审、物资部门复核=物资部门复核、分管领导终审=分管领导终审 |
| mat_audit_result | 通过=通过、驳回=驳回、核减=核减 |
| mat_outbound_type | 正常出库=正常出库、应急出库=应急出库、退库=退库 |
| mat_sign_status | 未签收=未签收、已签收=已签收 |
| mat_outbound_status | 待出库=待出库、已出库=已出库、已签收=已签收、已作废=已作废 |
| mat_writeoff_type | 使用消耗=使用消耗、损坏=损坏、报废=报废、遗失=遗失、归还入库=归还入库 |
| mat_writeoff_status | 草稿=草稿、待审核=待审核、待确认=待确认、已确认=已确认、已红冲=已红冲 |
| mat_check_type | 按仓库盘点=按仓库盘点、按分类盘点=按分类盘点 |
| mat_check_status | 草稿=草稿、盘点中=盘点中、待确认=待确认、已确认=已确认、已作废=已作废 |
| mat_diff_type | 盘盈=盘盈、盘亏=盘亏、损坏未核销=损坏未核销、单据未及时登记=单据未及时登记、其他=其他 |
| mat_forecast_period | 未来1个月=未来1个月、未来3个月=未来3个月、未来6个月=未来6个月、未来12个月=未来12个月 |
| mat_data_status | 数据充足=数据充足、数据不足=数据不足 |
| mat_forecast_status | 已生成=已生成、已调整=已调整、已转采购=已转采购 |
| mat_rule_type | 领用频次异常=领用频次异常、领用数量异常=领用数量异常、领用时间异常=领用时间异常、领用用途存疑=领用用途存疑、跨周期集中领用=跨周期集中领用、领后未归还=领后未归还 |
| mat_risk_level | 高=高、中=中、低=低 |
| mat_clue_status | 待核实=待核实、核实中=核实中、确认异常=确认异常、误报关闭=误报关闭、已处置=已处置 |
| mat_verify_result | 确认异常=确认异常、误报关闭=误报关闭 |
| mat_handle_way | 追回物资=追回物资、补办手续=补办手续、通报单位=通报单位、移交纪检=移交纪检、其他=其他 |
| mat_cost_status | 已生成=已生成、已归档=已归档 |
| mat_alert_type | 缺货预警=缺货预警、临期预警=临期预警、过期拦截=过期拦截、待签收超时=待签收超时 |
| mat_alert_level | 高=高、中=中、低=低 |
| mat_alert_status | 待处理=待处理、已处理=已处理、已忽略=已忽略 |

## 5. 索引与约束

- 每张表主键 id；业务唯一键（航道编码 code、工单编号 order_no 等）建唯一索引。
- 常用外键字段（unit_id、project_id、channel_id、terminal_id）建普通索引 idx_*。
- H2 兼容脚本 db/schema-h2.sql 去掉内联索引定义，因为 H2 索引名要求全库唯一。

## 6. 初始化数据

- db/data.sql：47 张表演示数据，含 14 个管理单位、18 条航道、8 座船闸、40 个航标、14 个专项项目及其节点与月度进展、应急任务、知识库文档等。
- 演示账号：admin / admin123（省中心管理员），另有 xuzhou、nanjing、suzhou、yangzhou 四个市级账号，密码相同。
- 密码存储：MD5（演示用），生产建议改为 BCrypt。