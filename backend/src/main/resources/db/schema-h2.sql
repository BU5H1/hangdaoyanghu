-- 琼州海峡航道养护 数据库脚本 (MySQL 8)
-- 由 tools/gen.py 从 tools/model*.py 生成，请勿手工修改



DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(100) NULL,
  `nick_name` varchar(50) NULL,
  `real_name` varchar(50) NULL,
  `dept_id` bigint NULL DEFAULT 0,
  `dept_name` varchar(100) NULL,
  `phone` varchar(20) NULL,
  `email` varchar(100) NULL,
  `avatar` varchar(255) NULL,
  `status` varchar(20) NULL,
  `last_login_time` datetime NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_role`;
CREATE TABLE `sys_role` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `role_name` varchar(50) NULL,
  `role_key` varchar(50) NULL,
  `sort` int NULL DEFAULT 0,
  `status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_dept`;
CREATE TABLE `sys_dept` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `parent_id` bigint NULL DEFAULT 0,
  `dept_name` varchar(100) NULL,
  `ancestors` varchar(255) NULL,
  `sort` int NULL DEFAULT 0,
  `leader` varchar(50) NULL,
  `phone` varchar(20) NULL,
  `level_type` varchar(20) NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_dict_type`;
CREATE TABLE `sys_dict_type` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `dict_name` varchar(100) NULL,
  `dict_type` varchar(100) NULL,
  `status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_dict_data`;
CREATE TABLE `sys_dict_data` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `dict_type` varchar(100) NULL,
  `dict_label` varchar(100) NULL,
  `dict_value` varchar(100) NULL,
  `sort` int NULL DEFAULT 0,
  `tag_type` varchar(20) NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_file`;
CREATE TABLE `sys_file` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `file_name` varchar(255) NULL,
  `original_name` varchar(255) NULL,
  `file_path` varchar(500) NULL,
  `file_size` bigint NULL DEFAULT 0,
  `file_type` varchar(50) NULL,
  `biz_type` varchar(50) NULL,
  `biz_id` bigint NULL DEFAULT 0,
  `upload_by` varchar(50) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `biz_channel`;
CREATE TABLE `biz_channel` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `city_unit` varchar(100) NULL,
  `county_unit` varchar(100) NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(50) NULL,
  `channel_type` varchar(50) NULL,
  `level_now` varchar(20) NULL,
  `level_plan` varchar(20) NULL,
  `total_mileage` decimal(10,2) NULL,
  `surface_width` decimal(10,2) NULL,
  `bottom_width` decimal(10,2) NULL,
  `min_nav_water_level` decimal(10,2) NULL,
  `max_nav_water_level` decimal(10,2) NULL,
  `start_point` varchar(100) NULL,
  `end_point` varchar(100) NULL,
  `cross_province` varchar(10) NULL,
  `through_cities` varchar(255) NULL,
  `lng` decimal(11,6) NULL,
  `lat` decimal(11,6) NULL,
  `status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `biz_beacon`;
CREATE TABLE `biz_beacon` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `beacon_no` varchar(50) NULL,
  `name` varchar(100) NOT NULL,
  `marker_class` varchar(20) NULL,
  `channel_name` varchar(100) NULL,
  `section_name` varchar(100) NULL,
  `channel_type` varchar(20) NULL,
  `bank` varchar(10) NULL,
  `category` varchar(50) NULL,
  `beacon_type` varchar(50) NULL,
  `mileage` varchar(50) NULL,
  `maintain_unit` varchar(100) NULL,
  `district` varchar(50) NULL,
  `ownership` varchar(20) NULL,
  `establish_date` date NULL,
  `rebuild_date` date NULL,
  `has_telemetry` varchar(2) NULL,
  `telemetry_no` varchar(50) NULL,
  `structure` varchar(50) NULL,
  `is_special` varchar(2) NULL,
  `is_night` varchar(2) NULL,
  `light_quality` varchar(50) NULL,
  `light_color` varchar(20) NULL,
  `light_range` decimal(5,1) NULL,
  `light_period` varchar(50) NULL,
  `vendor` varchar(100) NULL,
  `lng` decimal(11,6) NULL,
  `lat` decimal(11,6) NULL,
  `image_url` varchar(255) NULL,
  `status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `biz_signal`;
CREATE TABLE `biz_signal` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(100) NOT NULL,
  `channel_name` varchar(100) NULL,
  `section_name` varchar(100) NULL,
  `bank` varchar(10) NULL,
  `signal_type` varchar(50) NULL,
  `mileage` varchar(50) NULL,
  `lng` decimal(11,6) NULL,
  `lat` decimal(11,6) NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `biz_vessel`;
CREATE TABLE `biz_vessel` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(100) NOT NULL,
  `vessel_no` varchar(50) NOT NULL,
  `vessel_type` varchar(50) NULL,
  `work_status` varchar(20) NULL,
  `sailing_area` varchar(30) NULL,
  `length` decimal(8,2) NULL,
  `width` decimal(8,2) NULL,
  `depth` decimal(8,2) NULL,
  `draft` decimal(8,2) NULL,
  `displacement` decimal(10,2) NULL,
  `gross_tonnage` decimal(10,2) NULL,
  `speed` decimal(6,2) NULL,
  `crew` int NULL DEFAULT 0,
  `hull_material` varchar(50) NULL,
  `build_unit` varchar(100) NULL,
  `factory_date` date NULL,
  `work_capacity` varchar(100) NULL,
  `maintain_unit` varchar(100) NULL,
  `berth_base` varchar(100) NULL,
  `maintenance_cycle` varchar(10) NULL,
  `energy_level` varchar(10) NULL,
  `cert_no` varchar(50) NULL,
  `cert_expire` date NULL,
  `cert_status` varchar(20) NULL,
  `engine_model` varchar(50) NULL,
  `engine_count` int NULL DEFAULT 0,
  `engine_power` decimal(8,2) NULL,
  `engine_speed` int NULL DEFAULT 0,
  `engine_maker` varchar(100) NULL,
  `shaft_generator_power` decimal(8,2) NULL,
  `shaft_generator_count` int NULL DEFAULT 0,
  `use_unit` varchar(100) NULL,
  `image_url` varchar(200) NULL,
  `status` varchar(20) NULL,
  `lng` decimal(11,6) NULL,
  `lat` decimal(11,6) NULL,
  `remark` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `biz_anchorage`;
CREATE TABLE `biz_anchorage` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(100) NOT NULL,
  `district` varchar(50) NULL,
  `channel_name` varchar(100) NULL,
  `section_name` varchar(100) NULL,
  `channel_type` varchar(50) NULL,
  `bank` varchar(10) NULL,
  `anchorage_type` varchar(50) NULL,
  `structure` varchar(50) NULL,
  `berth_count` int NULL DEFAULT 0,
  `shoreline_length` decimal(10,2) NULL,
  `area` decimal(10,2) NULL,
  `water_depth` decimal(8,2) NULL,
  `lng` decimal(11,6) NULL,
  `lat` decimal(11,6) NULL,
  `image_url` varchar(255) NULL,
  `status` varchar(20) NULL,
  `remark` varchar(500) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `biz_regulation`;
CREATE TABLE `biz_regulation` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `build_type` varchar(50) NULL,
  `name` varchar(100) NOT NULL,
  `district` varchar(50) NULL,
  `channel_name` varchar(100) NULL,
  `section_name` varchar(100) NULL,
  `channel_type` varchar(50) NULL,
  `tech_level` varchar(20) NULL,
  `tech_category` varchar(50) NULL,
  `bank` varchar(10) NULL,
  `shoreline_length` decimal(10,2) NULL,
  `build_date` date NULL,
  `design_top_elevation` decimal(8,2) NULL,
  `design_bottom_elevation` decimal(8,2) NULL,
  `structure_nature` varchar(50) NULL,
  `structure_form` varchar(50) NULL,
  `lng` decimal(11,6) NULL,
  `lat` decimal(11,6) NULL,
  `image_url` varchar(255) NULL,
  `status` varchar(20) NULL,
  `remark` varchar(500) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `biz_service_area`;
CREATE TABLE `biz_service_area` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(100) NOT NULL,
  `district` varchar(50) NULL,
  `channel_name` varchar(100) NULL,
  `section_name` varchar(100) NULL,
  `channel_type` varchar(20) NULL,
  `bank` varchar(10) NULL,
  `service_type` varchar(50) NULL,
  `service_function` varchar(100) NULL,
  `berth_count` int NULL DEFAULT 0,
  `shoreline_length` decimal(10,2) NULL,
  `lng` decimal(11,6) NULL,
  `lat` decimal(11,6) NULL,
  `image_url` varchar(255) NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `biz_lock_area`;
CREATE TABLE `biz_lock_area` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(100) NOT NULL,
  `channel_name` varchar(100) NULL,
  `lock_type` varchar(50) NULL,
  `lock_count` int NULL DEFAULT 0,
  `lock_level` varchar(20) NULL,
  `year_throughput` decimal(12,2) NULL,
  `manage_unit` varchar(100) NULL,
  `lng` decimal(11,6) NULL,
  `lat` decimal(11,6) NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `biz_maintain_record`;
CREATE TABLE `biz_maintain_record` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `object_type` varchar(50) NULL,
  `object_id` bigint NULL DEFAULT 0,
  `object_name` varchar(100) NULL,
  `record_name` varchar(100) NOT NULL,
  `maintain_date` date NULL,
  `cost` decimal(12,2) NULL,
  `content` text NULL,
  `file_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `hb_terminal`;
CREATE TABLE `hb_terminal` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `telemetry_no` varchar(50) NOT NULL,
  `vendor` varchar(100) NULL,
  `sim_no` varchar(50) NULL,
  `beacon_id` bigint NULL DEFAULT 0,
  `beacon_name` varchar(100) NULL,
  `bind_time` datetime NULL,
  `last_report_time` datetime NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `hb_telemetry`;
CREATE TABLE `hb_telemetry` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `terminal_id` bigint NULL DEFAULT 0,
  `telemetry_no` varchar(50) NULL,
  `report_time` datetime NULL,
  `voltage` decimal(8,2) NULL,
  `current` decimal(8,2) NULL,
  `work_status` varchar(20) NULL,
  `lng` decimal(11,6) NULL,
  `lat` decimal(11,6) NULL,
  `offset_value` decimal(8,2) NULL,
  `signal` int NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `hb_offline`;
CREATE TABLE `hb_offline` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `terminal_no` varchar(50) NULL,
  `beacon_name` varchar(100) NULL,
  `channel_name` varchar(100) NULL,
  `category` varchar(50) NULL,
  `beacon_type` varchar(50) NULL,
  `last_report_time` datetime NULL,
  `district` varchar(50) NULL,
  `vendor` varchar(100) NULL,
  `handle_status` varchar(20) NULL,
  `handle_date` date NULL,
  `handle_result` varchar(255) NULL,
  `handle_user` varchar(50) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `hb_work_order`;
CREATE TABLE `hb_work_order` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NULL,
  `name` varchar(100) NOT NULL,
  `category` varchar(50) NULL,
  `beacon_id` bigint NULL DEFAULT 0,
  `beacon_name` varchar(100) NULL,
  `status` varchar(20) NULL,
  `content` text NULL,
  `creator` varchar(50) NULL,
  `submit_time` datetime NULL,
  `finish_time` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `hb_op_log`;
CREATE TABLE `hb_op_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_name` varchar(100) NULL,
  `month_maintain` int NULL DEFAULT 0,
  `last_month_maintain` int NULL DEFAULT 0,
  `year_maintain` int NULL DEFAULT 0,
  `account` varchar(50) NULL,
  `user_name` varchar(50) NULL,
  `status` varchar(20) NULL,
  `ip` varchar(50) NULL,
  `content` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `plan_project_lib`;
CREATE TABLE `plan_project_lib` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(150) NOT NULL,
  `org_name` varchar(100) NULL,
  `year_start` int NULL DEFAULT 0,
  `year_end` int NULL DEFAULT 0,
  `item_count` int NULL DEFAULT 0,
  `budget` decimal(12,2) NULL,
  `status` varchar(20) NULL,
  `summary_status` varchar(20) NULL,
  `report_time` datetime NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `plan_project_lib_item`;
CREATE TABLE `plan_project_lib_item` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `lib_id` bigint NULL DEFAULT 0,
  `maintain_type` varchar(50) NULL,
  `year` int NULL DEFAULT 0,
  `project_name` varchar(200) NOT NULL,
  `budget` decimal(12,2) NULL,
  `category` varchar(50) NULL,
  `dredge_amount` decimal(10,2) NULL,
  `revetment_length` decimal(10,2) NULL,
  `beacon_count` int NULL DEFAULT 0,
  `other_quantity` varchar(100) NULL,
  `channel_name` varchar(100) NULL,
  `channel_code` varchar(50) NULL,
  `start_stake` varchar(50) NULL,
  `end_stake` varchar(50) NULL,
  `build_unit` varchar(100) NULL,
  `necessity` varchar(1000) NULL,
  `implement_content` varchar(1000) NULL,
  `attachment` varchar(255) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `plan_year_key`;
CREATE TABLE `plan_year_key` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `lib_name` varchar(100) NULL,
  `year` int NULL DEFAULT 0,
  `project_name` varchar(150) NOT NULL,
  `build_unit` varchar(100) NULL,
  `quantity` int NULL DEFAULT 0,
  `project_type` varchar(50) NULL,
  `status` varchar(20) NULL,
  `source_lib_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `plan_budget`;
CREATE TABLE `plan_budget` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(100) NOT NULL,
  `year` int NULL DEFAULT 0,
  `amount` decimal(12,2) NULL,
  `status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `plan_patrol`;
CREATE TABLE `plan_patrol` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(150) NOT NULL,
  `duty_unit` varchar(100) NULL,
  `budget` decimal(12,2) NULL,
  `cycle_start` date NULL,
  `cycle_end` date NULL,
  `issue_status` varchar(20) NULL,
  `year` int NULL DEFAULT 0,
  `patrol_type` varchar(50) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `plan_patrol_timed`;
CREATE TABLE `plan_patrol_timed` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(150) NOT NULL,
  `duty_unit` varchar(100) NULL,
  `year` int NULL DEFAULT 0,
  `issued_tasks` int NULL DEFAULT 0,
  `finished_tasks` int NULL DEFAULT 0,
  `rule_desc` varchar(255) NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `plan_file`;
CREATE TABLE `plan_file` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `category` varchar(50) NULL,
  `file_name` varchar(200) NOT NULL,
  `upload_date` date NULL,
  `file_id` bigint NULL DEFAULT 0,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `spec_project`;
CREATE TABLE `spec_project` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `plan_name` varchar(150) NULL,
  `name` varchar(150) NOT NULL,
  `year` int NULL DEFAULT 0,
  `is_province` varchar(10) NULL,
  `project_type` varchar(50) NULL,
  `project_category` varchar(50) NULL,
  `build_unit` varchar(100) NULL,
  `establish_date` date NULL,
  `tender_date` date NULL,
  `construct_unit` varchar(100) NULL,
  `supervise_unit` varchar(100) NULL,
  `start_date` date NULL,
  `end_date` date NULL,
  `accept_date` date NULL,
  `overview` text NULL,
  `budget` decimal(12,2) NULL,
  `contract_amount` decimal(12,2) NULL,
  `drawing_budget` decimal(12,2) NULL,
  `settle_amount` decimal(12,2) NULL,
  `balance_amount` decimal(12,2) NULL,
  `paid_amount` decimal(12,2) NULL,
  `attachment` varchar(500) NULL,
  `node_status` varchar(50) NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `spec_project_node`;
CREATE TABLE `spec_project_node` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint NULL DEFAULT 0,
  `node_code` varchar(50) NULL,
  `node_name` varchar(100) NULL,
  `node_date` date NULL,
  `phase` varchar(20) NULL,
  `status` varchar(20) NULL,
  `suggestion_file` varchar(255) NULL,
  `basis_file` varchar(255) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `spec_project_month`;
CREATE TABLE `spec_project_month` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint NULL DEFAULT 0,
  `month` varchar(20) NULL,
  `finish_rate` decimal(6,2) NULL,
  `progress` decimal(5,2) NULL,
  `pay_amount` decimal(12,2) NULL,
  `pay_item` varchar(200) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `routine_project`;
CREATE TABLE `routine_project` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(150) NOT NULL,
  `year` int NULL DEFAULT 0,
  `project_type` varchar(50) NULL,
  `build_unit` varchar(100) NULL,
  `contract_amount` decimal(12,2) NULL,
  `node_status` varchar(50) NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `routine_month`;
CREATE TABLE `routine_month` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `project_id` bigint NULL DEFAULT 0,
  `project_name` varchar(150) NULL,
  `month` varchar(20) NULL,
  `progress` decimal(5,2) NULL,
  `amount` decimal(12,2) NULL,
  `finish_rate` decimal(6,2) NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `patrol_task`;
CREATE TABLE `patrol_task` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(150) NOT NULL,
  `task_type` varchar(50) NULL,
  `month` varchar(20) NULL,
  `start_time` date NULL,
  `end_time` date NULL,
  `status` varchar(20) NULL,
  `plan_id` bigint NULL DEFAULT 0,
  `district` varchar(50) NULL,
  `handler` varchar(50) NULL,
  `finish_time` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `patrol_record`;
CREATE TABLE `patrol_record` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(150) NULL,
  `event_category` varchar(50) NULL,
  `patrol_type` varchar(50) NULL,
  `start_time` datetime NULL,
  `end_time` datetime NULL,
  `mileage` decimal(10,2) NULL,
  `status` varchar(20) NULL,
  `handler` varchar(50) NULL,
  `result` varchar(255) NULL,
  `file_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `patrol_track`;
CREATE TABLE `patrol_track` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NULL DEFAULT 0,
  `record_time` datetime NULL,
  `lng` decimal(11,6) NULL,
  `lat` decimal(11,6) NULL,
  `speed` decimal(8,2) NULL,
  `mileage` decimal(10,2) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `scale_plan`;
CREATE TABLE `scale_plan` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(150) NOT NULL,
  `year` int NULL DEFAULT 0,
  `report_dept` varchar(100) NULL,
  `report_time` datetime NULL,
  `audit_status` varchar(20) NULL,
  `report_status` varchar(20) NULL,
  `audit_user` varchar(50) NULL,
  `audit_time` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `scale_plan_detail`;
CREATE TABLE `scale_plan_detail` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `plan_id` bigint NULL DEFAULT 0,
  `channel_name` varchar(100) NULL,
  `section_start` varchar(50) NULL,
  `section_end` varchar(50) NULL,
  `level_name` varchar(20) NULL,
  `length` decimal(10,2) NULL,
  `nav_width` decimal(10,2) NULL,
  `min_depth` decimal(8,2) NULL,
  `bottom_width` decimal(10,2) NULL,
  `bend_radius` decimal(10,2) NULL,
  `design_level` decimal(10,2) NULL,
  `bottom_elevation` decimal(10,2) NULL,
  `guarantee_rate` decimal(6,2) NULL,
  `manage_unit` varchar(100) NULL,
  `water_station` varchar(100) NULL,
  `collect_time` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `scale_actual`;
CREATE TABLE `scale_actual` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `channel_name` varchar(100) NULL,
  `section_start` varchar(50) NULL,
  `section_end` varchar(50) NULL,
  `year` int NULL DEFAULT 0,
  `quarter` varchar(10) NULL,
  `nav_width` decimal(10,2) NULL,
  `min_depth` decimal(8,2) NULL,
  `bottom_width` decimal(10,2) NULL,
  `bend_radius` decimal(10,2) NULL,
  `design_level` decimal(10,2) NULL,
  `bottom_elevation` decimal(10,2) NULL,
  `collect_time` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `scale_compare`;
CREATE TABLE `scale_compare` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `year` int NULL DEFAULT 0,
  `quarter` varchar(10) NULL,
  `abnormal_content` varchar(500) NULL,
  `plan_value` varchar(100) NULL,
  `actual_value` varchar(100) NULL,
  `threshold` decimal(10,2) NULL,
  `handle_status` varchar(20) NULL,
  `handle_user` varchar(50) NULL,
  `handle_time` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `kb_doc`;
CREATE TABLE `kb_doc` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `doc_no` varchar(100) NULL,
  `doc_type` varchar(50) NULL,
  `publish_unit` varchar(100) NULL,
  `publish_time` date NULL,
  `download_count` int NULL DEFAULT 0,
  `file_id` bigint NULL DEFAULT 0,
  `content` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `kb_model`;
CREATE TABLE `kb_model` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `model_type` varchar(50) NULL,
  `standard_no` varchar(100) NULL,
  `spec` varchar(100) NULL,
  `material` varchar(100) NULL,
  `image_url` varchar(500) NULL,
  `model_url` varchar(500) NULL,
  `intro` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `em_plan`;
CREATE TABLE `em_plan` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `dept` varchar(100) NULL,
  `name` varchar(200) NOT NULL,
  `creator` varchar(50) NULL,
  `create_time2` datetime NULL,
  `drill_status` varchar(20) NULL,
  `level` varchar(20) NULL,
  `content` text NULL,
  `file_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `em_task`;
CREATE TABLE `em_task` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(200) NOT NULL,
  `duty_dept` varchar(100) NULL,
  `actual_amount` decimal(12,2) NULL,
  `status` varchar(20) NULL,
  `node_status` varchar(50) NULL,
  `start_time` date NULL,
  `end_time` date NULL,
  `content` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `em_spare`;
CREATE TABLE `em_spare` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `name` varchar(100) NOT NULL,
  `spare_type` varchar(50) NULL,
  `spec` varchar(100) NULL,
  `quantity` int NULL DEFAULT 0,
  `unit` varchar(20) NULL,
  `warn_quantity` int NULL DEFAULT 0,
  `location` varchar(200) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `em_spare_record`;
CREATE TABLE `em_spare_record` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `spare_id` bigint NULL DEFAULT 0,
  `spare_name` varchar(100) NULL,
  `biz_type` varchar(20) NULL,
  `quantity` int NULL DEFAULT 0,
  `unit` varchar(20) NULL,
  `operate_time` datetime NULL,
  `operator` varchar(50) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `tech_check`;
CREATE TABLE `tech_check` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `unit_id` bigint NULL DEFAULT 0,
  `unit_name` varchar(100) NULL,
  `dept` varchar(100) NULL,
  `name` varchar(200) NOT NULL,
  `year` int NULL DEFAULT 0,
  `create_user` varchar(50) NULL,
  `status` varchar(20) NULL,
  `report_time` datetime NULL,
  `score` decimal(6,2) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `report_custom`;
CREATE TABLE `report_custom` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `biz_type` varchar(50) NULL,
  `columns_json` text NULL,
  `creator` varchar(50) NULL,
  `status` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_user_role`;
CREATE TABLE `sys_user_role` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT 0,
  `role_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_permission`;
CREATE TABLE `sys_permission` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `parent_id` bigint NULL DEFAULT 0,
  `perm_code` varchar(128) NULL,
  `perm_name` varchar(128) NULL,
  `perm_type` varchar(128) NULL,
  `path` varchar(128) NULL,
  `component` varchar(128) NULL,
  `api` varchar(128) NULL,
  `sort_no` int NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_role_permission`;
CREATE TABLE `sys_role_permission` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `role_id` bigint NULL DEFAULT 0,
  `perm_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_operation_log`;
CREATE TABLE `sys_operation_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT 0,
  `user_name` varchar(128) NULL,
  `module` varchar(128) NULL,
  `operation` varchar(128) NULL,
  `method` varchar(128) NULL,
  `request_uri` varchar(128) NULL,
  `params` text NULL,
  `result_code` varchar(128) NULL,
  `ip` varchar(128) NULL,
  `user_agent` varchar(128) NULL,
  `duration` int NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_approval_flow`;
CREATE TABLE `sys_approval_flow` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `flow_code` varchar(128) NULL,
  `flow_name` varchar(128) NULL,
  `biz_type` varchar(128) NULL,
  `version` varchar(128) NULL,
  `node_config` text NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_approval_instance`;
CREATE TABLE `sys_approval_instance` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `flow_id` bigint NULL DEFAULT 0,
  `biz_type` varchar(128) NULL,
  `biz_id` bigint NULL DEFAULT 0,
  `title` varchar(128) NULL,
  `applicant_id` bigint NULL DEFAULT 0,
  `apply_org_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `current_node` decimal(12,3) NULL,
  `submit_at` varchar(128) NULL,
  `finish_at` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_approval_task`;
CREATE TABLE `sys_approval_task` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `instance_id` bigint NULL DEFAULT 0,
  `node_code` varchar(128) NULL,
  `node_name` varchar(128) NULL,
  `assignee_id` bigint NULL DEFAULT 0,
  `action` varchar(128) NULL,
  `opinion` text NULL,
  `attachment_ids` varchar(255) NULL,
  `deadline` varchar(128) NULL,
  `handled_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sys_notice`;
CREATE TABLE `sys_notice` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(128) NULL,
  `content` text NULL,
  `notice_type` varchar(128) NULL,
  `publish_org_id` bigint NULL DEFAULT 0,
  `publish_at` datetime NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `alm_alarm`;
CREATE TABLE `alm_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `alarm_no` varchar(128) NULL,
  `alarm_domain` varchar(128) NULL,
  `alarm_type` varchar(128) NULL,
  `alarm_level` varchar(128) NULL,
  `biz_type` varchar(128) NULL,
  `biz_id` bigint NULL DEFAULT 0,
  `title` varchar(200) NULL,
  `content` text NULL,
  `lon` decimal(10,7) NULL,
  `lat` decimal(10,7) NULL,
  `geom` varchar(255) NULL,
  `detect_time` datetime NULL,
  `detect_source` varchar(128) NULL,
  `status` varchar(128) NULL,
  `current_handler_id` bigint NULL DEFAULT 0,
  `push_channels` varchar(100) NULL,
  `closed_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `alm_disposal`;
CREATE TABLE `alm_disposal` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `alarm_id` bigint NULL DEFAULT 0,
  `dispatch_no` varchar(128) NULL,
  `dispatch_type` varchar(128) NULL,
  `assignee_id` bigint NULL DEFAULT 0,
  `assignee_org_id` bigint NULL DEFAULT 0,
  `deadline` varchar(128) NULL,
  `receive_at` datetime NULL,
  `handle_at` datetime NULL,
  `measure` text NULL,
  `result` varchar(128) NULL,
  `review_status` varchar(128) NULL,
  `reviewer_id` bigint NULL DEFAULT 0,
  `review_at` varchar(128) NULL,
  `close_at` datetime NULL,
  `attachment_ids` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `bcn_terminal_bind`;
CREATE TABLE `bcn_terminal_bind` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `beacon_id` bigint NULL DEFAULT 0,
  `terminal_id` bigint NULL DEFAULT 0,
  `bind_type` varchar(128) NULL,
  `bind_at` datetime NULL,
  `unbind_at` datetime NULL,
  `bind_reason` text NULL,
  `operator` varchar(128) NULL,
  `approval_instance_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `attachment_ids` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `bcn_terminal_alarm`;
CREATE TABLE `bcn_terminal_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `alm_alarm_id` bigint NULL DEFAULT 0,
  `terminal_id` bigint NULL DEFAULT 0,
  `beacon_id` bigint NULL DEFAULT 0,
  `alarm_type` varchar(128) NULL,
  `alarm_level` varchar(128) NULL,
  `alarm_value` varchar(128) NULL,
  `threshold_value` varchar(128) NULL,
  `first_at` varchar(128) NULL,
  `last_at` varchar(128) NULL,
  `duration` int NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `bcn_beacon_alarm`;
CREATE TABLE `bcn_beacon_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `alm_alarm_id` bigint NULL DEFAULT 0,
  `beacon_id` bigint NULL DEFAULT 0,
  `alarm_type` varchar(128) NULL,
  `alarm_level` varchar(128) NULL,
  `detect_source` varchar(128) NULL,
  `detect_at` datetime NULL,
  `lon` decimal(10,7) NULL,
  `lat` decimal(10,7) NULL,
  `geom` decimal(10,7) NULL,
  `affect_range` varchar(128) NULL,
  `risk_level` varchar(128) NULL,
  `snapshot` text NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `bcn_beacon_shift_advice`;
CREATE TABLE `bcn_beacon_shift_advice` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `beacon_id` bigint NULL DEFAULT 0,
  `trigger_type` varchar(128) NULL,
  `survey_id` bigint NULL DEFAULT 0,
  `sil_feature_id` bigint NULL DEFAULT 0,
  `current_depth` decimal(12,3) NULL,
  `silt_thickness` decimal(12,3) NULL,
  `advice_lon` text NULL,
  `advice_lat` text NULL,
  `advice_geom` text NULL,
  `adjust_direction` varchar(128) NULL,
  `shift_distance` decimal(12,3) NULL,
  `scheme_desc` text NULL,
  `confidence` varchar(128) NULL,
  `status` varchar(128) NULL,
  `reviewer_id` bigint NULL DEFAULT 0,
  `review_at` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `bcn_beacon_replace`;
CREATE TABLE `bcn_beacon_replace` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `replace_no` varchar(128) NULL,
  `beacon_id` bigint NULL DEFAULT 0,
  `replace_reason` text NULL,
  `old_snapshot` text NULL,
  `new_beacon_code` varchar(128) NULL,
  `new_beacon_type` varchar(128) NULL,
  `new_light_char` varchar(128) NULL,
  `new_geom` decimal(10,7) NULL,
  `apply_user_id` bigint NULL DEFAULT 0,
  `approval_instance_id` bigint NULL DEFAULT 0,
  `dispatch_task_id` bigint NULL DEFAULT 0,
  `material_outbound_id` bigint NULL DEFAULT 0,
  `old_recover_status` varchar(128) NULL,
  `new_set_date` date NULL,
  `acceptance_result` varchar(128) NULL,
  `archive_at` datetime NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `bcn_beacon_change`;
CREATE TABLE `bcn_beacon_change` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `beacon_id` bigint NULL DEFAULT 0,
  `change_type` varchar(128) NULL,
  `before_snapshot` text NULL,
  `after_snapshot` text NULL,
  `change_at` datetime NULL,
  `reason` text NULL,
  `operator` varchar(128) NULL,
  `approval_instance_id` bigint NULL DEFAULT 0,
  `related_biz_id` decimal(10,7) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `bcn_beacon_waterdepth`;
CREATE TABLE `bcn_beacon_waterdepth` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `beacon_id` bigint NULL DEFAULT 0,
  `survey_id` bigint NULL DEFAULT 0,
  `survey_date` date NULL,
  `depth_value` decimal(12,3) NULL,
  `silt_thickness` decimal(12,3) NULL,
  `terrain_change` varchar(128) NULL,
  `shallow_flag` varchar(2) NULL,
  `geom` decimal(10,7) NULL,
  `data_source` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `bcn_beacon_material`;
CREATE TABLE `bcn_beacon_material` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `beacon_id` bigint NULL DEFAULT 0,
  `material_id` bigint NULL DEFAULT 0,
  `config_qty` text NULL,
  `install_date` date NULL,
  `replace_cycle` varchar(128) NULL,
  `last_replace_date` date NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `shp_certificate`;
CREATE TABLE `shp_certificate` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ship_id` bigint NULL DEFAULT 0,
  `cert_type` varchar(128) NULL,
  `cert_no` varchar(128) NULL,
  `issue_org` varchar(128) NULL,
  `issue_date` date NULL,
  `valid_from` varchar(128) NULL,
  `valid_to` varchar(128) NULL,
  `file_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mon_station`;
CREATE TABLE `mon_station` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `station_code` varchar(128) NULL,
  `station_name` varchar(128) NULL,
  `station_type` varchar(128) NULL,
  `lon` decimal(10,7) NULL,
  `lat` decimal(10,7) NULL,
  `geom` varchar(255) NULL,
  `region_code` varchar(128) NULL,
  `mileage` decimal(10,3) NULL,
  `channel_id` bigint NULL DEFAULT 0,
  `monitor_elements` varchar(200) NULL,
  `device_model` varchar(100) NULL,
  `default_datum` varchar(50) NULL,
  `comm_mode` varchar(50) NULL,
  `maint_org_id` bigint NULL DEFAULT 0,
  `use_date` date NULL,
  `run_status` varchar(128) NULL,
  `video_stream_url` varchar(500) NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mon_station_metric`;
CREATE TABLE `mon_station_metric` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `station_id` bigint NULL DEFAULT 0,
  `metric_code` varchar(128) NULL,
  `metric_name` varchar(128) NULL,
  `unit` varchar(128) NULL,
  `precision` varchar(128) NULL,
  `sample_interval` int NULL DEFAULT 0,
  `valid_min` varchar(128) NULL,
  `valid_max` varchar(128) NULL,
  `alarm_threshold` text NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mon_observation`;
CREATE TABLE `mon_observation` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `station_id` bigint NULL DEFAULT 0,
  `metric_code` varchar(128) NULL,
  `obs_time` datetime NULL,
  `obs_value` varchar(128) NULL,
  `quality_flag` varchar(128) NULL,
  `data_source` varchar(128) NULL,
  `raw_json` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mon_data_supplement`;
CREATE TABLE `mon_data_supplement` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `station_id` bigint NULL DEFAULT 0,
  `metric_code` varchar(128) NULL,
  `start_time` varchar(128) NULL,
  `end_time` varchar(128) NULL,
  `method` decimal(10,7) NULL,
  `fill_value` varchar(128) NULL,
  `fill_count` int NULL DEFAULT 0,
  `operator` varchar(128) NULL,
  `reason` text NULL,
  `verify_status` varchar(128) NULL,
  `verify_by` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mon_data_quality`;
CREATE TABLE `mon_data_quality` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `station_id` bigint NULL DEFAULT 0,
  `metric_code` varchar(128) NULL,
  `check_time` datetime NULL,
  `issue_type` varchar(128) NULL,
  `issue_desc` text NULL,
  `issue_count` int NULL DEFAULT 0,
  `handle_method` varchar(128) NULL,
  `handle_result` varchar(128) NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mon_device_runtime`;
CREATE TABLE `mon_device_runtime` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `station_id` bigint NULL DEFAULT 0,
  `report_time` datetime NULL,
  `online_status` varchar(128) NULL,
  `signal_strength` varchar(128) NULL,
  `supply_voltage` decimal(12,3) NULL,
  `data_interval` int NULL DEFAULT 0,
  `missing_count` int NULL DEFAULT 0,
  `alarm_flag` varchar(2) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `chn_segment`;
CREATE TABLE `chn_segment` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `channel_id` bigint NULL DEFAULT 0,
  `segment_code` varchar(128) NULL,
  `segment_name` varchar(128) NULL,
  `start_mileage` decimal(12,3) NULL,
  `end_mileage` decimal(12,3) NULL,
  `segment_type` varchar(128) NULL,
  `design_depth` decimal(12,3) NULL,
  `design_width` decimal(12,3) NULL,
  `design_bend_radius` decimal(12,3) NULL,
  `maint_depth` decimal(12,3) NULL,
  `maint_width` decimal(12,3) NULL,
  `maint_bend_radius` decimal(12,3) NULL,
  `geom` decimal(10,7) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `chn_scale_standard`;
CREATE TABLE `chn_scale_standard` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `standard_type` varchar(128) NULL,
  `depth` decimal(12,3) NULL,
  `width` decimal(12,3) NULL,
  `bend_radius` decimal(12,3) NULL,
  `nav_level` varchar(128) NULL,
  `effective_from` varchar(128) NULL,
  `effective_to` varchar(128) NULL,
  `version` varchar(128) NULL,
  `approve_status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `chn_section`;
CREATE TABLE `chn_section` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `survey_id` bigint NULL DEFAULT 0,
  `segment_id` bigint NULL DEFAULT 0,
  `mileage` decimal(12,3) NULL,
  `section_no` varchar(128) NULL,
  `water_level` varchar(128) NULL,
  `section_points` text NULL,
  `width` decimal(12,3) NULL,
  `area` decimal(12,3) NULL,
  `geom` decimal(10,7) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `chn_shoal`;
CREATE TABLE `chn_shoal` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `survey_id` bigint NULL DEFAULT 0,
  `shoal_name` varchar(128) NULL,
  `depth` decimal(12,3) NULL,
  `area` decimal(12,3) NULL,
  `silt_thickness` decimal(12,3) NULL,
  `change_trend` varchar(128) NULL,
  `severity` varchar(128) NULL,
  `lon` decimal(10,7) NULL,
  `lat` decimal(10,7) NULL,
  `geom` decimal(10,7) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `chn_scale_threshold`;
CREATE TABLE `chn_scale_threshold` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `channel_level` varchar(128) NULL,
  `season` varchar(128) NULL,
  `depth_min` decimal(12,3) NULL,
  `width_min` decimal(12,3) NULL,
  `bend_radius_min` decimal(12,3) NULL,
  `warn_level` varchar(128) NULL,
  `effective_from` varchar(128) NULL,
  `effective_to` varchar(128) NULL,
  `version` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `chn_guarantee_stat`;
CREATE TABLE `chn_guarantee_stat` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period_type` varchar(128) NULL,
  `period` varchar(128) NULL,
  `region_code` varchar(128) NULL,
  `org_id` bigint NULL DEFAULT 0,
  `segment_id` bigint NULL DEFAULT 0,
  `total_count` int NULL DEFAULT 0,
  `qualified_count` int NULL DEFAULT 0,
  `guarantee_rate` decimal(6,2) NULL,
  `reaching_rate` decimal(6,2) NULL,
  `excellent_rate` decimal(6,2) NULL,
  `rank_no` varchar(128) NULL,
  `score` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pln_plan_adjust`;
CREATE TABLE `pln_plan_adjust` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `plan_id` bigint NULL DEFAULT 0,
  `adjust_type` varchar(128) NULL,
  `before_snapshot` text NULL,
  `after_snapshot` text NULL,
  `reason` text NULL,
  `apply_by` varchar(128) NULL,
  `approval_instance_id` bigint NULL DEFAULT 0,
  `adjust_at` datetime NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pln_task`;
CREATE TABLE `pln_task` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_no` varchar(128) NULL,
  `plan_id` bigint NULL DEFAULT 0,
  `plan_item_id` bigint NULL DEFAULT 0,
  `task_name` varchar(128) NULL,
  `task_type` varchar(128) NULL,
  `work_content` text NULL,
  `work_scope` varchar(128) NULL,
  `segment_id` bigint NULL DEFAULT 0,
  `engineering_qty` varchar(128) NULL,
  `deadline` varchar(128) NULL,
  `resp_org_id` bigint NULL DEFAULT 0,
  `resp_person_id` bigint NULL DEFAULT 0,
  `resource_config` text NULL,
  `source` varchar(128) NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pln_schedule`;
CREATE TABLE `pln_schedule` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NULL DEFAULT 0,
  `ship_id` bigint NULL DEFAULT 0,
  `crew_ids` varchar(255) NULL,
  `device_ids` varchar(255) NULL,
  `start_time` varchar(128) NULL,
  `end_time` varchar(128) NULL,
  `work_area` decimal(12,3) NULL,
  `conflict_flag` varchar(2) NULL,
  `conflict_reason` text NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pln_task_dispatch`;
CREATE TABLE `pln_task_dispatch` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NULL DEFAULT 0,
  `dispatch_target` varchar(128) NULL,
  `target_id` bigint NULL DEFAULT 0,
  `dispatch_at` datetime NULL,
  `dispatcher_id` bigint NULL DEFAULT 0,
  `push_channel` varchar(128) NULL,
  `receive_at` datetime NULL,
  `progress` varchar(128) NULL,
  `finish_at` datetime NULL,
  `feedback` text NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pln_progress`;
CREATE TABLE `pln_progress` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NULL DEFAULT 0,
  `plan_id` bigint NULL DEFAULT 0,
  `report_date` date NULL,
  `planned_qty` varchar(128) NULL,
  `completed_qty` varchar(128) NULL,
  `completion_rate` decimal(6,2) NULL,
  `overdue_days` int NULL DEFAULT 0,
  `progress_status` varchar(128) NULL,
  `warn_level` varchar(128) NULL,
  `attachment_ids` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pln_conflict`;
CREATE TABLE `pln_conflict` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `check_batch` varchar(128) NULL,
  `conflict_type` varchar(128) NULL,
  `plan_ids` varchar(255) NULL,
  `task_ids` varchar(255) NULL,
  `description` text NULL,
  `level` varchar(128) NULL,
  `suggest` text NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `ptl_issue`;
CREATE TABLE `ptl_issue` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `issue_no` varchar(128) NULL,
  `record_id` bigint NULL DEFAULT 0,
  `source` varchar(128) NULL,
  `issue_type` varchar(128) NULL,
  `issue_level` varchar(128) NULL,
  `issue_desc` text NULL,
  `lon` decimal(10,7) NULL,
  `lat` decimal(10,7) NULL,
  `geom` varchar(255) NULL,
  `image_ids` varchar(500) NULL,
  `report_at` datetime NULL,
  `reporter_id` bigint NULL DEFAULT 0,
  `auto_classify` varchar(100) NULL,
  `kb_id` bigint NULL DEFAULT 0,
  `resp_org_id` bigint NULL DEFAULT 0,
  `process_flow` varchar(50) NULL,
  `alarm_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `close_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `ptl_device`;
CREATE TABLE `ptl_device` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `device_code` varchar(128) NULL,
  `device_name` varchar(128) NULL,
  `device_type` varchar(128) NULL,
  `model` varchar(128) NULL,
  `sn` varchar(128) NULL,
  `org_id` bigint NULL DEFAULT 0,
  `bind_user_id` bigint NULL DEFAULT 0,
  `use_date` datetime NULL,
  `status` varchar(128) NULL,
  `maint_record` varchar(128) NULL,
  `lon` decimal(10,7) NULL,
  `lat` decimal(10,7) NULL,
  `geom` decimal(10,7) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `ptl_route`;
CREATE TABLE `ptl_route` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `route_name` varchar(128) NULL,
  `channel_id` bigint NULL DEFAULT 0,
  `route_type` varchar(128) NULL,
  `waypoints` text NULL,
  `geom` decimal(10,7) NULL,
  `distance` decimal(12,3) NULL,
  `est_duration` int NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `ptl_issue_kb`;
CREATE TABLE `ptl_issue_kb` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `issue_category` varchar(128) NULL,
  `issue_desc` text NULL,
  `level` varchar(128) NULL,
  `dispose_measure` text NULL,
  `resp_org_id` bigint NULL DEFAULT 0,
  `typical_case` varchar(128) NULL,
  `version` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `ptl_archive`;
CREATE TABLE `ptl_archive` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `record_id` bigint NULL DEFAULT 0,
  `plan_id` bigint NULL DEFAULT 0,
  `archive_type` varchar(128) NULL,
  `file_id` bigint NULL DEFAULT 0,
  `survey_id` bigint NULL DEFAULT 0,
  `archive_at` datetime NULL,
  `archive_by` varchar(128) NULL,
  `retention` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `ptl_report`;
CREATE TABLE `ptl_report` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `report_no` varchar(128) NULL,
  `record_id` bigint NULL DEFAULT 0,
  `plan_id` bigint NULL DEFAULT 0,
  `period` varchar(128) NULL,
  `summary` varchar(128) NULL,
  `issue_stat` text NULL,
  `dispose_stat` text NULL,
  `content` text NULL,
  `file_id` bigint NULL DEFAULT 0,
  `report_at` datetime NULL,
  `report_by` varchar(128) NULL,
  `seal_status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `ptl_compare`;
CREATE TABLE `ptl_compare` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `channel_id` bigint NULL DEFAULT 0,
  `segment_id` bigint NULL DEFAULT 0,
  `period_a` varchar(128) NULL,
  `period_b` varchar(128) NULL,
  `compare_dim` varchar(128) NULL,
  `result_json` text NULL,
  `trend_desc` text NULL,
  `file_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mob_message`;
CREATE TABLE `mob_message` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `msg_type` varchar(128) NULL,
  `title` varchar(200) NULL,
  `content` text NULL,
  `biz_type` varchar(128) NULL,
  `biz_id` bigint NULL DEFAULT 0,
  `level` varchar(128) NULL,
  `sender_id` bigint NULL DEFAULT 0,
  `send_time` datetime NULL,
  `push_channel` varchar(100) NULL,
  `target_scope` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mob_checkin`;
CREATE TABLE `mob_checkin` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT 0,
  `task_id` bigint NULL DEFAULT 0,
  `patrol_record_id` bigint NULL DEFAULT 0,
  `checkin_type` varchar(128) NULL,
  `checkin_time` datetime NULL,
  `lon` decimal(10,7) NULL,
  `lat` decimal(10,7) NULL,
  `geom` decimal(10,7) NULL,
  `address` varchar(128) NULL,
  `track_id` bigint NULL DEFAULT 0,
  `device_info` varchar(128) NULL,
  `valid_flag` varchar(2) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mob_offline_sync`;
CREATE TABLE `mob_offline_sync` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT 0,
  `device_id` bigint NULL DEFAULT 0,
  `data_type` varchar(128) NULL,
  `local_id` bigint NULL DEFAULT 0,
  `record_count` varchar(128) NULL,
  `sync_at` datetime NULL,
  `sync_status` varchar(128) NULL,
  `fail_count` varchar(128) NULL,
  `error_msg` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mob_voice`;
CREATE TABLE `mob_voice` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT 0,
  `biz_type` varchar(128) NULL,
  `biz_id` bigint NULL DEFAULT 0,
  `voice_file_id` bigint NULL DEFAULT 0,
  `duration` int NULL DEFAULT 0,
  `transcript` varchar(128) NULL,
  `asr_status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mob_event_report`;
CREATE TABLE `mob_event_report` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT 0,
  `issue_id` bigint NULL DEFAULT 0,
  `event_type` varchar(128) NULL,
  `event_desc` text NULL,
  `lon` decimal(10,7) NULL,
  `lat` decimal(10,7) NULL,
  `geom` decimal(10,7) NULL,
  `report_time` datetime NULL,
  `media_ids` varchar(255) NULL,
  `voice_id` bigint NULL DEFAULT 0,
  `device_info` varchar(128) NULL,
  `sync_status` varchar(128) NULL,
  `auto_classify_result` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mob_route_plan`;
CREATE TABLE `mob_route_plan` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT 0,
  `task_id` bigint NULL DEFAULT 0,
  `plan_type` varchar(128) NULL,
  `route_id` bigint NULL DEFAULT 0,
  `waypoints` text NULL,
  `distance` decimal(12,3) NULL,
  `est_duration` int NULL DEFAULT 0,
  `weather_snapshot` text NULL,
  `tide_window` varchar(128) NULL,
  `recommend_reason` text NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mob_nearby_search`;
CREATE TABLE `mob_nearby_search` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT 0,
  `biz_types` varchar(128) NULL,
  `center_lon` decimal(10,7) NULL,
  `center_lat` decimal(10,7) NULL,
  `center_geom` decimal(10,7) NULL,
  `radius` decimal(12,3) NULL,
  `keyword` varchar(128) NULL,
  `result_count` varchar(128) NULL,
  `search_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mob_message_receiver`;
CREATE TABLE `mob_message_receiver` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `msg_id` bigint NULL DEFAULT 0,
  `receiver_id` bigint NULL DEFAULT 0,
  `read_flag` varchar(2) NULL,
  `read_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_evaluation`;
CREATE TABLE `rpt_evaluation` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `org_id` bigint NULL DEFAULT 0,
  `plan_exec_rate` decimal(6,2) NULL,
  `task_completion_rate` decimal(6,2) NULL,
  `scale_guarantee_rate` decimal(6,2) NULL,
  `hazard_rectify_rate` decimal(6,2) NULL,
  `score` decimal(6,2) NULL,
  `rank_no` varchar(100) NULL,
  `result_level` varchar(128) NULL,
  `report_file_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_template`;
CREATE TABLE `rpt_template` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `template_code` decimal(10,7) NULL,
  `template_name` decimal(10,7) NULL,
  `report_type` varchar(128) NULL,
  `biz_domain` varchar(128) NULL,
  `content_config` text NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_instance`;
CREATE TABLE `rpt_instance` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `template_id` decimal(10,7) NULL,
  `report_period` varchar(128) NULL,
  `report_date` date NULL,
  `org_id` bigint NULL DEFAULT 0,
  `file_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `generated_by` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_plan_summary`;
CREATE TABLE `rpt_plan_summary` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `org_id` bigint NULL DEFAULT 0,
  `plan_type` varchar(128) NULL,
  `plan_count` varchar(128) NULL,
  `total_qty` varchar(128) NULL,
  `completed_qty` varchar(128) NULL,
  `resource_summary` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_plan_exec`;
CREATE TABLE `rpt_plan_exec` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `org_id` bigint NULL DEFAULT 0,
  `plan_id` bigint NULL DEFAULT 0,
  `plan_completion_rate` decimal(6,2) NULL,
  `task_exec_rate` decimal(6,2) NULL,
  `timely_dispose_rate` decimal(6,2) NULL,
  `overdue_rate` decimal(6,2) NULL,
  `compare_json` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_beacon_status`;
CREATE TABLE `rpt_beacon_status` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `stat_date` date NULL,
  `period_type` varchar(128) NULL,
  `total_count` varchar(128) NULL,
  `normal_count` varchar(128) NULL,
  `abnormal_count` varchar(128) NULL,
  `offline_count` varchar(128) NULL,
  `fault_times` int NULL DEFAULT 0,
  `recovery_timely_rate` decimal(6,2) NULL,
  `normal_rate` decimal(6,2) NULL,
  `trend_json` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_beacon_static`;
CREATE TABLE `rpt_beacon_static` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `dimension` varchar(128) NULL,
  `dimension_value` varchar(128) NULL,
  `count` int NULL DEFAULT 0,
  `ratio` decimal(6,2) NULL,
  `structure_json` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_beacon_change`;
CREATE TABLE `rpt_beacon_change` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `org_id` bigint NULL DEFAULT 0,
  `change_type` varchar(128) NULL,
  `count` int NULL DEFAULT 0,
  `detail_json` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_beacon_material`;
CREATE TABLE `rpt_beacon_material` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `material_id` bigint NULL DEFAULT 0,
  `consume_qty` varchar(128) NULL,
  `replace_freq` varchar(128) NULL,
  `use_efficiency` decimal(6,2) NULL,
  `stock_change` varchar(128) NULL,
  `trend_json` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_terminal_online`;
CREATE TABLE `rpt_terminal_online` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `terminal_id` bigint NULL DEFAULT 0,
  `terminal_group` varchar(128) NULL,
  `total_count` varchar(128) NULL,
  `online_count` varchar(128) NULL,
  `offline_count` varchar(128) NULL,
  `fault_count` varchar(128) NULL,
  `online_rate` decimal(6,2) NULL,
  `comm_qualified_rate` decimal(6,2) NULL,
  `data_integrity_rate` decimal(6,2) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_hydro_series`;
CREATE TABLE `rpt_hydro_series` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `station_id` bigint NULL DEFAULT 0,
  `metric_code` varchar(128) NULL,
  `max_value` varchar(128) NULL,
  `min_value` varchar(128) NULL,
  `avg_value` varchar(128) NULL,
  `trend` varchar(128) NULL,
  `cycle_desc` text NULL,
  `series_json` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_ship_performance`;
CREATE TABLE `rpt_ship_performance` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `attendance_rate` decimal(6,2) NULL,
  `work_hours` int NULL DEFAULT 0,
  `efficiency` decimal(6,2) NULL,
  `energy_level` varchar(128) NULL,
  `maint_cost` decimal(14,2) NULL,
  `task_completion_rate` decimal(6,2) NULL,
  `score` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_metric_anomaly`;
CREATE TABLE `rpt_metric_anomaly` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `report_type` varchar(128) NULL,
  `report_instance_id` bigint NULL DEFAULT 0,
  `metric_name` varchar(128) NULL,
  `metric_value` varchar(128) NULL,
  `normal_range` varchar(128) NULL,
  `anomaly_type` varchar(128) NULL,
  `cause_analysis` text NULL,
  `impact_analysis` text NULL,
  `suggest` text NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `rpt_smart_suggest`;
CREATE TABLE `rpt_smart_suggest` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `suggest_type` text NULL,
  `basis` varchar(128) NULL,
  `content` text NULL,
  `confidence` varchar(128) NULL,
  `adopted_flag` varchar(2) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pub_scale_data`;
CREATE TABLE `pub_scale_data` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `catalog_id` bigint NULL DEFAULT 0,
  `segment_id` bigint NULL DEFAULT 0,
  `scale_type` varchar(128) NULL,
  `depth` decimal(8,2) NULL,
  `width` decimal(8,2) NULL,
  `bend_radius` decimal(10,2) NULL,
  `obstacle` text NULL,
  `limit_condition` text NULL,
  `valid_from` datetime NULL,
  `valid_to` datetime NULL,
  `data_source` varchar(128) NULL,
  `audit_status` varchar(128) NULL,
  `publish_status` varchar(128) NULL,
  `data_version` varchar(20) NULL,
  `editor_id` bigint NULL DEFAULT 0,
  `edit_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pub_data_catalog`;
CREATE TABLE `pub_data_catalog` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `catalog_code` varchar(128) NULL,
  `catalog_name` varchar(128) NULL,
  `category_code` varchar(128) NULL,
  `data_type` varchar(128) NULL,
  `owner_org_id` bigint NULL DEFAULT 0,
  `meta_json` text NULL,
  `update_cycle` varchar(128) NULL,
  `publish_status` varchar(128) NULL,
  `security_level` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pub_edit_log`;
CREATE TABLE `pub_edit_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `scale_id` bigint NULL DEFAULT 0,
  `edit_type` varchar(128) NULL,
  `before_snapshot` text NULL,
  `after_snapshot` text NULL,
  `editor_id` bigint NULL DEFAULT 0,
  `edit_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pub_update_policy`;
CREATE TABLE `pub_update_policy` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `catalog_id` bigint NULL DEFAULT 0,
  `data_type` varchar(128) NULL,
  `update_freq` decimal(6,2) NULL,
  `update_mode` varchar(128) NULL,
  `source_system` varchar(128) NULL,
  `enabled` varchar(2) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pub_release`;
CREATE TABLE `pub_release` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `release_no` varchar(128) NULL,
  `release_type` varchar(128) NULL,
  `scale_ids` varchar(255) NULL,
  `period` varchar(128) NULL,
  `channel_ids` varchar(255) NULL,
  `release_title` varchar(128) NULL,
  `content` text NULL,
  `approval_instance_id` bigint NULL DEFAULT 0,
  `release_at` datetime NULL,
  `releaser_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pub_channel`;
CREATE TABLE `pub_channel` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `channel_code` varchar(128) NULL,
  `channel_name` varchar(128) NULL,
  `channel_type` varchar(128) NULL,
  `endpoint` varchar(128) NULL,
  `auth_config` text NULL,
  `enabled` varchar(2) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pub_push_log`;
CREATE TABLE `pub_push_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `release_id` bigint NULL DEFAULT 0,
  `channel_id` bigint NULL DEFAULT 0,
  `target` varchar(128) NULL,
  `payload` text NULL,
  `push_at` datetime NULL,
  `result` varchar(128) NULL,
  `response` varchar(128) NULL,
  `retry_count` int NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pub_scale_alarm`;
CREATE TABLE `pub_scale_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `scale_id` bigint NULL DEFAULT 0,
  `segment_id` bigint NULL DEFAULT 0,
  `alarm_type` varchar(128) NULL,
  `alarm_value` varchar(128) NULL,
  `threshold_value` varchar(128) NULL,
  `notify_targets` varchar(128) NULL,
  `notify_channel` varchar(128) NULL,
  `notify_at` datetime NULL,
  `alm_alarm_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `pub_external_sync`;
CREATE TABLE `pub_external_sync` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `target_system` decimal(10,7) NULL,
  `data_type` varchar(128) NULL,
  `batch_no` varchar(128) NULL,
  `data_count` varchar(128) NULL,
  `sync_at` datetime NULL,
  `result` varchar(128) NULL,
  `receipt_no` varchar(128) NULL,
  `error_msg` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `enav_feature`;
CREATE TABLE `enav_feature` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `chart_id` bigint NULL DEFAULT 0,
  `feature_code` varchar(128) NULL,
  `feature_type` varchar(128) NULL,
  `feature_name` varchar(200) NULL,
  `attributes` text NULL,
  `geom` varchar(100) NULL,
  `layer_code` varchar(128) NULL,
  `biz_table` varchar(128) NULL,
  `biz_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `enav_chart`;
CREATE TABLE `enav_chart` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `chart_code` varchar(128) NULL,
  `chart_name` varchar(128) NULL,
  `chart_format` varchar(128) NULL,
  `chart_scale` decimal(6,2) NULL,
  `chart_version` varchar(128) NULL,
  `publish_date` date NULL,
  `bbox` varchar(128) NULL,
  `file_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `enav_render_rule`;
CREATE TABLE `enav_render_rule` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `feature_code` varchar(128) NULL,
  `render_standard` varchar(128) NULL,
  `symbol_config` text NULL,
  `label_config` text NULL,
  `min_zoom` int NULL DEFAULT 0,
  `max_zoom` int NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `viz_scene`;
CREATE TABLE `viz_scene` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `scene_name` varchar(128) NULL,
  `scene_type` varchar(128) NULL,
  `layout_config` text NULL,
  `org_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `viz_layer`;
CREATE TABLE `viz_layer` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `scene_id` bigint NULL DEFAULT 0,
  `layer_name` varchar(128) NULL,
  `layer_type` varchar(128) NULL,
  `data_source` varchar(128) NULL,
  `style_config` text NULL,
  `z_index` int NULL DEFAULT 0,
  `default_visible` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `viz_query_log`;
CREATE TABLE `viz_query_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT 0,
  `query_type` varchar(128) NULL,
  `params` text NULL,
  `result_count` varchar(128) NULL,
  `query_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `viz_compare`;
CREATE TABLE `viz_compare` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `compare_type` varchar(128) NULL,
  `period_a` varchar(128) NULL,
  `period_b` varchar(128) NULL,
  `result_json` text NULL,
  `geom_area` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `viz_metric_panel`;
CREATE TABLE `viz_metric_panel` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `scene_id` bigint NULL DEFAULT 0,
  `panel_name` varchar(128) NULL,
  `metric_codes` varchar(128) NULL,
  `chart_type` varchar(128) NULL,
  `config` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_survey_task`;
CREATE TABLE `sil_survey_task` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_no` varchar(128) NULL,
  `task_name` varchar(128) NULL,
  `task_type` varchar(128) NULL,
  `channel_id` bigint NULL DEFAULT 0,
  `segment_ids` varchar(200) NULL,
  `plan_start` date NULL,
  `plan_end` date NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `device_ids` varchar(200) NULL,
  `leader_id` bigint NULL DEFAULT 0,
  `progress` decimal(6,2) NULL,
  `status` varchar(128) NULL,
  `archive_status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_forecast_result`;
CREATE TABLE `sil_forecast_result` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NULL DEFAULT 0,
  `segment_id` bigint NULL DEFAULT 0,
  `forecast_date` date NULL,
  `forecast_type` varchar(128) NULL,
  `silt_thickness` decimal(8,2) NULL,
  `silt_range` decimal(12,2) NULL,
  `direction` varchar(50) NULL,
  `forecast_depth` decimal(8,2) NULL,
  `confidence` decimal(5,2) NULL,
  `data_version` varchar(20) NULL,
  `geom` varchar(100) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_device`;
CREATE TABLE `sil_device` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `device_code` varchar(128) NULL,
  `device_name` varchar(128) NULL,
  `device_type` varchar(128) NULL,
  `model` varchar(128) NULL,
  `sn` varchar(128) NULL,
  `install_position` varchar(128) NULL,
  `lon` decimal(10,7) NULL,
  `lat` decimal(10,7) NULL,
  `geom` decimal(10,7) NULL,
  `channel_id` bigint NULL DEFAULT 0,
  `segment_id` bigint NULL DEFAULT 0,
  `use_date` datetime NULL,
  `run_status` varchar(128) NULL,
  `maint_org_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_device_maint`;
CREATE TABLE `sil_device_maint` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `device_id` bigint NULL DEFAULT 0,
  `maint_type` varchar(128) NULL,
  `maint_date` date NULL,
  `fault_desc` text NULL,
  `handle_desc` text NULL,
  `operator` varchar(128) NULL,
  `next_date` varchar(128) NULL,
  `attachment_ids` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_monitor_data`;
CREATE TABLE `sil_monitor_data` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `device_id` bigint NULL DEFAULT 0,
  `station_id` bigint NULL DEFAULT 0,
  `metric_code` varchar(128) NULL,
  `obs_time` datetime NULL,
  `value` varchar(128) NULL,
  `lon` decimal(10,7) NULL,
  `lat` decimal(10,7) NULL,
  `quality_flag` varchar(128) NULL,
  `data_source` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_data_quality`;
CREATE TABLE `sil_data_quality` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `data_id` bigint NULL DEFAULT 0,
  `source_batch` varchar(128) NULL,
  `issue_type` varchar(128) NULL,
  `description` text NULL,
  `diagnose_result` varchar(128) NULL,
  `handle_method` varchar(128) NULL,
  `handle_result` varchar(128) NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_multisource`;
CREATE TABLE `sil_multisource` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `data_type` varchar(128) NULL,
  `source_system` varchar(128) NULL,
  `survey_task_id` bigint NULL DEFAULT 0,
  `survey_date` date NULL,
  `spatial_ref` varchar(128) NULL,
  `point_count` varchar(128) NULL,
  `file_id` bigint NULL DEFAULT 0,
  `align_status` varchar(128) NULL,
  `quality_status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_depth_compare`;
CREATE TABLE `sil_depth_compare` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `survey_a_id` bigint NULL DEFAULT 0,
  `survey_b_id` bigint NULL DEFAULT 0,
  `compare_type` varchar(128) NULL,
  `silt_thickness_avg` decimal(12,3) NULL,
  `silt_thickness_max` decimal(12,3) NULL,
  `scour_depth` decimal(12,3) NULL,
  `change_area` decimal(12,3) NULL,
  `change_trend` varchar(128) NULL,
  `result_file_id` bigint NULL DEFAULT 0,
  `geom` decimal(10,7) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_terrain_model`;
CREATE TABLE `sil_terrain_model` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `model_type` varchar(128) NULL,
  `survey_ids` varchar(255) NULL,
  `resolution` decimal(6,2) NULL,
  `file_id` bigint NULL DEFAULT 0,
  `build_date` date NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_feature`;
CREATE TABLE `sil_feature` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `survey_period` varchar(128) NULL,
  `silt_thickness` decimal(12,3) NULL,
  `silt_area` decimal(12,3) NULL,
  `silt_volume` decimal(12,3) NULL,
  `intensity_level` varchar(128) NULL,
  `gravity_lon` decimal(10,7) NULL,
  `gravity_lat` decimal(10,7) NULL,
  `high_freq_area` decimal(12,3) NULL,
  `trend_desc` text NULL,
  `geom` decimal(10,7) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_model`;
CREATE TABLE `sil_model` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `model_name` varchar(128) NULL,
  `model_type` varchar(128) NULL,
  `model_version` varchar(128) NULL,
  `algorithm_desc` text NULL,
  `input_params` text NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_model_param`;
CREATE TABLE `sil_model_param` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `model_id` bigint NULL DEFAULT 0,
  `param_name` varchar(128) NULL,
  `param_value` varchar(128) NULL,
  `unit` varchar(128) NULL,
  `calib_period` decimal(6,2) NULL,
  `calib_by` decimal(6,2) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_model_validation`;
CREATE TABLE `sil_model_validation` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `model_id` bigint NULL DEFAULT 0,
  `validate_period` varchar(128) NULL,
  `observed_ref` varchar(128) NULL,
  `mae` varchar(128) NULL,
  `rmse` varchar(128) NULL,
  `accuracy` varchar(128) NULL,
  `conclusion` text NULL,
  `validate_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_forecast_task`;
CREATE TABLE `sil_forecast_task` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_no` varchar(128) NULL,
  `model_id` bigint NULL DEFAULT 0,
  `forecast_type` decimal(10,7) NULL,
  `forecast_range` varchar(128) NULL,
  `start_date` varchar(128) NULL,
  `end_date` varchar(128) NULL,
  `segment_ids` varchar(255) NULL,
  `input_data_ref` varchar(128) NULL,
  `run_status` varchar(128) NULL,
  `run_at` datetime NULL,
  `operator` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_period_stat`;
CREATE TABLE `sil_period_stat` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period_type` varchar(128) NULL,
  `period` varchar(128) NULL,
  `segment_id` bigint NULL DEFAULT 0,
  `silt_volume` decimal(12,3) NULL,
  `silt_rate` decimal(6,2) NULL,
  `accum_thickness` decimal(12,3) NULL,
  `rule_desc` text NULL,
  `trend_json` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_depth_forecast`;
CREATE TABLE `sil_depth_forecast` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NULL DEFAULT 0,
  `segment_id` bigint NULL DEFAULT 0,
  `forecast_date` date NULL,
  `water_level` varchar(128) NULL,
  `tide` varchar(128) NULL,
  `weather` varchar(128) NULL,
  `forecast_depth` decimal(12,3) NULL,
  `navigable_depth` decimal(12,3) NULL,
  `condition_desc` text NULL,
  `geom` decimal(10,7) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_threshold`;
CREATE TABLE `sil_threshold` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `channel_level` varchar(128) NULL,
  `threshold_type` varchar(128) NULL,
  `level` varchar(128) NULL,
  `threshold_value` varchar(128) NULL,
  `effective_from` varchar(128) NULL,
  `effective_to` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_alarm`;
CREATE TABLE `sil_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `alm_alarm_id` bigint NULL DEFAULT 0,
  `segment_id` bigint NULL DEFAULT 0,
  `alarm_type` varchar(128) NULL,
  `alarm_level` varchar(128) NULL,
  `threshold_id` bigint NULL DEFAULT 0,
  `forecast_result_id` bigint NULL DEFAULT 0,
  `alarm_value` varchar(128) NULL,
  `threshold_value` varchar(128) NULL,
  `alarm_time` datetime NULL,
  `affected_length` decimal(12,3) NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_impact`;
CREATE TABLE `sil_impact` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `alarm_id` bigint NULL DEFAULT 0,
  `segment_ids` varchar(255) NULL,
  `nav_risk` varchar(128) NULL,
  `restricted_ship_types` varchar(128) NULL,
  `affected_area` decimal(12,3) NULL,
  `risk_level` varchar(128) NULL,
  `description` text NULL,
  `geom` decimal(10,7) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_forecast_compare`;
CREATE TABLE `sil_forecast_compare` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `forecast_result_id` bigint NULL DEFAULT 0,
  `observed_survey_id` bigint NULL DEFAULT 0,
  `forecast_value` varchar(128) NULL,
  `actual_value` varchar(128) NULL,
  `error_value` varchar(128) NULL,
  `error_rate` decimal(6,2) NULL,
  `compare_at` datetime NULL,
  `optimize_suggest` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_alarm_disposal`;
CREATE TABLE `sil_alarm_disposal` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `alarm_id` bigint NULL DEFAULT 0,
  `receiver_id` bigint NULL DEFAULT 0,
  `receive_at` datetime NULL,
  `handle_at` datetime NULL,
  `measure` text NULL,
  `review_result` varchar(128) NULL,
  `review_by` varchar(128) NULL,
  `close_status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_archive`;
CREATE TABLE `sil_archive` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `result_type` varchar(128) NULL,
  `task_id` bigint NULL DEFAULT 0,
  `report_id` bigint NULL DEFAULT 0,
  `data_version` varchar(128) NULL,
  `archive_at` datetime NULL,
  `archiver_id` bigint NULL DEFAULT 0,
  `retention` varchar(128) NULL,
  `file_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_maint_timing`;
CREATE TABLE `sil_maint_timing` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `silt_trend` varchar(128) NULL,
  `weather_window` varchar(128) NULL,
  `tide_window` varchar(128) NULL,
  `nav_pressure` varchar(128) NULL,
  `recommend_start` varchar(128) NULL,
  `recommend_end` varchar(128) NULL,
  `reason` text NULL,
  `score` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_dredge_priority`;
CREATE TABLE `sil_dredge_priority` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `risk_level` varchar(128) NULL,
  `obstruction_degree` varchar(128) NULL,
  `nav_density` varchar(128) NULL,
  `urgency` varchar(128) NULL,
  `priority_score` varchar(128) NULL,
  `rank_no` int NULL DEFAULT 0,
  `period` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_dredge_volume`;
CREATE TABLE `sil_dredge_volume` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `priority_id` bigint NULL DEFAULT 0,
  `silt_area` decimal(12,3) NULL,
  `avg_thickness` decimal(12,3) NULL,
  `dredge_volume` decimal(12,3) NULL,
  `work_zone` varchar(128) NULL,
  `calc_method` varchar(128) NULL,
  `list_json` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_maint_scheme`;
CREATE TABLE `sil_maint_scheme` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `forecast_ref` varchar(128) NULL,
  `maint_content` text NULL,
  `work_method` varchar(128) NULL,
  `resource_config` text NULL,
  `schedule` varchar(128) NULL,
  `cost_estimate` decimal(14,2) NULL,
  `data_version` varchar(128) NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_multi_period`;
CREATE TABLE `sil_multi_period` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `segment_id` bigint NULL DEFAULT 0,
  `periods` varchar(128) NULL,
  `distribution_diff` varchar(128) NULL,
  `thickness_diff` decimal(12,3) NULL,
  `change_volume` decimal(12,3) NULL,
  `governance_effect` varchar(128) NULL,
  `chart_file_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_capacity`;
CREATE TABLE `sil_capacity` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `region_code` varchar(128) NULL,
  `segment_id` bigint NULL DEFAULT 0,
  `forecast_ref` varchar(128) NULL,
  `scale_standard_id` bigint NULL DEFAULT 0,
  `guarantee_rate` decimal(6,2) NULL,
  `assess_level` varchar(128) NULL,
  `risk_points` varchar(128) NULL,
  `report_file_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_resource`;
CREATE TABLE `sil_resource` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NULL DEFAULT 0,
  `segment_id` bigint NULL DEFAULT 0,
  `ship_config` text NULL,
  `person_config` text NULL,
  `material_config` text NULL,
  `basis` varchar(128) NULL,
  `cost_estimate` decimal(14,2) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_typhoon`;
CREATE TABLE `sil_typhoon` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `typhoon_name` varchar(128) NULL,
  `typhoon_no` varchar(128) NULL,
  `before_survey_id` bigint NULL DEFAULT 0,
  `after_survey_id` bigint NULL DEFAULT 0,
  `silt_increment` varchar(128) NULL,
  `obstruction_desc` text NULL,
  `resume_condition` varchar(128) NULL,
  `assess_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_cost_benefit`;
CREATE TABLE `sil_cost_benefit` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(128) NULL,
  `project_id` bigint NULL DEFAULT 0,
  `maint_cost` decimal(14,2) NULL,
  `saved_days` varchar(128) NULL,
  `efficiency_gain` decimal(6,2) NULL,
  `reduced_dredge_volume` decimal(12,3) NULL,
  `benefit_amount` decimal(14,2) NULL,
  `report_file_id` bigint NULL DEFAULT 0,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `sil_decision_report`;
CREATE TABLE `sil_decision_report` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `report_type` varchar(128) NULL,
  `period` varchar(128) NULL,
  `segment_ids` varchar(255) NULL,
  `content` text NULL,
  `chart_ids` varchar(255) NULL,
  `map_config` text NULL,
  `file_id` bigint NULL DEFAULT 0,
  `export_at` datetime NULL,
  `report_by` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `int_system`;
CREATE TABLE `int_system` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `system_code` varchar(128) NULL,
  `system_name` varchar(128) NULL,
  `system_type` varchar(128) NULL,
  `direction` varchar(128) NULL,
  `protocol` varchar(128) NULL,
  `endpoint` varchar(500) NULL,
  `owner_org_id` bigint NULL DEFAULT 0,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `int_interface`;
CREATE TABLE `int_interface` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `system_id` bigint NULL DEFAULT 0,
  `interface_code` varchar(128) NULL,
  `interface_name` varchar(128) NULL,
  `data_content` text NULL,
  `direction` varchar(128) NULL,
  `protocol` varchar(128) NULL,
  `frequency` decimal(6,2) NULL,
  `last_sync_at` datetime NULL,
  `status` varchar(128) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `int_sync_log`;
CREATE TABLE `int_sync_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `interface_id` bigint NULL DEFAULT 0,
  `batch_no` varchar(128) NULL,
  `sync_type` varchar(128) NULL,
  `data_count` varchar(128) NULL,
  `success_count` varchar(128) NULL,
  `fail_count` varchar(128) NULL,
  `start_at` datetime NULL,
  `end_at` datetime NULL,
  `result` varchar(128) NULL,
  `error_msg` varchar(128) NULL,
  `payload_sample` text NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `shp_position_terminal`;
CREATE TABLE `shp_position_terminal` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `terminal_no` varchar(50) NOT NULL,
  `terminal_type` varchar(20) NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `unit_name` varchar(100) NULL,
  `vendor` varchar(100) NULL,
  `device_model` varchar(50) NULL,
  `comm_mode` varchar(20) NULL,
  `card_no` varchar(50) NULL,
  `install_date` date NULL,
  `install_pos` varchar(100) NULL,
  `report_interval` int NULL DEFAULT 0,
  `last_heartbeat` datetime NULL,
  `run_status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `shp_realtime_status`;
CREATE TABLE `shp_realtime_status` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `unit_name` varchar(100) NULL,
  `terminal_no` varchar(50) NULL,
  `collect_at` datetime NULL,
  `lon` decimal(10,6) NULL,
  `lat` decimal(10,6) NULL,
  `geom` varchar(60) NULL,
  `speed` decimal(6,2) NULL,
  `course` decimal(6,1) NULL,
  `heading` decimal(6,1) NULL,
  `nav_status` varchar(20) NULL,
  `work_status` varchar(20) NULL,
  `work_area` varchar(30) NULL,
  `current_task_id` bigint NULL DEFAULT 0,
  `current_task` varchar(100) NULL,
  `data_source` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `shp_track`;
CREATE TABLE `shp_track` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `terminal_no` varchar(50) NULL,
  `collect_at` datetime NULL,
  `lon` decimal(10,6) NULL,
  `lat` decimal(10,6) NULL,
  `geom` varchar(60) NULL,
  `speed` decimal(6,2) NULL,
  `course` decimal(6,1) NULL,
  `heading` decimal(6,1) NULL,
  `nav_status` varchar(20) NULL,
  `work_area` varchar(30) NULL,
  `data_source` varchar(20) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `shp_geofence`;
CREATE TABLE `shp_geofence` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `fence_no` varchar(50) NOT NULL,
  `name` varchar(100) NOT NULL,
  `fence_type` varchar(20) NULL,
  `shape` varchar(20) NULL,
  `rule_mode` varchar(20) NULL,
  `work_area` varchar(30) NULL,
  `points` text NULL,
  `center_lng` decimal(10,6) NULL,
  `center_lat` decimal(10,6) NULL,
  `corridor_m` int NULL DEFAULT 0,
  `area_sqkm` decimal(10,3) NULL,
  `alert_level` varchar(20) NULL,
  `valid_from` date NULL,
  `valid_to` date NULL,
  `status` varchar(20) NULL,
  `unit_name` varchar(100) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `shp_geofence_alarm`;
CREATE TABLE `shp_geofence_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `alarm_no` varchar(50) NOT NULL,
  `fence_id` bigint NULL DEFAULT 0,
  `fence_name` varchar(100) NULL,
  `fence_type` varchar(20) NULL,
  `alarm_type` varchar(20) NULL,
  `alarm_level` varchar(20) NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `alarm_time` datetime NULL,
  `lon` decimal(10,6) NULL,
  `lat` decimal(10,6) NULL,
  `distance_m` decimal(8,1) NULL,
  `speed` decimal(6,2) NULL,
  `work_area` varchar(30) NULL,
  `status` varchar(20) NULL,
  `handler` varchar(50) NULL,
  `handle_time` datetime NULL,
  `handle_remark` varchar(255) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_device`;
CREATE TABLE `mro_device` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `device_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `unit_name` varchar(100) NULL,
  `device_system` varchar(20) NOT NULL,
  `device_name` varchar(100) NOT NULL,
  `model_spec` varchar(100) NULL,
  `manufacturer` varchar(100) NULL,
  `factory_date` date NULL,
  `use_date` date NOT NULL,
  `rated_param` varchar(255) NULL,
  `design_life` decimal(8,1) NULL,
  `life_unit` varchar(20) NULL,
  `total_runtime` decimal(10,1) NULL,
  `maintain_cycle` decimal(8,1) NULL,
  `cycle_unit` varchar(20) NULL,
  `status` varchar(20) NOT NULL,
  `doc_no` varchar(255) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_hazard_kb`;
CREATE TABLE `mro_hazard_kb` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `hazard_code` varchar(50) NOT NULL,
  `hazard_category` varchar(20) NOT NULL,
  `hazard_name` varchar(100) NOT NULL,
  `hazard_desc` text NOT NULL,
  `risk_level` varchar(20) NOT NULL,
  `judge_criteria` text NULL,
  `prevention` text NULL,
  `rectify_requirement` text NULL,
  `typical_case` text NULL,
  `applicable_ship_type` varchar(200) NULL,
  `version` varchar(20) NULL,
  `use_count` int NULL DEFAULT 0,
  `status` varchar(20) NOT NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_check_tpl`;
CREATE TABLE `mro_check_tpl` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `tpl_no` varchar(50) NOT NULL,
  `tpl_name` varchar(100) NOT NULL,
  `check_type` varchar(20) NOT NULL,
  `vessel_type` varchar(20) NOT NULL,
  `item_count` int NULL DEFAULT 0,
  `standard_ref` varchar(200) NULL,
  `version` varchar(20) NULL,
  `effective_date` date NULL,
  `status` varchar(20) NOT NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_safety_check`;
CREATE TABLE `mro_safety_check` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `check_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `vessel_type` varchar(20) NULL,
  `unit_name` varchar(100) NULL,
  `check_type` varchar(20) NOT NULL,
  `check_date` date NOT NULL,
  `check_org` varchar(100) NOT NULL,
  `checkers` varchar(100) NOT NULL,
  `standard_ref` varchar(200) NULL,
  `total_items` int NULL DEFAULT 0,
  `pass_items` int NULL DEFAULT 0,
  `issue_count` int NULL DEFAULT 0,
  `high_risk_count` int NULL DEFAULT 0,
  `conclusion` varchar(20) NOT NULL,
  `status` varchar(20) NOT NULL,
  `overdue_days` int NULL DEFAULT 0,
  `duplicate_flag` varchar(10) NULL,
  `close_date` date NULL,
  `attachment` varchar(255) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_safety_check_item`;
CREATE TABLE `mro_safety_check_item` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `check_id` bigint NULL DEFAULT 0,
  `check_no` varchar(50) NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `item_name` varchar(150) NOT NULL,
  `hazard_id` bigint NULL DEFAULT 0,
  `hazard_name` varchar(150) NULL,
  `check_result` varchar(20) NOT NULL,
  `issue_desc` text NULL,
  `risk_level` varchar(20) NULL,
  `rectify_deadline` date NULL,
  `rectify_owner` varchar(50) NULL,
  `overdue_flag` varchar(10) NULL,
  `rectify_result` text NULL,
  `rectify_date` date NULL,
  `recheck_result` varchar(20) NULL,
  `rechecker` varchar(50) NULL,
  `recheck_at` datetime NULL,
  `item_status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_maint_item`;
CREATE TABLE `mro_maint_item` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `item_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `device_id` bigint NULL DEFAULT 0,
  `device_name` varchar(100) NULL,
  `item_name` varchar(150) NOT NULL,
  `maint_type` varchar(20) NOT NULL,
  `cycle_type` varchar(20) NOT NULL,
  `cycle_value` decimal(8,1) NOT NULL,
  `vendor_cycle` decimal(8,1) NULL,
  `last_date` date NULL,
  `last_runtime` decimal(10,1) NULL,
  `duty_team` varchar(100) NULL,
  `std_hours` decimal(6,1) NULL,
  `est_cost` decimal(12,2) NULL,
  `spare_name` varchar(150) NULL,
  `advise_cycle` decimal(8,1) NULL,
  `advise_reason` varchar(255) NULL,
  `status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_maint_plan`;
CREATE TABLE `mro_maint_plan` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `plan_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `unit_name` varchar(100) NULL,
  `device_id` bigint NULL DEFAULT 0,
  `device_name` varchar(100) NULL,
  `device_system` varchar(20) NULL,
  `maint_type` varchar(20) NOT NULL,
  `item_name` varchar(150) NOT NULL,
  `planned_date` date NOT NULL,
  `cycle_days` int NULL DEFAULT 0,
  `basis` varchar(20) NOT NULL,
  `source` varchar(20) NOT NULL,
  `status` varchar(20) NOT NULL,
  `remind_date` date NULL,
  `exec_user` varchar(50) NULL,
  `actual_date` date NULL,
  `work_content` text NULL,
  `cost` decimal(12,2) NULL,
  `req_no` varchar(50) NULL,
  `approve_status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_energy`;
CREATE TABLE `mro_energy` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `record_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `unit_name` varchar(100) NULL,
  `stat_date` date NOT NULL,
  `voyage_no` varchar(50) NULL,
  `work_type` varchar(20) NOT NULL,
  `fuel_type` varchar(20) NULL,
  `fuel_qty` decimal(12,2) NOT NULL,
  `power_qty` decimal(12,2) NULL,
  `fuel_price` decimal(8,2) NULL,
  `power_price` decimal(8,2) NULL,
  `voyage_distance` decimal(10,2) NULL,
  `work_hours` decimal(8,2) NULL,
  `work_volume` decimal(12,2) NULL,
  `energy_total` decimal(12,2) NULL,
  `navigate_unit` decimal(10,3) NULL,
  `volume_unit` decimal(10,4) NULL,
  `data_source` varchar(20) NOT NULL,
  `status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_energy_benchmark`;
CREATE TABLE `mro_energy_benchmark` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `benchmark_no` varchar(50) NOT NULL,
  `ship_type` varchar(20) NOT NULL,
  `work_type` varchar(20) NULL,
  `period` varchar(20) NOT NULL,
  `stat_year` int NULL DEFAULT 0,
  `benchmark_value` decimal(10,3) NOT NULL,
  `unit` varchar(20) NULL,
  `source` varchar(20) NOT NULL,
  `effective_date` date NOT NULL,
  `status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_dredge_efficiency`;
CREATE TABLE `mro_dredge_efficiency` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `stat_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `unit_name` varchar(100) NULL,
  `task_name` varchar(150) NULL,
  `stat_date` date NOT NULL,
  `shift` varchar(20) NOT NULL,
  `work_hours` decimal(8,2) NOT NULL,
  `running_hours` decimal(8,2) NOT NULL,
  `standby_hours` decimal(8,2) NOT NULL,
  `volume` decimal(12,2) NOT NULL,
  `fuel_qty` decimal(12,2) NOT NULL,
  `power_qty` decimal(12,2) NOT NULL,
  `fuel_price` decimal(8,2) NULL,
  `power_price` decimal(8,2) NULL,
  `time_util` decimal(6,2) NULL,
  `stop_rate` decimal(6,2) NULL,
  `hour_productivity` decimal(10,2) NULL,
  `productivity` decimal(10,2) NULL,
  `ship_productivity` decimal(10,2) NULL,
  `unit_energy` decimal(10,4) NULL,
  `cost` decimal(14,2) NULL,
  `efficiency_level` varchar(20) NULL,
  `status` varchar(20) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_tech_status_eval`;
CREATE TABLE `mro_tech_status_eval` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `eval_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `unit_name` varchar(100) NULL,
  `eval_date` date NOT NULL,
  `model_version` varchar(20) NOT NULL,
  `main_score` decimal(6,2) NULL,
  `aux_score` decimal(6,2) NULL,
  `nav_score` decimal(6,2) NULL,
  `aid_score` decimal(6,2) NULL,
  `hull_score` decimal(6,2) NULL,
  `health_index` decimal(6,2) NULL,
  `aging_degree` decimal(6,2) NULL,
  `risk_level` varchar(20) NOT NULL,
  `eval_conclusion` text NOT NULL,
  `maint_advice` text NULL,
  `status` varchar(20) NOT NULL,
  `eval_user` varchar(50) NULL,
  `confirm_user` varchar(50) NULL,
  `report_file` varchar(255) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_spare_part_forecast`;
CREATE TABLE `mro_spare_part_forecast` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `forecast_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `part_name` varchar(100) NOT NULL,
  `part_spec` varchar(100) NULL,
  `device_system` varchar(20) NULL,
  `part_type` varchar(20) NOT NULL,
  `forecast_period` varchar(20) NOT NULL,
  `history_qty` decimal(10,2) NULL,
  `forecast_qty` decimal(10,2) NULL,
  `qty_unit` varchar(20) NULL,
  `replace_node` date NULL,
  `confidence` varchar(10) NOT NULL,
  `stock_qty` decimal(10,2) NULL,
  `suggest_qty` decimal(10,2) NULL,
  `model_version` varchar(20) NULL,
  `gen_time` datetime NULL,
  `confirm_status` varchar(20) NULL,
  `ignore_reason` varchar(255) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_repair_forecast`;
CREATE TABLE `mro_repair_forecast` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `advice_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `unit_name` varchar(100) NULL,
  `device_system` varchar(20) NOT NULL,
  `forecast_type` varchar(20) NOT NULL,
  `necessity` varchar(20) NOT NULL,
  `best_timing` varchar(50) NULL,
  `content` text NOT NULL,
  `budget_value` decimal(12,2) NULL,
  `budget_note` varchar(255) NULL,
  `plan_desc` text NULL,
  `basis_desc` text NOT NULL,
  `model_version` varchar(20) NULL,
  `gen_time` datetime NULL,
  `audit_status` varchar(20) NULL,
  `audit_user` varchar(50) NULL,
  `audit_time` datetime NULL,
  `reject_reason` varchar(255) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_lifecycle`;
CREATE TABLE `mro_lifecycle` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `event_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `unit_name` varchar(100) NULL,
  `stage` varchar(20) NOT NULL,
  `event_date` date NOT NULL,
  `event_type` varchar(100) NOT NULL,
  `event_desc` text NOT NULL,
  `cost` decimal(12,2) NULL,
  `doc_no` varchar(255) NULL,
  `operator` varchar(50) NOT NULL,
  `related_biz` varchar(100) NULL,
  `data_source` varchar(20) NULL,
  `source_flag` varchar(10) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mro_fault`;
CREATE TABLE `mro_fault` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `fault_no` varchar(50) NOT NULL,
  `ship_id` bigint NULL DEFAULT 0,
  `ship_name` varchar(100) NULL,
  `vessel_no` varchar(50) NULL,
  `unit_name` varchar(100) NULL,
  `device_id` bigint NULL DEFAULT 0,
  `device_name` varchar(100) NULL,
  `discover_time` datetime NOT NULL,
  `fault_desc` text NOT NULL,
  `fault_level` varchar(20) NOT NULL,
  `stop_flag` varchar(10) NOT NULL,
  `stop_hours` decimal(8,2) NULL,
  `handle_way` varchar(255) NULL,
  `fix_time` datetime NULL,
  `fault_cost` decimal(12,2) NULL,
  `related_plan_no` varchar(50) NULL,
  `status` varchar(20) NOT NULL,
  `register_user` varchar(50) NOT NULL,
  `repeat_flag` varchar(10) NULL,
  `attachment` varchar(255) NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_category`;
CREATE TABLE `mat_category` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `category_code` varchar(10) NOT NULL,
  `category_name` varchar(50) NOT NULL,
  `parent_code` varchar(10) NULL,
  `level` int NOT NULL,
  `status` varchar(10) NOT NULL,
  `sort_no` int NULL DEFAULT 0,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_material`;
CREATE TABLE `mat_material` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NOT NULL,
  `spec_model` varchar(100) NOT NULL,
  `unit` varchar(10) NOT NULL,
  `cat1` varchar(20) NOT NULL,
  `cat2` varchar(30) NOT NULL,
  `manage_granularity` varchar(12) NOT NULL,
  `expiry_manage` varchar(4) NOT NULL,
  `abc_class` varchar(2) NULL,
  `safety_stock` decimal(12,2) NOT NULL,
  `ref_price` decimal(12,2) NULL,
  `warehouse` varchar(30) NOT NULL,
  `location` varchar(30) NOT NULL,
  `default_supplier` varchar(100) NULL,
  `manufacturer` varchar(100) NULL,
  `qty_on_hand` decimal(12,2) NULL,
  `qty_locked` decimal(12,2) NULL,
  `qty_available` decimal(12,2) NULL,
  `book_price` decimal(12,2) NULL,
  `book_amount` decimal(14,2) NULL,
  `last_in_date` date NULL,
  `last_out_date` date NULL,
  `alert_flag` varchar(10) NULL,
  `status` varchar(10) NOT NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_batch`;
CREATE TABLE `mat_batch` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `batch_no` varchar(40) NOT NULL,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NULL,
  `spec_model` varchar(100) NULL,
  `manufacturer` varchar(100) NULL,
  `produce_date` date NULL,
  `expiry_date` date NULL,
  `qty_in` decimal(12,2) NULL,
  `qty_left` decimal(12,2) NULL,
  `warehouse` varchar(30) NULL,
  `location` varchar(30) NULL,
  `inbound_no` varchar(30) NULL,
  `status` varchar(10) NOT NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_instance`;
CREATE TABLE `mat_instance` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `instance_code` varchar(30) NOT NULL,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NULL,
  `spec_model` varchar(100) NULL,
  `batch_no` varchar(40) NULL,
  `warehouse` varchar(30) NULL,
  `location` varchar(30) NULL,
  `status` varchar(12) NOT NULL,
  `holder` varchar(30) NULL,
  `holder_org` varchar(50) NULL,
  `grant_date` date NULL,
  `return_date` date NULL,
  `writeoff_no` varchar(30) NULL,
  `label_printed` varchar(4) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_stock`;
CREATE TABLE `mat_stock` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NULL,
  `warehouse` varchar(30) NOT NULL,
  `location` varchar(30) NULL,
  `batch_no` varchar(40) NULL,
  `qty_on_hand` decimal(12,2) NULL,
  `qty_locked` decimal(12,2) NULL,
  `qty_available` decimal(12,2) NULL,
  `book_price` decimal(12,2) NULL,
  `book_amount` decimal(14,2) NULL,
  `stock_age_days` int NULL DEFAULT 0,
  `last_in_at` datetime NULL,
  `last_out_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_stock_flow`;
CREATE TABLE `mat_stock_flow` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `flow_no` varchar(30) NOT NULL,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NULL,
  `batch_no` varchar(40) NULL,
  `instance_code` varchar(30) NULL,
  `change_type` varchar(10) NOT NULL,
  `change_qty` decimal(12,2) NULL,
  `qty_before` decimal(12,2) NULL,
  `qty_after` decimal(12,2) NULL,
  `bill_no` varchar(30) NULL,
  `warehouse` varchar(30) NULL,
  `operator` varchar(30) NULL,
  `op_at` datetime NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_inbound`;
CREATE TABLE `mat_inbound` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `inbound_no` varchar(30) NOT NULL,
  `inbound_type` varchar(12) NOT NULL,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NULL,
  `spec_model` varchar(100) NULL,
  `batch_no` varchar(40) NULL,
  `qty` decimal(12,2) NOT NULL,
  `unit` varchar(10) NULL,
  `unit_price` decimal(12,2) NOT NULL,
  `amount` decimal(14,2) NULL,
  `manufacturer` varchar(100) NULL,
  `produce_date` date NULL,
  `expiry_date` date NULL,
  `warehouse` varchar(30) NOT NULL,
  `location` varchar(30) NULL,
  `purchase_no` varchar(30) NULL,
  `supplier` varchar(100) NULL,
  `inbound_at` datetime NULL,
  `operator` varchar(30) NULL,
  `status` varchar(10) NOT NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_purchase_apply`;
CREATE TABLE `mat_purchase_apply` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `apply_no` varchar(30) NOT NULL,
  `apply_org` varchar(50) NOT NULL,
  `applicant` varchar(30) NOT NULL,
  `reason_type` varchar(12) NOT NULL,
  `reason` text NOT NULL,
  `plan_task_no` varchar(30) NULL,
  `expect_date` date NOT NULL,
  `item_count` int NULL DEFAULT 0,
  `total_amount` decimal(14,2) NULL,
  `approved_amount` decimal(14,2) NULL,
  `supplier_suggest` varchar(255) NULL,
  `arrive_rate` decimal(6,2) NULL,
  `status` varchar(14) NOT NULL,
  `apply_date` date NULL,
  `finish_date` date NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_purchase_apply_item`;
CREATE TABLE `mat_purchase_apply_item` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `apply_no` varchar(30) NOT NULL,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NULL,
  `spec_model` varchar(100) NULL,
  `unit` varchar(10) NULL,
  `apply_qty` decimal(12,2) NOT NULL,
  `ref_price` decimal(12,2) NULL,
  `amount` decimal(14,2) NULL,
  `arrive_qty` decimal(12,2) NULL,
  `purpose` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_requisition`;
CREATE TABLE `mat_requisition` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `req_no` varchar(30) NOT NULL,
  `req_org` varchar(50) NOT NULL,
  `requisitioner` varchar(30) NOT NULL,
  `real_user` varchar(30) NULL,
  `use_type` varchar(12) NOT NULL,
  `use_desc` text NOT NULL,
  `plan_task_no` varchar(30) NULL,
  `item_count` int NULL DEFAULT 0,
  `total_qty` decimal(12,2) NULL,
  `approved_qty` decimal(12,2) NULL,
  `issued_qty` decimal(12,2) NULL,
  `expect_date` date NOT NULL,
  `emergency_flag` varchar(4) NULL,
  `status` varchar(14) NOT NULL,
  `apply_date` date NULL,
  `finish_date` date NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_requisition_item`;
CREATE TABLE `mat_requisition_item` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `req_no` varchar(30) NOT NULL,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NULL,
  `spec_model` varchar(100) NULL,
  `unit` varchar(10) NULL,
  `apply_qty` decimal(12,2) NOT NULL,
  `approved_qty` decimal(12,2) NULL,
  `issued_qty` decimal(12,2) NULL,
  `use_location` varchar(50) NULL,
  `expect_use_date` date NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_requisition_audit`;
CREATE TABLE `mat_requisition_audit` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `req_no` varchar(30) NOT NULL,
  `node_name` varchar(20) NOT NULL,
  `auditor` varchar(30) NULL,
  `post_name` varchar(30) NULL,
  `audit_result` varchar(10) NULL,
  `audit_opinion` text NULL,
  `before_qty` decimal(12,2) NULL,
  `after_qty` decimal(12,2) NULL,
  `cost_hours` decimal(8,1) NULL,
  `audit_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_outbound`;
CREATE TABLE `mat_outbound` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `outbound_no` varchar(30) NOT NULL,
  `req_no` varchar(30) NULL,
  `outbound_type` varchar(12) NOT NULL,
  `warehouse` varchar(30) NOT NULL,
  `requisitioner` varchar(30) NULL,
  `req_org` varchar(50) NULL,
  `item_count` int NULL DEFAULT 0,
  `total_qty` decimal(12,2) NULL,
  `total_amount` decimal(14,2) NULL,
  `emergency_flag` varchar(4) NULL,
  `sign_status` varchar(10) NULL,
  `signer` varchar(30) NULL,
  `sign_at` datetime NULL,
  `issued_at` datetime NULL,
  `operator` varchar(30) NULL,
  `status` varchar(10) NOT NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_consume_writeoff`;
CREATE TABLE `mat_consume_writeoff` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `writeoff_no` varchar(30) NOT NULL,
  `writeoff_type` varchar(12) NOT NULL,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NULL,
  `batch_no` varchar(40) NULL,
  `instance_code` varchar(30) NULL,
  `qty` decimal(12,2) NULL,
  `amount` decimal(14,2) NULL,
  `reason` text NULL,
  `evidence` varchar(255) NULL,
  `req_no` varchar(30) NULL,
  `outbound_no` varchar(30) NULL,
  `apply_by` varchar(30) NULL,
  `audit_by` varchar(30) NULL,
  `confirm_by` varchar(30) NULL,
  `confirm_at` datetime NULL,
  `red_flag` varchar(4) NULL,
  `status` varchar(10) NOT NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_inventory_check`;
CREATE TABLE `mat_inventory_check` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `check_no` varchar(30) NOT NULL,
  `warehouse` varchar(30) NOT NULL,
  `check_date` date NOT NULL,
  `check_type` varchar(12) NULL,
  `checker` varchar(50) NULL,
  `item_count` int NULL DEFAULT 0,
  `book_total` decimal(12,2) NULL,
  `actual_total` decimal(12,2) NULL,
  `diff_total` decimal(12,2) NULL,
  `status` varchar(10) NOT NULL,
  `confirm_at` datetime NULL,
  `remark` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_inventory_check_item`;
CREATE TABLE `mat_inventory_check_item` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `check_no` varchar(30) NOT NULL,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NULL,
  `batch_no` varchar(40) NULL,
  `book_qty` decimal(12,2) NULL,
  `actual_qty` decimal(12,2) NULL,
  `diff_qty` decimal(12,2) NULL,
  `diff_type` varchar(14) NULL,
  `diff_reason` varchar(255) NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_demand_forecast`;
CREATE TABLE `mat_demand_forecast` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `forecast_no` varchar(30) NOT NULL,
  `forecast_period` varchar(20) NOT NULL,
  `material_code` varchar(20) NOT NULL,
  `material_name` varchar(100) NULL,
  `cat1` varchar(20) NULL,
  `history_avg` decimal(12,2) NULL,
  `season_factor` decimal(6,3) NULL,
  `plan_qty` decimal(12,2) NULL,
  `forecast_qty` decimal(12,2) NULL,
  `lower_qty` decimal(12,2) NULL,
  `upper_qty` decimal(12,2) NULL,
  `safety_stock` decimal(12,2) NULL,
  `available_qty` decimal(12,2) NULL,
  `onway_qty` decimal(12,2) NULL,
  `suggest_qty` decimal(12,2) NULL,
  `manual_qty` decimal(12,2) NULL,
  `adjust_reason` varchar(255) NULL,
  `model_version` varchar(20) NULL,
  `data_status` varchar(12) NULL,
  `status` varchar(10) NOT NULL,
  `generated_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_abnormal_usage`;
CREATE TABLE `mat_abnormal_usage` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `clue_no` varchar(30) NOT NULL,
  `req_no` varchar(30) NULL,
  `outbound_no` varchar(30) NULL,
  `material_code` varchar(20) NULL,
  `material_name` varchar(100) NULL,
  `user_name` varchar(30) NULL,
  `org_name` varchar(50) NULL,
  `rule_type` varchar(14) NOT NULL,
  `risk_level` varchar(4) NULL,
  `base_value` decimal(12,2) NULL,
  `actual_value` decimal(12,2) NULL,
  `deviation` decimal(8,2) NULL,
  `evidence` text NULL,
  `status` varchar(10) NOT NULL,
  `identify_at` datetime NULL,
  `handler` varchar(30) NULL,
  `verify_result` varchar(12) NULL,
  `handle_way` varchar(14) NULL,
  `handle_result` varchar(255) NULL,
  `close_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_cost_stat`;
CREATE TABLE `mat_cost_stat` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `period` varchar(20) NOT NULL,
  `material_code` varchar(20) NULL,
  `material_name` varchar(100) NULL,
  `cat1` varchar(20) NULL,
  `org_name` varchar(50) NULL,
  `purchase_cost` decimal(16,2) NULL,
  `consume_cost` decimal(16,2) NULL,
  `holding_cost` decimal(16,2) NULL,
  `scrap_cost` decimal(16,2) NULL,
  `life_cycle_cost` decimal(16,2) NULL,
  `unit_use_cost` decimal(12,2) NULL,
  `snapshot_at` datetime NULL,
  `status` varchar(10) NOT NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;

DROP TABLE IF EXISTS `mat_alert`;
CREATE TABLE `mat_alert` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `alert_no` varchar(30) NOT NULL,
  `alert_type` varchar(12) NOT NULL,
  `material_code` varchar(20) NULL,
  `material_name` varchar(100) NULL,
  `warehouse` varchar(30) NULL,
  `level` varchar(4) NULL,
  `content` varchar(255) NULL,
  `target_role` varchar(30) NULL,
  `status` varchar(10) NOT NULL,
  `fired_at` datetime NULL,
  `handled_at` datetime NULL,
  `create_time` datetime NULL,
  `update_time` datetime NULL,
  `del_flag` tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ;
