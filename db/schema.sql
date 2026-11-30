-- 琼州海峡航道养护 数据库脚本 (MySQL 8)
-- 由 tools/gen.py 从 tools/model*.py 生成，请勿手工修改
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(100) NULL COMMENT '密码',
  `nick_name` varchar(50) NULL COMMENT '姓名',
  `real_name` varchar(50) NULL COMMENT '真实姓名',
  `dept_id` bigint NULL DEFAULT 0 COMMENT '所属单位',
  `dept_name` varchar(100) NULL COMMENT '单位名称',
  `phone` varchar(20) NULL COMMENT '手机号',
  `email` varchar(100) NULL COMMENT '邮箱',
  `avatar` varchar(255) NULL COMMENT '头像',
  `status` varchar(20) NULL COMMENT '状态',
  `last_login_time` datetime NULL COMMENT '最后登录时间',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户';

DROP TABLE IF EXISTS `sys_role`;
CREATE TABLE `sys_role` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `role_name` varchar(50) NULL COMMENT '角色名称',
  `role_key` varchar(50) NULL COMMENT '权限字符',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `status` varchar(20) NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色';

DROP TABLE IF EXISTS `sys_dept`;
CREATE TABLE `sys_dept` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `parent_id` bigint NULL DEFAULT 0 COMMENT '上级',
  `dept_name` varchar(100) NULL COMMENT '单位名称',
  `ancestors` varchar(255) NULL COMMENT '祖级列表',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `leader` varchar(50) NULL COMMENT '负责人',
  `phone` varchar(20) NULL COMMENT '联系电话',
  `level_type` varchar(20) NULL COMMENT '层级',
  `status` varchar(20) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='单位/行政区划';

DROP TABLE IF EXISTS `sys_dict_type`;
CREATE TABLE `sys_dict_type` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `dict_name` varchar(100) NULL COMMENT '字典名称',
  `dict_type` varchar(100) NULL COMMENT '字典类型',
  `status` varchar(20) NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='字典类型';

DROP TABLE IF EXISTS `sys_dict_data`;
CREATE TABLE `sys_dict_data` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `dict_type` varchar(100) NULL COMMENT '字典类型',
  `dict_label` varchar(100) NULL COMMENT '字典标签',
  `dict_value` varchar(100) NULL COMMENT '字典值',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `tag_type` varchar(20) NULL COMMENT '标签样式',
  `status` varchar(20) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='字典数据';

DROP TABLE IF EXISTS `sys_file`;
CREATE TABLE `sys_file` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `file_name` varchar(255) NULL COMMENT '存储名称',
  `original_name` varchar(255) NULL COMMENT '原始名称',
  `file_path` varchar(500) NULL COMMENT '存储路径',
  `file_size` bigint NULL DEFAULT 0 COMMENT '大小(字节)',
  `file_type` varchar(50) NULL COMMENT '类型',
  `biz_type` varchar(50) NULL COMMENT '业务类型',
  `biz_id` bigint NULL DEFAULT 0 COMMENT '业务ID',
  `upload_by` varchar(50) NULL COMMENT '上传人',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='附件';

DROP TABLE IF EXISTS `biz_channel`;
CREATE TABLE `biz_channel` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `city_unit` varchar(100) NULL COMMENT '市级单位',
  `county_unit` varchar(100) NULL COMMENT '县级单位',
  `name` varchar(100) NOT NULL COMMENT '航道名称',
  `code` varchar(50) NULL COMMENT '航道编码',
  `channel_type` varchar(50) NULL COMMENT '航道类型',
  `level_now` varchar(20) NULL COMMENT '航道现状等级',
  `level_plan` varchar(20) NULL COMMENT '航道规划等级',
  `total_mileage` decimal(10,2) NULL COMMENT '航道总里程(km)',
  `surface_width` decimal(10,2) NULL COMMENT '航道面宽(m)',
  `bottom_width` decimal(10,2) NULL COMMENT '航道底宽(m)',
  `min_nav_water_level` decimal(10,2) NULL COMMENT '最低通航水位(m)',
  `max_nav_water_level` decimal(10,2) NULL COMMENT '最高通航水位(m)',
  `start_point` varchar(100) NULL COMMENT '航道起点',
  `end_point` varchar(100) NULL COMMENT '航道终点',
  `cross_province` varchar(10) NULL COMMENT '是否跨省',
  `through_cities` varchar(255) NULL COMMENT '途经城市',
  `lng` decimal(11,6) NULL COMMENT '经度',
  `lat` decimal(11,6) NULL COMMENT '纬度',
  `status` varchar(20) NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航道信息';

DROP TABLE IF EXISTS `biz_beacon`;
CREATE TABLE `biz_beacon` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `beacon_no` varchar(50) NULL COMMENT '航标编号',
  `name` varchar(100) NOT NULL COMMENT '航标名称',
  `marker_class` varchar(20) NULL COMMENT '标志大类',
  `channel_name` varchar(100) NULL COMMENT '航道名称',
  `section_name` varchar(100) NULL COMMENT '所属航段名称',
  `channel_type` varchar(20) NULL COMMENT '航道类型',
  `bank` varchar(10) NULL COMMENT '岸别',
  `category` varchar(50) NULL COMMENT '航标分类',
  `beacon_type` varchar(50) NULL COMMENT '航标类型',
  `mileage` varchar(50) NULL COMMENT '里程桩号',
  `maintain_unit` varchar(100) NULL COMMENT '维护单位',
  `district` varchar(50) NULL COMMENT '所在行政区划',
  `ownership` varchar(20) NULL COMMENT '航标权属',
  `establish_date` date NULL COMMENT '设标时间',
  `rebuild_date` date NULL COMMENT '最近改造时间',
  `has_telemetry` varchar(2) NULL COMMENT '是否配置遥测装置',
  `telemetry_no` varchar(50) NULL COMMENT '航标遥测号码',
  `structure` varchar(50) NULL COMMENT '标志结构',
  `is_special` varchar(2) NULL COMMENT '是否专用标',
  `is_night` varchar(2) NULL COMMENT '是否昼夜标',
  `light_quality` varchar(50) NULL COMMENT '灯质',
  `light_color` varchar(20) NULL COMMENT '灯质颜色',
  `light_range` decimal(5,1) NULL COMMENT '射程(海里)',
  `light_period` varchar(50) NULL COMMENT '闪光周期(s)',
  `vendor` varchar(100) NULL COMMENT '终端厂商',
  `lng` decimal(11,6) NULL COMMENT '经度',
  `lat` decimal(11,6) NULL COMMENT '纬度',
  `image_url` varchar(255) NULL COMMENT '航标图片',
  `status` varchar(20) NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标基础信息';

DROP TABLE IF EXISTS `biz_signal`;
CREATE TABLE `biz_signal` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(100) NOT NULL COMMENT '信号标志名称',
  `channel_name` varchar(100) NULL COMMENT '航道名称',
  `section_name` varchar(100) NULL COMMENT '所属航段名称',
  `bank` varchar(10) NULL COMMENT '岸别',
  `signal_type` varchar(50) NULL COMMENT '信号标志类型',
  `mileage` varchar(50) NULL COMMENT '里程桩号',
  `lng` decimal(11,6) NULL COMMENT '经度',
  `lat` decimal(11,6) NULL COMMENT '纬度',
  `status` varchar(20) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='信号标志';

DROP TABLE IF EXISTS `biz_vessel`;
CREATE TABLE `biz_vessel` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理权属单位',
  `name` varchar(100) NOT NULL COMMENT '船名',
  `vessel_no` varchar(50) NOT NULL COMMENT '船舶唯一编码',
  `vessel_type` varchar(50) NULL COMMENT '船舶种类',
  `work_status` varchar(20) NULL COMMENT '作业状态',
  `sailing_area` varchar(30) NULL COMMENT '航行区域',
  `length` decimal(8,2) NULL COMMENT '总长(m)',
  `width` decimal(8,2) NULL COMMENT '船宽(m)',
  `depth` decimal(8,2) NULL COMMENT '型深(m)',
  `draft` decimal(8,2) NULL COMMENT '平均吃水(m)',
  `displacement` decimal(10,2) NULL COMMENT '排水量(t)',
  `gross_tonnage` decimal(10,2) NULL COMMENT '总吨位(t)',
  `speed` decimal(6,2) NULL COMMENT '航速(kn)',
  `crew` int NULL DEFAULT 0 COMMENT '定员(人)',
  `hull_material` varchar(50) NULL COMMENT '船质',
  `build_unit` varchar(100) NULL COMMENT '建造单位(出厂厂家)',
  `factory_date` date NULL COMMENT '建造年月',
  `work_capacity` varchar(100) NULL COMMENT '作业能力',
  `maintain_unit` varchar(100) NULL COMMENT '维护责任主体',
  `berth_base` varchar(100) NULL COMMENT '停靠基地',
  `maintenance_cycle` varchar(10) NULL COMMENT '维保周期',
  `energy_level` varchar(10) NULL COMMENT '能耗等级',
  `cert_no` varchar(50) NULL COMMENT '证书编号',
  `cert_expire` date NULL COMMENT '证书有效期',
  `cert_status` varchar(20) NULL COMMENT '证书状态',
  `engine_model` varchar(50) NULL COMMENT '主机型号',
  `engine_count` int NULL DEFAULT 0 COMMENT '主机台数',
  `engine_power` decimal(8,2) NULL COMMENT '主机功率(kW)',
  `engine_speed` int NULL DEFAULT 0 COMMENT '主机转速(r/min)',
  `engine_maker` varchar(100) NULL COMMENT '主机制造单位',
  `shaft_generator_power` decimal(8,2) NULL COMMENT '轴带发电机功率(kW)',
  `shaft_generator_count` int NULL DEFAULT 0 COMMENT '轴带发电机台数',
  `use_unit` varchar(100) NULL COMMENT '使用单位',
  `image_url` varchar(200) NULL COMMENT '图片',
  `status` varchar(20) NULL COMMENT '状态',
  `lng` decimal(11,6) NULL COMMENT '经度',
  `lat` decimal(11,6) NULL COMMENT '纬度',
  `remark` text NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='船舶信息';

DROP TABLE IF EXISTS `biz_anchorage`;
CREATE TABLE `biz_anchorage` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(100) NOT NULL COMMENT '锚地名称',
  `district` varchar(50) NULL COMMENT '所在行政区划',
  `channel_name` varchar(100) NULL COMMENT '所属航道名称',
  `section_name` varchar(100) NULL COMMENT '所属航段名称',
  `channel_type` varchar(50) NULL COMMENT '航道类型',
  `bank` varchar(10) NULL COMMENT '岸别',
  `anchorage_type` varchar(50) NULL COMMENT '锚地类型',
  `structure` varchar(50) NULL COMMENT '结构型式',
  `berth_count` int NULL DEFAULT 0 COMMENT '泊位个数',
  `shoreline_length` decimal(10,2) NULL COMMENT '岸线长度(m)',
  `area` decimal(10,2) NULL COMMENT '锚地面积(万㎡)',
  `water_depth` decimal(8,2) NULL COMMENT '水深(m)',
  `lng` decimal(11,6) NULL COMMENT '经度',
  `lat` decimal(11,6) NULL COMMENT '纬度',
  `image_url` varchar(255) NULL COMMENT '图片',
  `status` varchar(20) NULL COMMENT '状态',
  `remark` varchar(500) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='锚地信息';

DROP TABLE IF EXISTS `biz_regulation`;
CREATE TABLE `biz_regulation` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `build_type` varchar(50) NULL COMMENT '整治建筑物类型',
  `name` varchar(100) NOT NULL COMMENT '整治建筑物名称',
  `district` varchar(50) NULL COMMENT '所在行政区划',
  `channel_name` varchar(100) NULL COMMENT '所属航道名称',
  `section_name` varchar(100) NULL COMMENT '所属航段名称',
  `channel_type` varchar(50) NULL COMMENT '航道类型',
  `tech_level` varchar(20) NULL COMMENT '航段现状技术等级',
  `tech_category` varchar(50) NULL COMMENT '技术状况分类',
  `bank` varchar(10) NULL COMMENT '标志岸别',
  `shoreline_length` decimal(10,2) NULL COMMENT '岸线长度(m)',
  `build_date` date NULL COMMENT '建成时间',
  `design_top_elevation` decimal(8,2) NULL COMMENT '设计顶标高(m)',
  `design_bottom_elevation` decimal(8,2) NULL COMMENT '设计底标高(m)',
  `structure_nature` varchar(50) NULL COMMENT '建筑结构性质',
  `structure_form` varchar(50) NULL COMMENT '建筑结构形式',
  `lng` decimal(11,6) NULL COMMENT '经度',
  `lat` decimal(11,6) NULL COMMENT '纬度',
  `image_url` varchar(255) NULL COMMENT '图片',
  `status` varchar(20) NULL COMMENT '状态',
  `remark` varchar(500) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='整治建筑物';

DROP TABLE IF EXISTS `biz_service_area`;
CREATE TABLE `biz_service_area` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(100) NOT NULL COMMENT '水上服务区名称',
  `district` varchar(50) NULL COMMENT '所在行政区划',
  `channel_name` varchar(100) NULL COMMENT '所属航道名称',
  `section_name` varchar(100) NULL COMMENT '所属航段名称',
  `channel_type` varchar(20) NULL COMMENT '航道类型',
  `bank` varchar(10) NULL COMMENT '岸别',
  `service_type` varchar(50) NULL COMMENT '服务区类型',
  `service_function` varchar(100) NULL COMMENT '服务功能',
  `berth_count` int NULL DEFAULT 0 COMMENT '泊位数',
  `shoreline_length` decimal(10,2) NULL COMMENT '岸线长度(m)',
  `lng` decimal(11,6) NULL COMMENT '经度',
  `lat` decimal(11,6) NULL COMMENT '纬度',
  `image_url` varchar(255) NULL COMMENT '图片',
  `status` varchar(20) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='水上服务区';

DROP TABLE IF EXISTS `biz_lock_area`;
CREATE TABLE `biz_lock_area` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(100) NOT NULL COMMENT '船闸管理区名称',
  `channel_name` varchar(100) NULL COMMENT '所属航道名称',
  `lock_type` varchar(50) NULL COMMENT '船闸类型',
  `lock_count` int NULL DEFAULT 0 COMMENT '闸室数量',
  `lock_level` varchar(20) NULL COMMENT '船闸等级',
  `year_throughput` decimal(12,2) NULL COMMENT '年通过量(万t)',
  `manage_unit` varchar(100) NULL COMMENT '管理单位',
  `lng` decimal(11,6) NULL COMMENT '经度',
  `lat` decimal(11,6) NULL COMMENT '纬度',
  `status` varchar(20) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='船闸管理区';

DROP TABLE IF EXISTS `biz_maintain_record`;
CREATE TABLE `biz_maintain_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '维护单位',
  `object_type` varchar(50) NULL COMMENT '对象类型',
  `object_id` bigint NULL DEFAULT 0 COMMENT '对象ID',
  `object_name` varchar(100) NULL COMMENT '对象名称',
  `record_name` varchar(100) NOT NULL COMMENT '维护记录名称',
  `maintain_date` date NULL COMMENT '维护日期',
  `cost` decimal(12,2) NULL COMMENT '经费(元)',
  `content` text NULL COMMENT '维护内容',
  `file_id` bigint NULL DEFAULT 0 COMMENT '附件',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='维护记录';

DROP TABLE IF EXISTS `hb_terminal`;
CREATE TABLE `hb_terminal` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `telemetry_no` varchar(50) NOT NULL COMMENT '遥测号',
  `vendor` varchar(100) NULL COMMENT '终端厂商',
  `sim_no` varchar(50) NULL COMMENT 'SIM卡号',
  `beacon_id` bigint NULL DEFAULT 0 COMMENT '航标ID',
  `beacon_name` varchar(100) NULL COMMENT '航标名称',
  `bind_time` datetime NULL COMMENT '绑定时间',
  `last_report_time` datetime NULL COMMENT '最后上报时间',
  `status` varchar(20) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标终端';

DROP TABLE IF EXISTS `hb_telemetry`;
CREATE TABLE `hb_telemetry` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `terminal_id` bigint NULL DEFAULT 0 COMMENT '终端ID',
  `telemetry_no` varchar(50) NULL COMMENT '遥测号',
  `report_time` datetime NULL COMMENT '上报时间',
  `voltage` decimal(8,2) NULL COMMENT '电压(V)',
  `current` decimal(8,2) NULL COMMENT '电流(A)',
  `work_status` varchar(20) NULL COMMENT '工作状态',
  `lng` decimal(11,6) NULL COMMENT '经度',
  `lat` decimal(11,6) NULL COMMENT '纬度',
  `offset_value` decimal(8,2) NULL COMMENT '偏移量(m)',
  `signal` int NULL DEFAULT 0 COMMENT '信号强度',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_terminal_id` (`terminal_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='遥测数据';

DROP TABLE IF EXISTS `hb_offline`;
CREATE TABLE `hb_offline` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `terminal_no` varchar(50) NULL COMMENT '终端序列号',
  `beacon_name` varchar(100) NULL COMMENT '航标名称',
  `channel_name` varchar(100) NULL COMMENT '所属航道',
  `category` varchar(50) NULL COMMENT '航标分类',
  `beacon_type` varchar(50) NULL COMMENT '航标类型',
  `last_report_time` datetime NULL COMMENT '最后上报时间',
  `district` varchar(50) NULL COMMENT '行政区划',
  `vendor` varchar(100) NULL COMMENT '终端厂商',
  `handle_status` varchar(20) NULL COMMENT '处理情况',
  `handle_date` date NULL COMMENT '处理日期',
  `handle_result` varchar(255) NULL COMMENT '处理结果',
  `handle_user` varchar(50) NULL COMMENT '处理人',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='离线航标处理';

DROP TABLE IF EXISTS `hb_work_order`;
CREATE TABLE `hb_work_order` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `code` varchar(50) NULL COMMENT '工单编号',
  `name` varchar(100) NOT NULL COMMENT '工单名称',
  `category` varchar(50) NULL COMMENT '工单类别',
  `beacon_id` bigint NULL DEFAULT 0 COMMENT '航标ID',
  `beacon_name` varchar(100) NULL COMMENT '航标名称',
  `status` varchar(20) NULL COMMENT '工单状态',
  `content` text NULL COMMENT '工单内容',
  `creator` varchar(50) NULL COMMENT '创建人',
  `submit_time` datetime NULL COMMENT '提交时间',
  `finish_time` datetime NULL COMMENT '完成时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标动态管理';

DROP TABLE IF EXISTS `hb_op_log`;
CREATE TABLE `hb_op_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_name` varchar(100) NULL COMMENT '养护单位',
  `month_maintain` int NULL DEFAULT 0 COMMENT '当月养护',
  `last_month_maintain` int NULL DEFAULT 0 COMMENT '上月养护',
  `year_maintain` int NULL DEFAULT 0 COMMENT '年度养护',
  `account` varchar(50) NULL COMMENT '账号',
  `user_name` varchar(50) NULL COMMENT '姓名',
  `status` varchar(20) NULL COMMENT '状态',
  `ip` varchar(50) NULL COMMENT 'IP',
  `content` varchar(255) NULL COMMENT '日志信息',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='运行统计';

DROP TABLE IF EXISTS `plan_project_lib`;
CREATE TABLE `plan_project_lib` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(150) NOT NULL COMMENT '项目库名称',
  `org_name` varchar(100) NULL COMMENT '立项单位',
  `year_start` int NULL DEFAULT 0 COMMENT '开始年份',
  `year_end` int NULL DEFAULT 0 COMMENT '结束年份',
  `item_count` int NULL DEFAULT 0 COMMENT '数量',
  `budget` decimal(12,2) NULL COMMENT '经费(万)',
  `status` varchar(20) NULL COMMENT '项目库状态',
  `summary_status` varchar(20) NULL COMMENT '汇总状态',
  `report_time` datetime NULL COMMENT '时间',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='重点项目库';

DROP TABLE IF EXISTS `plan_project_lib_item`;
CREATE TABLE `plan_project_lib_item` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `lib_id` bigint NULL DEFAULT 0 COMMENT '项目库ID',
  `maintain_type` varchar(50) NULL COMMENT '项目类型',
  `year` int NULL DEFAULT 0 COMMENT '项目年度',
  `project_name` varchar(200) NOT NULL COMMENT '项目名称',
  `budget` decimal(12,2) NULL COMMENT '项目预算(万元)',
  `category` varchar(50) NULL COMMENT '项目类别',
  `dredge_amount` decimal(10,2) NULL COMMENT '疏浚(万方)',
  `revetment_length` decimal(10,2) NULL COMMENT '护岸(米)',
  `beacon_count` int NULL DEFAULT 0 COMMENT '航标(座)',
  `other_quantity` varchar(100) NULL COMMENT '其他工程量',
  `channel_name` varchar(100) NULL COMMENT '航道名称',
  `channel_code` varchar(50) NULL COMMENT '航道编号',
  `start_stake` varchar(50) NULL COMMENT '项目起点桩号',
  `end_stake` varchar(50) NULL COMMENT '项目终点桩号',
  `build_unit` varchar(100) NULL COMMENT '建设单位',
  `necessity` varchar(1000) NULL COMMENT '必要性',
  `implement_content` varchar(1000) NULL COMMENT '实施内容',
  `attachment` varchar(255) NULL COMMENT '附件',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_lib_id` (`lib_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='项目库明细';

DROP TABLE IF EXISTS `plan_year_key`;
CREATE TABLE `plan_year_key` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `lib_name` varchar(100) NULL COMMENT '项目库名称',
  `year` int NULL DEFAULT 0 COMMENT '项目年度',
  `project_name` varchar(150) NOT NULL COMMENT '项目名称',
  `build_unit` varchar(100) NULL COMMENT '建设单位',
  `quantity` int NULL DEFAULT 0 COMMENT '数量',
  `project_type` varchar(50) NULL COMMENT '项目类型',
  `status` varchar(20) NULL COMMENT '状态',
  `source_lib_id` bigint NULL DEFAULT 0 COMMENT '来源项目库',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='当年重点项目库';

DROP TABLE IF EXISTS `plan_budget`;
CREATE TABLE `plan_budget` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(100) NOT NULL COMMENT '计划名称',
  `year` int NULL DEFAULT 0 COMMENT '计划年度',
  `amount` decimal(12,2) NULL COMMENT '金额(万元)',
  `status` varchar(20) NULL COMMENT '计划状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='例行资金预算';

DROP TABLE IF EXISTS `plan_patrol`;
CREATE TABLE `plan_patrol` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(150) NOT NULL COMMENT '巡查维护计划名称',
  `duty_unit` varchar(100) NULL COMMENT '责任单位',
  `budget` decimal(12,2) NULL COMMENT '资金预算额度(万)',
  `cycle_start` date NULL COMMENT '执行周期开始',
  `cycle_end` date NULL COMMENT '执行周期结束',
  `issue_status` varchar(20) NULL COMMENT '下发状态',
  `year` int NULL DEFAULT 0 COMMENT '计划年度',
  `patrol_type` varchar(50) NULL COMMENT '巡查类型',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查维护计划';

DROP TABLE IF EXISTS `plan_patrol_timed`;
CREATE TABLE `plan_patrol_timed` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(150) NOT NULL COMMENT '定时计划名称',
  `duty_unit` varchar(100) NULL COMMENT '责任单位',
  `year` int NULL DEFAULT 0 COMMENT '计划年度',
  `issued_tasks` int NULL DEFAULT 0 COMMENT '已下发任务',
  `finished_tasks` int NULL DEFAULT 0 COMMENT '已完成任务',
  `rule_desc` varchar(255) NULL COMMENT '执行规则',
  `status` varchar(20) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查定时计划';

DROP TABLE IF EXISTS `plan_file`;
CREATE TABLE `plan_file` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '单位名称',
  `category` varchar(50) NULL COMMENT '文件类别',
  `file_name` varchar(200) NOT NULL COMMENT '文件名称',
  `upload_date` date NULL COMMENT '上传日期',
  `file_id` bigint NULL DEFAULT 0 COMMENT '附件',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='计划文件';

DROP TABLE IF EXISTS `spec_project`;
CREATE TABLE `spec_project` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `plan_name` varchar(150) NULL COMMENT '计划名称',
  `name` varchar(150) NOT NULL COMMENT '项目名称',
  `year` int NULL DEFAULT 0 COMMENT '工程年度',
  `is_province` varchar(10) NULL COMMENT '是否省专项',
  `project_type` varchar(50) NULL COMMENT '项目类型',
  `project_category` varchar(50) NULL COMMENT '项目类别',
  `build_unit` varchar(100) NULL COMMENT '建设单位',
  `establish_date` date NULL COMMENT '立项时间',
  `tender_date` date NULL COMMENT '招标时间',
  `construct_unit` varchar(100) NULL COMMENT '施工单位',
  `supervise_unit` varchar(100) NULL COMMENT '监理单位',
  `start_date` date NULL COMMENT '开工时间',
  `end_date` date NULL COMMENT '完工时间',
  `accept_date` date NULL COMMENT '核验(竣工验收)时间',
  `overview` text NULL COMMENT '工程概况',
  `budget` decimal(12,2) NULL COMMENT '项目预算(万元)',
  `contract_amount` decimal(12,2) NULL COMMENT '合同金额(万元)',
  `drawing_budget` decimal(12,2) NULL COMMENT '施工图预算(万元)',
  `settle_amount` decimal(12,2) NULL COMMENT '决算金额(万元)',
  `balance_amount` decimal(12,2) NULL COMMENT '结余金额(万元)',
  `paid_amount` decimal(12,2) NULL COMMENT '累计支付(万元)',
  `attachment` varchar(500) NULL COMMENT '项目附件',
  `node_status` varchar(50) NULL COMMENT '工程节点',
  `status` varchar(20) NULL COMMENT '项目状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='专项养护项目';

DROP TABLE IF EXISTS `spec_project_node`;
CREATE TABLE `spec_project_node` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `project_id` bigint NULL DEFAULT 0 COMMENT '项目ID',
  `node_code` varchar(50) NULL COMMENT '节点编码',
  `node_name` varchar(100) NULL COMMENT '节点名称',
  `node_date` date NULL COMMENT '节点日期',
  `phase` varchar(20) NULL COMMENT '所属阶段',
  `status` varchar(20) NULL COMMENT '节点状态',
  `suggestion_file` varchar(255) NULL COMMENT '项目建议书附件',
  `basis_file` varchar(255) NULL COMMENT '立项依据文件',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='项目节点';

DROP TABLE IF EXISTS `spec_project_month`;
CREATE TABLE `spec_project_month` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `project_id` bigint NULL DEFAULT 0 COMMENT '项目ID',
  `month` varchar(20) NULL COMMENT '填报月份',
  `finish_rate` decimal(6,2) NULL COMMENT '当月完成率(%)',
  `progress` decimal(5,2) NULL COMMENT '本月进度(%)',
  `pay_amount` decimal(12,2) NULL COMMENT '支付金额(万)',
  `pay_item` varchar(200) NULL COMMENT '支付款项',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='项目月度进展';

DROP TABLE IF EXISTS `routine_project`;
CREATE TABLE `routine_project` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(150) NOT NULL COMMENT '项目名称',
  `year` int NULL DEFAULT 0 COMMENT '年份',
  `project_type` varchar(50) NULL COMMENT '项目类型',
  `build_unit` varchar(100) NULL COMMENT '建设单位',
  `contract_amount` decimal(12,2) NULL COMMENT '合同金额(万)',
  `node_status` varchar(50) NULL COMMENT '工程节点',
  `status` varchar(20) NULL COMMENT '项目状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='例行养护项目';

DROP TABLE IF EXISTS `routine_month`;
CREATE TABLE `routine_month` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `project_id` bigint NULL DEFAULT 0 COMMENT '项目ID',
  `project_name` varchar(150) NULL COMMENT '项目名称',
  `month` varchar(20) NULL COMMENT '月份',
  `progress` decimal(5,2) NULL COMMENT '本月进度(%)',
  `amount` decimal(12,2) NULL COMMENT '实施资金(万)',
  `finish_rate` decimal(6,2) NULL COMMENT '完成率(%)',
  `status` varchar(20) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`),
  KEY `idx_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='例行月度进展';

DROP TABLE IF EXISTS `patrol_task`;
CREATE TABLE `patrol_task` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '单位',
  `name` varchar(150) NOT NULL COMMENT '任务名称',
  `task_type` varchar(50) NULL COMMENT '任务类型',
  `month` varchar(20) NULL COMMENT '月份',
  `start_time` date NULL COMMENT '任务开始时间',
  `end_time` date NULL COMMENT '任务结束时间',
  `status` varchar(20) NULL COMMENT '任务状态',
  `plan_id` bigint NULL DEFAULT 0 COMMENT '来源计划',
  `district` varchar(50) NULL COMMENT '行政区划',
  `handler` varchar(50) NULL COMMENT '负责人',
  `finish_time` datetime NULL COMMENT '完成时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`),
  KEY `idx_plan_id` (`plan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查任务';

DROP TABLE IF EXISTS `patrol_record`;
CREATE TABLE `patrol_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_id` bigint NULL DEFAULT 0 COMMENT '任务ID',
  `unit_name` varchar(100) NULL COMMENT '单位',
  `name` varchar(150) NULL COMMENT '巡查名称',
  `event_category` varchar(50) NULL COMMENT '事件分类',
  `patrol_type` varchar(50) NULL COMMENT '巡查类型',
  `start_time` datetime NULL COMMENT '开始时间',
  `end_time` datetime NULL COMMENT '结束时间',
  `mileage` decimal(10,2) NULL COMMENT '巡查里程(km)',
  `status` varchar(20) NULL COMMENT '状态',
  `handler` varchar(50) NULL COMMENT '处理人',
  `result` varchar(255) NULL COMMENT '处理结果',
  `file_id` bigint NULL DEFAULT 0 COMMENT '附件',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查记录';

DROP TABLE IF EXISTS `patrol_track`;
CREATE TABLE `patrol_track` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_id` bigint NULL DEFAULT 0 COMMENT '任务ID',
  `record_time` datetime NULL COMMENT '记录时间',
  `lng` decimal(11,6) NULL COMMENT '经度',
  `lat` decimal(11,6) NULL COMMENT '纬度',
  `speed` decimal(8,2) NULL COMMENT '速率(km/h)',
  `mileage` decimal(10,2) NULL COMMENT '里程(km)',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查轨迹';

DROP TABLE IF EXISTS `scale_plan`;
CREATE TABLE `scale_plan` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(150) NOT NULL COMMENT '计划名称',
  `year` int NULL DEFAULT 0 COMMENT '计划年份',
  `report_dept` varchar(100) NULL COMMENT '填报部门',
  `report_time` datetime NULL COMMENT '填报时间',
  `audit_status` varchar(20) NULL COMMENT '审核状态',
  `report_status` varchar(20) NULL COMMENT '上报状态',
  `audit_user` varchar(50) NULL COMMENT '审核人',
  `audit_time` datetime NULL COMMENT '审核时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航道养护计划尺度';

DROP TABLE IF EXISTS `scale_plan_detail`;
CREATE TABLE `scale_plan_detail` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `plan_id` bigint NULL DEFAULT 0 COMMENT '计划ID',
  `channel_name` varchar(100) NULL COMMENT '航道名称',
  `section_start` varchar(50) NULL COMMENT '区段起点里程',
  `section_end` varchar(50) NULL COMMENT '区段讫点里程',
  `level_name` varchar(20) NULL COMMENT '航道等级',
  `length` decimal(10,2) NULL COMMENT '长度(km)',
  `nav_width` decimal(10,2) NULL COMMENT '通航宽度(m)',
  `min_depth` decimal(8,2) NULL COMMENT '最小水深(m)',
  `bottom_width` decimal(10,2) NULL COMMENT '底宽(m)',
  `bend_radius` decimal(10,2) NULL COMMENT '弯曲半径(m)',
  `design_level` decimal(10,2) NULL COMMENT '设计最低通航水位(m)',
  `bottom_elevation` decimal(10,2) NULL COMMENT '底标高(m)',
  `guarantee_rate` decimal(6,2) NULL COMMENT '保证率(%)',
  `manage_unit` varchar(100) NULL COMMENT '管理单位',
  `water_station` varchar(100) NULL COMMENT '关联水位站',
  `collect_time` datetime NULL COMMENT '采集时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_plan_id` (`plan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='计划尺度明细';

DROP TABLE IF EXISTS `scale_actual`;
CREATE TABLE `scale_actual` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `channel_name` varchar(100) NULL COMMENT '航道名称',
  `section_start` varchar(50) NULL COMMENT '区段起点里程',
  `section_end` varchar(50) NULL COMMENT '区段讫点里程',
  `year` int NULL DEFAULT 0 COMMENT '年份',
  `quarter` varchar(10) NULL COMMENT '季度',
  `nav_width` decimal(10,2) NULL COMMENT '通航宽度(m)',
  `min_depth` decimal(8,2) NULL COMMENT '最小水深(m)',
  `bottom_width` decimal(10,2) NULL COMMENT '底宽(m)',
  `bend_radius` decimal(10,2) NULL COMMENT '弯曲半径(m)',
  `design_level` decimal(10,2) NULL COMMENT '设计最低通航水位(m)',
  `bottom_elevation` decimal(10,2) NULL COMMENT '底标高(m)',
  `collect_time` datetime NULL COMMENT '采集时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航道实际维护尺度';

DROP TABLE IF EXISTS `scale_compare`;
CREATE TABLE `scale_compare` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '责任单位',
  `year` int NULL DEFAULT 0 COMMENT '年份',
  `quarter` varchar(10) NULL COMMENT '季度',
  `abnormal_content` varchar(500) NULL COMMENT '异常内容',
  `plan_value` varchar(100) NULL COMMENT '计划值',
  `actual_value` varchar(100) NULL COMMENT '实际值',
  `threshold` decimal(10,2) NULL COMMENT '告警阈值',
  `handle_status` varchar(20) NULL COMMENT '处理状态',
  `handle_user` varchar(50) NULL COMMENT '处理人',
  `handle_time` datetime NULL COMMENT '处理时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航道尺度对比分析';

DROP TABLE IF EXISTS `kb_doc`;
CREATE TABLE `kb_doc` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `title` varchar(200) NOT NULL COMMENT '资料标题',
  `doc_no` varchar(100) NULL COMMENT '文号',
  `doc_type` varchar(50) NULL COMMENT '资料类型',
  `publish_unit` varchar(100) NULL COMMENT '发布单位',
  `publish_time` date NULL COMMENT '发布时间',
  `download_count` int NULL DEFAULT 0 COMMENT '下载次数',
  `file_id` bigint NULL DEFAULT 0 COMMENT '附件',
  `content` text NULL COMMENT '摘要',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='养护资料库';

DROP TABLE IF EXISTS `kb_model`;
CREATE TABLE `kb_model` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(150) NOT NULL COMMENT '模型名称',
  `model_type` varchar(50) NULL COMMENT '模型类型',
  `standard_no` varchar(100) NULL COMMENT '标准编号',
  `spec` varchar(100) NULL COMMENT '规格',
  `material` varchar(100) NULL COMMENT '材质',
  `image_url` varchar(500) NULL COMMENT '模型图',
  `model_url` varchar(500) NULL COMMENT '3D模型地址',
  `intro` text NULL COMMENT '说明',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='行标博物馆';

DROP TABLE IF EXISTS `em_plan`;
CREATE TABLE `em_plan` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '单位',
  `dept` varchar(100) NULL COMMENT '部门',
  `name` varchar(200) NOT NULL COMMENT '预案名称',
  `creator` varchar(50) NULL COMMENT '创建帐号',
  `create_time2` datetime NULL COMMENT '创建时间',
  `drill_status` varchar(20) NULL COMMENT '演习状态',
  `level` varchar(20) NULL COMMENT '预案等级',
  `content` text NULL COMMENT '预案内容',
  `file_id` bigint NULL DEFAULT 0 COMMENT '附件',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='应急预案';

DROP TABLE IF EXISTS `em_task`;
CREATE TABLE `em_task` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '责任单位',
  `name` varchar(200) NOT NULL COMMENT '工程名称',
  `duty_dept` varchar(100) NULL COMMENT '责任部门',
  `actual_amount` decimal(12,2) NULL COMMENT '实际经费(万)',
  `status` varchar(20) NULL COMMENT '状态',
  `node_status` varchar(50) NULL COMMENT '节点',
  `start_time` date NULL COMMENT '开始时间',
  `end_time` date NULL COMMENT '结束时间',
  `content` text NULL COMMENT '任务内容',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='应急任务';

DROP TABLE IF EXISTS `em_spare`;
CREATE TABLE `em_spare` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `name` varchar(100) NOT NULL COMMENT '备品名称',
  `spare_type` varchar(50) NULL COMMENT '备品类型',
  `spec` varchar(100) NULL COMMENT '规格型号',
  `quantity` int NULL DEFAULT 0 COMMENT '库存数量',
  `unit` varchar(20) NULL COMMENT '单位',
  `warn_quantity` int NULL DEFAULT 0 COMMENT '预警数量',
  `location` varchar(200) NULL COMMENT '存放地点',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='备品库存';

DROP TABLE IF EXISTS `em_spare_record`;
CREATE TABLE `em_spare_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `spare_id` bigint NULL DEFAULT 0 COMMENT '备品ID',
  `spare_name` varchar(100) NULL COMMENT '备品名称',
  `biz_type` varchar(20) NULL COMMENT '出入库类型',
  `quantity` int NULL DEFAULT 0 COMMENT '数量',
  `unit` varchar(20) NULL COMMENT '单位',
  `operate_time` datetime NULL COMMENT '操作时间',
  `operator` varchar(50) NULL COMMENT '操作人',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_spare_id` (`spare_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='备品出入库记录';

DROP TABLE IF EXISTS `tech_check`;
CREATE TABLE `tech_check` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `unit_id` bigint NULL DEFAULT 0 COMMENT '管理单位ID',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `dept` varchar(100) NULL COMMENT '部门',
  `name` varchar(200) NOT NULL COMMENT '考核表名称',
  `year` int NULL DEFAULT 0 COMMENT '年度',
  `create_user` varchar(50) NULL COMMENT '创建人',
  `status` varchar(20) NULL COMMENT '状态',
  `report_time` datetime NULL COMMENT '上报时间',
  `score` decimal(6,2) NULL COMMENT '得分',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_unit_id` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='养护技术核查';

DROP TABLE IF EXISTS `report_custom`;
CREATE TABLE `report_custom` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(150) NOT NULL COMMENT '报表名称',
  `biz_type` varchar(50) NULL COMMENT '业务类型',
  `columns_json` text NULL COMMENT '列定义',
  `creator` varchar(50) NULL COMMENT '创建人',
  `status` varchar(20) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='自定义报表';

DROP TABLE IF EXISTS `sys_user_role`;
CREATE TABLE `sys_user_role` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NULL DEFAULT 0 COMMENT 'user_id',
  `role_id` bigint NULL DEFAULT 0 COMMENT 'role_id',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联';

DROP TABLE IF EXISTS `sys_permission`;
CREATE TABLE `sys_permission` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `parent_id` bigint NULL DEFAULT 0 COMMENT '上级',
  `perm_code` varchar(128) NULL COMMENT '权限编码',
  `perm_name` varchar(128) NULL COMMENT '名称',
  `perm_type` varchar(128) NULL COMMENT '类型',
  `path` varchar(128) NULL COMMENT '前端路由',
  `component` varchar(128) NULL COMMENT '组件',
  `api` varchar(128) NULL COMMENT '接口地址',
  `sort_no` int NULL DEFAULT 0 COMMENT '排序',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='权限资源';

DROP TABLE IF EXISTS `sys_role_permission`;
CREATE TABLE `sys_role_permission` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `role_id` bigint NULL DEFAULT 0 COMMENT 'role_id',
  `perm_id` bigint NULL DEFAULT 0 COMMENT 'perm_id',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色权限关联';

DROP TABLE IF EXISTS `sys_operation_log`;
CREATE TABLE `sys_operation_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NULL DEFAULT 0 COMMENT 'user_id',
  `user_name` varchar(128) NULL COMMENT 'user_name',
  `module` varchar(128) NULL COMMENT '模块',
  `operation` varchar(128) NULL COMMENT '操作',
  `method` varchar(128) NULL COMMENT '方法',
  `request_uri` varchar(128) NULL COMMENT '请求地址',
  `params` text NULL COMMENT '请求参数',
  `result_code` varchar(128) NULL COMMENT '结果码',
  `ip` varchar(128) NULL COMMENT 'ip',
  `user_agent` varchar(128) NULL COMMENT 'user_agent',
  `duration` int NULL DEFAULT 0 COMMENT '耗时',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作审计日志';

DROP TABLE IF EXISTS `sys_approval_flow`;
CREATE TABLE `sys_approval_flow` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `flow_code` varchar(128) NULL COMMENT '流程编码',
  `flow_name` varchar(128) NULL COMMENT '流程名称',
  `biz_type` varchar(128) NULL COMMENT '业务类型',
  `version` varchar(128) NULL COMMENT '版本',
  `node_config` text NULL COMMENT 'JSON 节点配置',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审批流程定义';

DROP TABLE IF EXISTS `sys_approval_instance`;
CREATE TABLE `sys_approval_instance` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `flow_id` bigint NULL DEFAULT 0 COMMENT 'flow_id',
  `biz_type` varchar(128) NULL COMMENT '业务类型',
  `biz_id` bigint NULL DEFAULT 0 COMMENT '业务主键',
  `title` varchar(128) NULL COMMENT '标题',
  `applicant_id` bigint NULL DEFAULT 0 COMMENT '申请人',
  `apply_org_id` bigint NULL DEFAULT 0 COMMENT '申请机构',
  `status` varchar(128) NULL COMMENT '状态',
  `current_node` decimal(12,3) NULL COMMENT '当前节点',
  `submit_at` varchar(128) NULL COMMENT 'submit_at',
  `finish_at` varchar(128) NULL COMMENT 'finish_at',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审批实例';

DROP TABLE IF EXISTS `sys_approval_task`;
CREATE TABLE `sys_approval_task` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `instance_id` bigint NULL DEFAULT 0 COMMENT 'instance_id',
  `node_code` varchar(128) NULL COMMENT '节点编码',
  `node_name` varchar(128) NULL COMMENT '节点名称',
  `assignee_id` bigint NULL DEFAULT 0 COMMENT '审批人',
  `action` varchar(128) NULL COMMENT '动作',
  `opinion` text NULL COMMENT '意见',
  `attachment_ids` varchar(255) NULL COMMENT '附件',
  `deadline` varchar(128) NULL COMMENT '时限',
  `handled_at` datetime NULL COMMENT '处理时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审批节点任务';

DROP TABLE IF EXISTS `sys_notice`;
CREATE TABLE `sys_notice` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `title` varchar(128) NULL COMMENT '标题',
  `content` text NULL COMMENT '正文',
  `notice_type` varchar(128) NULL COMMENT '类型',
  `publish_org_id` bigint NULL DEFAULT 0 COMMENT '发布机构',
  `publish_at` datetime NULL COMMENT '发布时间',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='公告通知';

DROP TABLE IF EXISTS `alm_alarm`;
CREATE TABLE `alm_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `alarm_no` varchar(128) NULL COMMENT '告警编号',
  `alarm_domain` varchar(128) NULL COMMENT '来源域：beacon/terminal/scale/silt/geofence/',
  `alarm_type` varchar(128) NULL COMMENT '告警类型',
  `alarm_level` varchar(128) NULL COMMENT '一般/较重/严重',
  `biz_type` varchar(128) NULL COMMENT '业务对象类型',
  `biz_id` bigint NULL DEFAULT 0 COMMENT '业务对象主键',
  `title` varchar(200) NULL COMMENT '告警标题',
  `content` text NULL COMMENT '告警内容',
  `lon` decimal(10,7) NULL COMMENT '告警位置',
  `lat` decimal(10,7) NULL COMMENT '告警位置',
  `geom` varchar(255) NULL COMMENT '告警空间点',
  `detect_time` datetime NULL COMMENT '发现时间',
  `detect_source` varchar(128) NULL COMMENT '自动识别/人工上报/巡查发现',
  `status` varchar(128) NULL COMMENT 'pending/dispatched/handling/closed/inval',
  `current_handler_id` bigint NULL DEFAULT 0 COMMENT '当前处置人',
  `push_channels` varchar(100) NULL COMMENT '推送渠道',
  `closed_at` datetime NULL COMMENT '销号时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='统一告警';

DROP TABLE IF EXISTS `alm_disposal`;
CREATE TABLE `alm_disposal` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `alarm_id` bigint NULL DEFAULT 0 COMMENT 'alarm_id',
  `dispatch_no` varchar(128) NULL COMMENT '派单编号',
  `dispatch_type` varchar(128) NULL COMMENT '派单方式',
  `assignee_id` bigint NULL DEFAULT 0 COMMENT '处置人',
  `assignee_org_id` bigint NULL DEFAULT 0 COMMENT '处置机构',
  `deadline` varchar(128) NULL COMMENT '处置时限',
  `receive_at` datetime NULL COMMENT '接收时间',
  `handle_at` datetime NULL COMMENT '处置时间',
  `measure` text NULL COMMENT '处置措施',
  `result` varchar(128) NULL COMMENT '处置结果',
  `review_status` varchar(128) NULL COMMENT '复核状态',
  `reviewer_id` bigint NULL DEFAULT 0 COMMENT '复核人',
  `review_at` varchar(128) NULL COMMENT 'review_at',
  `close_at` datetime NULL COMMENT '销号时间',
  `attachment_ids` varchar(255) NULL COMMENT '附件',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警处置';

DROP TABLE IF EXISTS `bcn_terminal_bind`;
CREATE TABLE `bcn_terminal_bind` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `beacon_id` bigint NULL DEFAULT 0 COMMENT 'beacon_id',
  `terminal_id` bigint NULL DEFAULT 0 COMMENT 'terminal_id',
  `bind_type` varchar(128) NULL COMMENT '绑定类型',
  `bind_at` datetime NULL COMMENT '绑定时间',
  `unbind_at` datetime NULL COMMENT '解绑时间',
  `bind_reason` text NULL COMMENT '绑定 解绑原因',
  `operator` varchar(128) NULL COMMENT '操作人',
  `approval_instance_id` bigint NULL DEFAULT 0 COMMENT '审批实例',
  `status` varchar(128) NULL COMMENT '状态',
  `attachment_ids` varchar(255) NULL COMMENT '附件',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_terminal_id` (`terminal_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标终端绑定';

DROP TABLE IF EXISTS `bcn_terminal_alarm`;
CREATE TABLE `bcn_terminal_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `alm_alarm_id` bigint NULL DEFAULT 0 COMMENT 'alm_alarm_id',
  `terminal_id` bigint NULL DEFAULT 0 COMMENT 'terminal_id',
  `beacon_id` bigint NULL DEFAULT 0 COMMENT 'beacon_id',
  `alarm_type` varchar(128) NULL COMMENT '类型',
  `alarm_level` varchar(128) NULL COMMENT '等级',
  `alarm_value` varchar(128) NULL COMMENT '实测值',
  `threshold_value` varchar(128) NULL COMMENT '阈值',
  `first_at` varchar(128) NULL COMMENT '首次发生',
  `last_at` varchar(128) NULL COMMENT '最近发生',
  `duration` int NULL DEFAULT 0 COMMENT '持续时长',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_terminal_id` (`terminal_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='终端异常告警';

DROP TABLE IF EXISTS `bcn_beacon_alarm`;
CREATE TABLE `bcn_beacon_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `alm_alarm_id` bigint NULL DEFAULT 0 COMMENT 'alm_alarm_id',
  `beacon_id` bigint NULL DEFAULT 0 COMMENT 'beacon_id',
  `alarm_type` varchar(128) NULL COMMENT '类型',
  `alarm_level` varchar(128) NULL COMMENT '等级',
  `detect_source` varchar(128) NULL COMMENT '来源',
  `detect_at` datetime NULL COMMENT '识别时间',
  `lon` decimal(10,7) NULL COMMENT '异常位置',
  `lat` decimal(10,7) NULL COMMENT '异常位置',
  `geom` decimal(10,7) NULL COMMENT '异常位置',
  `affect_range` varchar(128) NULL COMMENT '影响范围',
  `risk_level` varchar(128) NULL COMMENT '风险等级',
  `snapshot` text NULL COMMENT '现场快照',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标异常告警';

DROP TABLE IF EXISTS `bcn_beacon_shift_advice`;
CREATE TABLE `bcn_beacon_shift_advice` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `beacon_id` bigint NULL DEFAULT 0 COMMENT 'beacon_id',
  `trigger_type` varchar(128) NULL COMMENT '触发类型',
  `survey_id` bigint NULL DEFAULT 0 COMMENT '关联探测成果',
  `sil_feature_id` bigint NULL DEFAULT 0 COMMENT '关联淤积特征',
  `current_depth` decimal(12,3) NULL COMMENT '当前水深',
  `silt_thickness` decimal(12,3) NULL COMMENT '淤积厚度',
  `advice_lon` text NULL COMMENT '建议位置',
  `advice_lat` text NULL COMMENT '建议位置',
  `advice_geom` text NULL COMMENT '建议位置',
  `adjust_direction` varchar(128) NULL COMMENT '调整方向',
  `shift_distance` decimal(12,3) NULL COMMENT '移动距离',
  `scheme_desc` text NULL COMMENT '布设优化方案',
  `confidence` varchar(128) NULL COMMENT '置信度',
  `status` varchar(128) NULL COMMENT '状态',
  `reviewer_id` bigint NULL DEFAULT 0 COMMENT '审核信息',
  `review_at` varchar(128) NULL COMMENT '审核信息',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='移标建议';

DROP TABLE IF EXISTS `bcn_beacon_replace`;
CREATE TABLE `bcn_beacon_replace` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `replace_no` varchar(128) NULL COMMENT 'replace_no',
  `beacon_id` bigint NULL DEFAULT 0 COMMENT 'beacon_id',
  `replace_reason` text NULL COMMENT '更换原因',
  `old_snapshot` text NULL COMMENT 'JSON 旧标信息',
  `new_beacon_code` varchar(128) NULL COMMENT '新标信息',
  `new_beacon_type` varchar(128) NULL COMMENT '新标信息',
  `new_light_char` varchar(128) NULL COMMENT '新标信息',
  `new_geom` decimal(10,7) NULL COMMENT '新标信息',
  `apply_user_id` bigint NULL DEFAULT 0 COMMENT '申请人',
  `approval_instance_id` bigint NULL DEFAULT 0 COMMENT '审批实例',
  `dispatch_task_id` bigint NULL DEFAULT 0 COMMENT '派工任务',
  `material_outbound_id` bigint NULL DEFAULT 0 COMMENT '物资领用出库',
  `old_recover_status` varchar(128) NULL COMMENT '旧标回收状态',
  `new_set_date` date NULL COMMENT '新标布设日期',
  `acceptance_result` varchar(128) NULL COMMENT '验收结果',
  `archive_at` datetime NULL COMMENT '归档时间',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标更换';

DROP TABLE IF EXISTS `bcn_beacon_change`;
CREATE TABLE `bcn_beacon_change` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `beacon_id` bigint NULL DEFAULT 0 COMMENT 'beacon_id',
  `change_type` varchar(128) NULL COMMENT '类型',
  `before_snapshot` text NULL COMMENT 'JSON',
  `after_snapshot` text NULL COMMENT 'JSON',
  `change_at` datetime NULL COMMENT '变更时间',
  `reason` text NULL COMMENT '变更原因',
  `operator` varchar(128) NULL COMMENT '操作人',
  `approval_instance_id` bigint NULL DEFAULT 0 COMMENT '审批实例',
  `related_biz_id` decimal(10,7) NULL COMMENT '关联业务',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标异动';

DROP TABLE IF EXISTS `bcn_beacon_waterdepth`;
CREATE TABLE `bcn_beacon_waterdepth` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `beacon_id` bigint NULL DEFAULT 0 COMMENT 'beacon_id',
  `survey_id` bigint NULL DEFAULT 0 COMMENT '关联尺度探测',
  `survey_date` date NULL COMMENT '测量日期',
  `depth_value` decimal(12,3) NULL COMMENT '水深',
  `silt_thickness` decimal(12,3) NULL COMMENT '淤积厚度',
  `terrain_change` varchar(128) NULL COMMENT '地形变化',
  `shallow_flag` varchar(2) NULL COMMENT '是否浅点',
  `geom` decimal(10,7) NULL COMMENT '监测位置',
  `data_source` varchar(128) NULL COMMENT '数据来源',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标周边水深';

DROP TABLE IF EXISTS `bcn_beacon_material`;
CREATE TABLE `bcn_beacon_material` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `beacon_id` bigint NULL DEFAULT 0 COMMENT 'beacon_id',
  `material_id` bigint NULL DEFAULT 0 COMMENT 'material_id',
  `config_qty` text NULL COMMENT '配置数量',
  `install_date` date NULL COMMENT '安装日期',
  `replace_cycle` varchar(128) NULL COMMENT '更换周期',
  `last_replace_date` date NULL COMMENT '最近更换日期',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标器材配置';

DROP TABLE IF EXISTS `shp_certificate`;
CREATE TABLE `shp_certificate` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `ship_id` bigint NULL DEFAULT 0 COMMENT 'ship_id',
  `cert_type` varchar(128) NULL COMMENT '证书类型',
  `cert_no` varchar(128) NULL COMMENT '证书编号',
  `issue_org` varchar(128) NULL COMMENT '发证机构',
  `issue_date` date NULL COMMENT '发证日期',
  `valid_from` varchar(128) NULL COMMENT '有效期',
  `valid_to` varchar(128) NULL COMMENT '有效期',
  `file_id` bigint NULL DEFAULT 0 COMMENT '证书附件',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='船舶证书';

DROP TABLE IF EXISTS `mon_station`;
CREATE TABLE `mon_station` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `station_code` varchar(128) NULL COMMENT '站点编号',
  `station_name` varchar(128) NULL COMMENT '站点名称',
  `station_type` varchar(128) NULL COMMENT '水位站/流速站/水文泥沙站/气象站/雷达站/视频监控点',
  `lon` decimal(10,7) NULL COMMENT '经度、纬度',
  `lat` decimal(10,7) NULL COMMENT '经度、纬度',
  `geom` varchar(255) NULL COMMENT '空间点位',
  `region_code` varchar(128) NULL COMMENT '所属区域',
  `mileage` decimal(10,3) NULL COMMENT '里程位置',
  `channel_id` bigint NULL DEFAULT 0 COMMENT '所属航道',
  `monitor_elements` varchar(200) NULL COMMENT '监测要素汇总',
  `device_model` varchar(100) NULL COMMENT '设备型号',
  `default_datum` varchar(50) NULL COMMENT '默认基准',
  `comm_mode` varchar(50) NULL COMMENT '通信方式',
  `maint_org_id` bigint NULL DEFAULT 0 COMMENT '维护单位',
  `use_date` date NULL COMMENT '投用时间',
  `run_status` varchar(128) NULL COMMENT '在线/离线/故障/停用',
  `video_stream_url` varchar(500) NULL COMMENT '视频流地址',
  `status` varchar(128) NULL COMMENT '启用/停用',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='监测站点';

DROP TABLE IF EXISTS `mon_station_metric`;
CREATE TABLE `mon_station_metric` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `station_id` bigint NULL DEFAULT 0 COMMENT 'station_id',
  `metric_code` varchar(128) NULL COMMENT '要素编码',
  `metric_name` varchar(128) NULL COMMENT '要素名称',
  `unit` varchar(128) NULL COMMENT '单位',
  `precision` varchar(128) NULL COMMENT '精度',
  `sample_interval` int NULL DEFAULT 0 COMMENT '采样间隔',
  `valid_min` varchar(128) NULL COMMENT '有效范围',
  `valid_max` varchar(128) NULL COMMENT '有效范围',
  `alarm_threshold` text NULL COMMENT 'JSON 告警阈值',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='站点监测要素';

DROP TABLE IF EXISTS `mon_observation`;
CREATE TABLE `mon_observation` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `station_id` bigint NULL DEFAULT 0 COMMENT 'station_id',
  `metric_code` varchar(128) NULL COMMENT '要素',
  `obs_time` datetime NULL COMMENT '观测时间',
  `obs_value` varchar(128) NULL COMMENT '观测值',
  `quality_flag` varchar(128) NULL COMMENT '质量标记',
  `data_source` varchar(128) NULL COMMENT '来源',
  `raw_json` text NULL COMMENT '原始数据',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='监测观测数据';

DROP TABLE IF EXISTS `mon_data_supplement`;
CREATE TABLE `mon_data_supplement` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `station_id` bigint NULL DEFAULT 0 COMMENT 'station_id',
  `metric_code` varchar(128) NULL COMMENT '要素',
  `start_time` varchar(128) NULL COMMENT '断线时段',
  `end_time` varchar(128) NULL COMMENT '断线时段',
  `method` decimal(10,7) NULL COMMENT '方式',
  `fill_value` varchar(128) NULL COMMENT '补录值',
  `fill_count` int NULL DEFAULT 0 COMMENT '补录条数',
  `operator` varchar(128) NULL COMMENT '操作人',
  `reason` text NULL COMMENT '补录原因',
  `verify_status` varchar(128) NULL COMMENT '校验状态',
  `verify_by` varchar(128) NULL COMMENT '校验人',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='监测数据补录';

DROP TABLE IF EXISTS `mon_data_quality`;
CREATE TABLE `mon_data_quality` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `station_id` bigint NULL DEFAULT 0 COMMENT 'station_id',
  `metric_code` varchar(128) NULL COMMENT 'metric_code',
  `check_time` datetime NULL COMMENT '检查时间',
  `issue_type` varchar(128) NULL COMMENT '问题',
  `issue_desc` text NULL COMMENT '描述',
  `issue_count` int NULL DEFAULT 0 COMMENT '数量',
  `handle_method` varchar(128) NULL COMMENT '处理方式',
  `handle_result` varchar(128) NULL COMMENT '处理结果',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='监测数据质控';

DROP TABLE IF EXISTS `mon_device_runtime`;
CREATE TABLE `mon_device_runtime` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `station_id` bigint NULL DEFAULT 0 COMMENT 'station_id',
  `report_time` datetime NULL COMMENT '上报时间',
  `online_status` varchar(128) NULL COMMENT '在线状态',
  `signal_strength` varchar(128) NULL COMMENT '信号强度',
  `supply_voltage` decimal(12,3) NULL COMMENT '供电电压',
  `data_interval` int NULL DEFAULT 0 COMMENT '上报间隔',
  `missing_count` int NULL DEFAULT 0 COMMENT '缺测条数',
  `alarm_flag` varchar(2) NULL COMMENT '是否告警',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='监测设备运行';

DROP TABLE IF EXISTS `chn_segment`;
CREATE TABLE `chn_segment` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `channel_id` bigint NULL DEFAULT 0 COMMENT 'channel_id',
  `segment_code` varchar(128) NULL COMMENT 'segment_code',
  `segment_name` varchar(128) NULL COMMENT '航段名称',
  `start_mileage` decimal(12,3) NULL COMMENT '起止里程',
  `end_mileage` decimal(12,3) NULL COMMENT '起止里程',
  `segment_type` varchar(128) NULL COMMENT '类型',
  `design_depth` decimal(12,3) NULL COMMENT '设计尺度',
  `design_width` decimal(12,3) NULL COMMENT '设计尺度',
  `design_bend_radius` decimal(12,3) NULL COMMENT '设计尺度',
  `maint_depth` decimal(12,3) NULL COMMENT '维护尺度',
  `maint_width` decimal(12,3) NULL COMMENT '维护尺度',
  `maint_bend_radius` decimal(12,3) NULL COMMENT '维护尺度',
  `geom` decimal(10,7) NULL COMMENT 'GEO_LINE 航段范围',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航段';

DROP TABLE IF EXISTS `chn_scale_standard`;
CREATE TABLE `chn_scale_standard` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `standard_type` varchar(128) NULL COMMENT '类型',
  `depth` decimal(12,3) NULL COMMENT '水深',
  `width` decimal(12,3) NULL COMMENT '宽度',
  `bend_radius` decimal(12,3) NULL COMMENT '弯曲半径',
  `nav_level` varchar(128) NULL COMMENT '通航等级',
  `effective_from` varchar(128) NULL COMMENT '有效期',
  `effective_to` varchar(128) NULL COMMENT '有效期',
  `version` varchar(128) NULL COMMENT '版本',
  `approve_status` varchar(128) NULL COMMENT '审批状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='尺度标准';

DROP TABLE IF EXISTS `chn_section`;
CREATE TABLE `chn_section` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `survey_id` bigint NULL DEFAULT 0 COMMENT 'survey_id',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `mileage` decimal(12,3) NULL COMMENT '里程',
  `section_no` varchar(128) NULL COMMENT '断面号',
  `water_level` varchar(128) NULL COMMENT '水位',
  `section_points` text NULL COMMENT 'JSON 断面点列',
  `width` decimal(12,3) NULL COMMENT '断面宽度',
  `area` decimal(12,3) NULL COMMENT '断面面积',
  `geom` decimal(10,7) NULL COMMENT 'GEO_LINE 断面线',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航道断面';

DROP TABLE IF EXISTS `chn_shoal`;
CREATE TABLE `chn_shoal` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `survey_id` bigint NULL DEFAULT 0 COMMENT 'survey_id',
  `shoal_name` varchar(128) NULL COMMENT '浅点名称',
  `depth` decimal(12,3) NULL COMMENT '水深',
  `area` decimal(12,3) NULL COMMENT '面积',
  `silt_thickness` decimal(12,3) NULL COMMENT '淤积厚度',
  `change_trend` varchar(128) NULL COMMENT '变化趋势',
  `severity` varchar(128) NULL COMMENT '严重程度',
  `lon` decimal(10,7) NULL COMMENT '位置',
  `lat` decimal(10,7) NULL COMMENT '位置',
  `geom` decimal(10,7) NULL COMMENT '位置',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='浅点';

DROP TABLE IF EXISTS `chn_scale_threshold`;
CREATE TABLE `chn_scale_threshold` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `channel_level` varchar(128) NULL COMMENT '航道等级',
  `season` varchar(128) NULL COMMENT '季节',
  `depth_min` decimal(12,3) NULL COMMENT '水深下限',
  `width_min` decimal(12,3) NULL COMMENT '宽度下限',
  `bend_radius_min` decimal(12,3) NULL COMMENT '弯曲半径下限',
  `warn_level` varchar(128) NULL COMMENT '预警等级',
  `effective_from` varchar(128) NULL COMMENT '有效期',
  `effective_to` varchar(128) NULL COMMENT '有效期',
  `version` varchar(128) NULL COMMENT '版本',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='尺度预警阈值';

DROP TABLE IF EXISTS `chn_guarantee_stat`;
CREATE TABLE `chn_guarantee_stat` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period_type` varchar(128) NULL COMMENT '周期类型',
  `period` varchar(128) NULL COMMENT '周期值',
  `region_code` varchar(128) NULL COMMENT '区域',
  `org_id` bigint NULL DEFAULT 0 COMMENT '机构',
  `segment_id` bigint NULL DEFAULT 0 COMMENT '航段',
  `total_count` int NULL DEFAULT 0 COMMENT '统计总次数',
  `qualified_count` int NULL DEFAULT 0 COMMENT '达标次数',
  `guarantee_rate` decimal(6,2) NULL COMMENT '保证率',
  `reaching_rate` decimal(6,2) NULL COMMENT '达标率',
  `excellent_rate` decimal(6,2) NULL COMMENT '优良率',
  `rank_no` varchar(128) NULL COMMENT '排名',
  `score` varchar(128) NULL COMMENT '得分',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='尺度保证率统计';

DROP TABLE IF EXISTS `pln_plan_adjust`;
CREATE TABLE `pln_plan_adjust` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `plan_id` bigint NULL DEFAULT 0 COMMENT 'plan_id',
  `adjust_type` varchar(128) NULL COMMENT '类型',
  `before_snapshot` text NULL COMMENT 'JSON',
  `after_snapshot` text NULL COMMENT 'JSON',
  `reason` text NULL COMMENT '原因',
  `apply_by` varchar(128) NULL COMMENT '申请人',
  `approval_instance_id` bigint NULL DEFAULT 0 COMMENT '审批实例',
  `adjust_at` datetime NULL COMMENT '调整时间',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_plan_id` (`plan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='计划审批调整';

DROP TABLE IF EXISTS `pln_task`;
CREATE TABLE `pln_task` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_no` varchar(128) NULL COMMENT 'task_no',
  `plan_id` bigint NULL DEFAULT 0 COMMENT 'plan_id',
  `plan_item_id` bigint NULL DEFAULT 0 COMMENT 'plan_item_id',
  `task_name` varchar(128) NULL COMMENT '任务名称',
  `task_type` varchar(128) NULL COMMENT '类型',
  `work_content` text NULL COMMENT '作业内容',
  `work_scope` varchar(128) NULL COMMENT '作业范围',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `engineering_qty` varchar(128) NULL COMMENT '工程量',
  `deadline` varchar(128) NULL COMMENT '完成时限',
  `resp_org_id` bigint NULL DEFAULT 0 COMMENT '责任机构',
  `resp_person_id` bigint NULL DEFAULT 0 COMMENT '责任人',
  `resource_config` text NULL COMMENT 'JSON 资源配置',
  `source` varchar(128) NULL COMMENT '来源',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_plan_id` (`plan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='养护生产任务';

DROP TABLE IF EXISTS `pln_schedule`;
CREATE TABLE `pln_schedule` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_id` bigint NULL DEFAULT 0 COMMENT 'task_id',
  `ship_id` bigint NULL DEFAULT 0 COMMENT 'ship_id',
  `crew_ids` varchar(255) NULL COMMENT '作业人员',
  `device_ids` varchar(255) NULL COMMENT '设备器材',
  `start_time` varchar(128) NULL COMMENT '作业时段',
  `end_time` varchar(128) NULL COMMENT '作业时段',
  `work_area` decimal(12,3) NULL COMMENT '作业区域',
  `conflict_flag` varchar(2) NULL COMMENT '是否冲突',
  `conflict_reason` text NULL COMMENT '冲突原因',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='养护排班';

DROP TABLE IF EXISTS `pln_task_dispatch`;
CREATE TABLE `pln_task_dispatch` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_id` bigint NULL DEFAULT 0 COMMENT 'task_id',
  `dispatch_target` varchar(128) NULL COMMENT '指派对象类型',
  `target_id` bigint NULL DEFAULT 0 COMMENT '对象主键',
  `dispatch_at` datetime NULL COMMENT '指派时间',
  `dispatcher_id` bigint NULL DEFAULT 0 COMMENT '指派人',
  `push_channel` varchar(128) NULL COMMENT '推送渠道',
  `receive_at` datetime NULL COMMENT '接收时间',
  `progress` varchar(128) NULL COMMENT '执行进度',
  `finish_at` datetime NULL COMMENT '完成时间',
  `feedback` text NULL COMMENT '反馈内容',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务指派执行';

DROP TABLE IF EXISTS `pln_progress`;
CREATE TABLE `pln_progress` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_id` bigint NULL DEFAULT 0 COMMENT 'task_id',
  `plan_id` bigint NULL DEFAULT 0 COMMENT 'plan_id',
  `report_date` date NULL COMMENT '上报日期',
  `planned_qty` varchar(128) NULL COMMENT '计划工程量',
  `completed_qty` varchar(128) NULL COMMENT '已完成工程量',
  `completion_rate` decimal(6,2) NULL COMMENT '完成比例',
  `overdue_days` int NULL DEFAULT 0 COMMENT '逾期天数',
  `progress_status` varchar(128) NULL COMMENT '状态',
  `warn_level` varchar(128) NULL COMMENT '预警等级',
  `attachment_ids` varchar(255) NULL COMMENT '附件',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_plan_id` (`plan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='养护工程进度';

DROP TABLE IF EXISTS `pln_conflict`;
CREATE TABLE `pln_conflict` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `check_batch` varchar(128) NULL COMMENT '检测批次',
  `conflict_type` varchar(128) NULL COMMENT '类型',
  `plan_ids` varchar(255) NULL COMMENT '涉及计划',
  `task_ids` varchar(255) NULL COMMENT '涉及任务',
  `description` text NULL COMMENT '冲突描述',
  `level` varchar(128) NULL COMMENT '冲突等级',
  `suggest` text NULL COMMENT '调整建议',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='计划冲突检测';

DROP TABLE IF EXISTS `ptl_issue`;
CREATE TABLE `ptl_issue` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `issue_no` varchar(128) NULL COMMENT '问题编号',
  `record_id` bigint NULL DEFAULT 0 COMMENT '所属巡查记录',
  `source` varchar(128) NULL COMMENT 'pc/mobile/auto',
  `issue_type` varchar(128) NULL COMMENT '隐患/异常/碍航物/浅点/设施损坏',
  `issue_level` varchar(128) NULL COMMENT '一般/较重/严重',
  `issue_desc` text NULL COMMENT '问题描述',
  `lon` decimal(10,7) NULL COMMENT '位置',
  `lat` decimal(10,7) NULL COMMENT '位置',
  `geom` varchar(255) NULL COMMENT '空间点',
  `image_ids` varchar(500) NULL COMMENT '现场影像',
  `report_at` datetime NULL COMMENT '上报时间',
  `reporter_id` bigint NULL DEFAULT 0 COMMENT '上报人',
  `auto_classify` varchar(100) NULL COMMENT '自动分类结果',
  `kb_id` bigint NULL DEFAULT 0 COMMENT '匹配问题库',
  `resp_org_id` bigint NULL DEFAULT 0 COMMENT '责任单位',
  `process_flow` varchar(50) NULL COMMENT '处置流程标识',
  `alarm_id` bigint NULL DEFAULT 0 COMMENT '关联告警',
  `status` varchar(128) NULL COMMENT 'reported/dispatched/handling/closed',
  `close_at` datetime NULL COMMENT '销号时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查问题事件';

DROP TABLE IF EXISTS `ptl_device`;
CREATE TABLE `ptl_device` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `device_code` varchar(128) NULL COMMENT 'device_code',
  `device_name` varchar(128) NULL COMMENT '设备名称',
  `device_type` varchar(128) NULL COMMENT '类型',
  `model` varchar(128) NULL COMMENT '型号',
  `sn` varchar(128) NULL COMMENT '序列号',
  `org_id` bigint NULL DEFAULT 0 COMMENT '所属机构',
  `bind_user_id` bigint NULL DEFAULT 0 COMMENT '绑定人员',
  `use_date` datetime NULL COMMENT '投用时间',
  `status` varchar(128) NULL COMMENT '状态',
  `maint_record` varchar(128) NULL COMMENT '维护记录',
  `lon` decimal(10,7) NULL COMMENT '当前位置',
  `lat` decimal(10,7) NULL COMMENT '当前位置',
  `geom` decimal(10,7) NULL COMMENT '当前位置',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查设备';

DROP TABLE IF EXISTS `ptl_route`;
CREATE TABLE `ptl_route` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `route_name` varchar(128) NULL COMMENT '路线名称',
  `channel_id` bigint NULL DEFAULT 0 COMMENT 'channel_id',
  `route_type` varchar(128) NULL COMMENT '类型',
  `waypoints` text NULL COMMENT 'JSON 路径点',
  `geom` decimal(10,7) NULL COMMENT 'GEO_LINE 路线',
  `distance` decimal(12,3) NULL COMMENT '里程',
  `est_duration` int NULL DEFAULT 0 COMMENT '预计时长',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查路线';

DROP TABLE IF EXISTS `ptl_issue_kb`;
CREATE TABLE `ptl_issue_kb` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `issue_category` varchar(128) NULL COMMENT '问题分类',
  `issue_desc` text NULL COMMENT '标准描述',
  `level` varchar(128) NULL COMMENT '等级',
  `dispose_measure` text NULL COMMENT '处置措施',
  `resp_org_id` bigint NULL DEFAULT 0 COMMENT '责任单位',
  `typical_case` varchar(128) NULL COMMENT '典型案例',
  `version` varchar(128) NULL COMMENT '版本',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查问题库';

DROP TABLE IF EXISTS `ptl_archive`;
CREATE TABLE `ptl_archive` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `record_id` bigint NULL DEFAULT 0 COMMENT 'record_id',
  `plan_id` bigint NULL DEFAULT 0 COMMENT 'plan_id',
  `archive_type` varchar(128) NULL COMMENT '类型',
  `file_id` bigint NULL DEFAULT 0 COMMENT '文件',
  `survey_id` bigint NULL DEFAULT 0 COMMENT '关联测量成果',
  `archive_at` datetime NULL COMMENT '归档时间',
  `archive_by` varchar(128) NULL COMMENT '归档人',
  `retention` varchar(128) NULL COMMENT '保存期限',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_plan_id` (`plan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查成果归档';

DROP TABLE IF EXISTS `ptl_report`;
CREATE TABLE `ptl_report` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `report_no` varchar(128) NULL COMMENT 'report_no',
  `record_id` bigint NULL DEFAULT 0 COMMENT 'record_id',
  `plan_id` bigint NULL DEFAULT 0 COMMENT 'plan_id',
  `period` varchar(128) NULL COMMENT '报告周期',
  `summary` varchar(128) NULL COMMENT '总结',
  `issue_stat` text NULL COMMENT 'JSON 隐患统计',
  `dispose_stat` text NULL COMMENT 'JSON 处置统计',
  `content` text NULL COMMENT 'TEXT 报告正文',
  `file_id` bigint NULL DEFAULT 0 COMMENT '报告文件',
  `report_at` datetime NULL COMMENT '生成时间',
  `report_by` varchar(128) NULL COMMENT '生成人',
  `seal_status` varchar(128) NULL COMMENT '盖章状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_plan_id` (`plan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查报告';

DROP TABLE IF EXISTS `ptl_compare`;
CREATE TABLE `ptl_compare` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `channel_id` bigint NULL DEFAULT 0 COMMENT '对比范围',
  `segment_id` bigint NULL DEFAULT 0 COMMENT '对比范围',
  `period_a` varchar(128) NULL COMMENT '对比期次',
  `period_b` varchar(128) NULL COMMENT '对比期次',
  `compare_dim` varchar(128) NULL COMMENT '对比维度',
  `result_json` text NULL COMMENT '对比结果',
  `trend_desc` text NULL COMMENT '趋势说明',
  `file_id` bigint NULL DEFAULT 0 COMMENT '对比图件',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='多期巡查对比';

DROP TABLE IF EXISTS `mob_message`;
CREATE TABLE `mob_message` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `msg_type` varchar(128) NULL COMMENT 'alarm/task/progress/notice/audit',
  `title` varchar(200) NULL COMMENT '消息标题',
  `content` text NULL COMMENT '消息内容',
  `biz_type` varchar(128) NULL COMMENT '业务类型',
  `biz_id` bigint NULL DEFAULT 0 COMMENT '业务主键',
  `level` varchar(128) NULL COMMENT '提示/警告/严重',
  `sender_id` bigint NULL DEFAULT 0 COMMENT '发送人',
  `send_time` datetime NULL COMMENT '发送时间',
  `push_channel` varchar(100) NULL COMMENT '推送渠道',
  `target_scope` varchar(128) NULL COMMENT 'all/org/role/user',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息中心';

DROP TABLE IF EXISTS `mob_checkin`;
CREATE TABLE `mob_checkin` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NULL DEFAULT 0 COMMENT 'user_id',
  `task_id` bigint NULL DEFAULT 0 COMMENT 'task_id',
  `patrol_record_id` bigint NULL DEFAULT 0 COMMENT 'patrol_record_id',
  `checkin_type` varchar(128) NULL COMMENT '类型',
  `checkin_time` datetime NULL COMMENT '打卡时间',
  `lon` decimal(10,7) NULL COMMENT '位置',
  `lat` decimal(10,7) NULL COMMENT '位置',
  `geom` decimal(10,7) NULL COMMENT '位置',
  `address` varchar(128) NULL COMMENT '地址',
  `track_id` bigint NULL DEFAULT 0 COMMENT '轨迹',
  `device_info` varchar(128) NULL COMMENT '设备信息',
  `valid_flag` varchar(2) NULL COMMENT '位置校验是否通过',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='移动端打卡';

DROP TABLE IF EXISTS `mob_offline_sync`;
CREATE TABLE `mob_offline_sync` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NULL DEFAULT 0 COMMENT 'user_id',
  `device_id` bigint NULL DEFAULT 0 COMMENT '设备',
  `data_type` varchar(128) NULL COMMENT '数据类型',
  `local_id` bigint NULL DEFAULT 0 COMMENT '本地标识',
  `record_count` varchar(128) NULL COMMENT '记录数',
  `sync_at` datetime NULL COMMENT '同步时间',
  `sync_status` varchar(128) NULL COMMENT '状态',
  `fail_count` varchar(128) NULL COMMENT '失败数',
  `error_msg` varchar(128) NULL COMMENT '错误信息',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='离线同步日志';

DROP TABLE IF EXISTS `mob_voice`;
CREATE TABLE `mob_voice` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NULL DEFAULT 0 COMMENT 'user_id',
  `biz_type` varchar(128) NULL COMMENT '关联业务',
  `biz_id` bigint NULL DEFAULT 0 COMMENT '关联业务',
  `voice_file_id` bigint NULL DEFAULT 0 COMMENT '语音文件',
  `duration` int NULL DEFAULT 0 COMMENT '时长',
  `transcript` varchar(128) NULL COMMENT '转写文本',
  `asr_status` varchar(128) NULL COMMENT '转写状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='语音记录';

DROP TABLE IF EXISTS `mob_event_report`;
CREATE TABLE `mob_event_report` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NULL DEFAULT 0 COMMENT 'user_id',
  `issue_id` bigint NULL DEFAULT 0 COMMENT 'issue_id',
  `event_type` varchar(128) NULL COMMENT '事件类型',
  `event_desc` text NULL COMMENT '描述',
  `lon` decimal(10,7) NULL COMMENT '位置',
  `lat` decimal(10,7) NULL COMMENT '位置',
  `geom` decimal(10,7) NULL COMMENT '位置',
  `report_time` datetime NULL COMMENT '上报时间',
  `media_ids` varchar(255) NULL COMMENT '影像',
  `voice_id` bigint NULL DEFAULT 0 COMMENT '语音',
  `device_info` varchar(128) NULL COMMENT '设备信息',
  `sync_status` varchar(128) NULL COMMENT '同步状态',
  `auto_classify_result` varchar(128) NULL COMMENT '自动分类结果',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='移动端事件上报';

DROP TABLE IF EXISTS `mob_route_plan`;
CREATE TABLE `mob_route_plan` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NULL DEFAULT 0 COMMENT 'user_id',
  `task_id` bigint NULL DEFAULT 0 COMMENT 'task_id',
  `plan_type` varchar(128) NULL COMMENT '类型',
  `route_id` bigint NULL DEFAULT 0 COMMENT 'route_id',
  `waypoints` text NULL COMMENT 'JSON 路径',
  `distance` decimal(12,3) NULL COMMENT '里程',
  `est_duration` int NULL DEFAULT 0 COMMENT '预计时长',
  `weather_snapshot` text NULL COMMENT '气象快照',
  `tide_window` varchar(128) NULL COMMENT '潮汐窗口',
  `recommend_reason` text NULL COMMENT '推荐理由',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='巡查路径规划';

DROP TABLE IF EXISTS `mob_nearby_search`;
CREATE TABLE `mob_nearby_search` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NULL DEFAULT 0 COMMENT 'user_id',
  `biz_types` varchar(128) NULL COMMENT '检索类型集合',
  `center_lon` decimal(10,7) NULL COMMENT '检索中心',
  `center_lat` decimal(10,7) NULL COMMENT '检索中心',
  `center_geom` decimal(10,7) NULL COMMENT '检索中心',
  `radius` decimal(12,3) NULL COMMENT '检索半径',
  `keyword` varchar(128) NULL COMMENT '关键词',
  `result_count` varchar(128) NULL COMMENT '结果数',
  `search_at` datetime NULL COMMENT '检索时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='周边设施检索';

DROP TABLE IF EXISTS `mob_message_receiver`;
CREATE TABLE `mob_message_receiver` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `msg_id` bigint NULL DEFAULT 0 COMMENT 'msg_id',
  `receiver_id` bigint NULL DEFAULT 0 COMMENT 'receiver_id',
  `read_flag` varchar(2) NULL COMMENT '是否已读',
  `read_at` datetime NULL COMMENT '阅读时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息接收';

DROP TABLE IF EXISTS `rpt_evaluation`;
CREATE TABLE `rpt_evaluation` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '考评周期',
  `org_id` bigint NULL DEFAULT 0 COMMENT '被考评机构',
  `plan_exec_rate` decimal(6,2) NULL COMMENT '计划执行率',
  `task_completion_rate` decimal(6,2) NULL COMMENT '任务完成率',
  `scale_guarantee_rate` decimal(6,2) NULL COMMENT '尺度保证率',
  `hazard_rectify_rate` decimal(6,2) NULL COMMENT '隐患整改率',
  `score` decimal(6,2) NULL COMMENT '综合得分',
  `rank_no` varchar(100) NULL COMMENT '排名',
  `result_level` varchar(128) NULL COMMENT '优秀/良好/合格/不合格',
  `report_file_id` bigint NULL DEFAULT 0 COMMENT '考评报告',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='计划执行考评';

DROP TABLE IF EXISTS `rpt_template`;
CREATE TABLE `rpt_template` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `template_code` decimal(10,7) NULL COMMENT 'template_code',
  `template_name` decimal(10,7) NULL COMMENT '模板名称',
  `report_type` varchar(128) NULL COMMENT '类型',
  `biz_domain` varchar(128) NULL COMMENT '业务域',
  `content_config` text NULL COMMENT 'JSON 内容配置',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='报模板';

DROP TABLE IF EXISTS `rpt_instance`;
CREATE TABLE `rpt_instance` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `template_id` decimal(10,7) NULL COMMENT 'template_id',
  `report_period` varchar(128) NULL COMMENT '报告周期',
  `report_date` date NULL COMMENT '生成日期',
  `org_id` bigint NULL DEFAULT 0 COMMENT '机构',
  `file_id` bigint NULL DEFAULT 0 COMMENT '报表文件',
  `status` varchar(128) NULL COMMENT '状态',
  `generated_by` varchar(128) NULL COMMENT '生成人',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='报实例';

DROP TABLE IF EXISTS `rpt_plan_summary`;
CREATE TABLE `rpt_plan_summary` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '周期',
  `org_id` bigint NULL DEFAULT 0 COMMENT '机构',
  `plan_type` varchar(128) NULL COMMENT '计划类型',
  `plan_count` varchar(128) NULL COMMENT '计划数',
  `total_qty` varchar(128) NULL COMMENT '总工程量',
  `completed_qty` varchar(128) NULL COMMENT '已完成量',
  `resource_summary` text NULL COMMENT 'JSON 资源配置汇总',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='生产计划统计';

DROP TABLE IF EXISTS `rpt_plan_exec`;
CREATE TABLE `rpt_plan_exec` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '周期',
  `org_id` bigint NULL DEFAULT 0 COMMENT '机构',
  `plan_id` bigint NULL DEFAULT 0 COMMENT 'plan_id',
  `plan_completion_rate` decimal(6,2) NULL COMMENT '计划完成率',
  `task_exec_rate` decimal(6,2) NULL COMMENT '任务执行率',
  `timely_dispose_rate` decimal(6,2) NULL COMMENT '及时处置率',
  `overdue_rate` decimal(6,2) NULL COMMENT '逾期率',
  `compare_json` text NULL COMMENT '计划执行对比',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_plan_id` (`plan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='计划执行统计';

DROP TABLE IF EXISTS `rpt_beacon_status`;
CREATE TABLE `rpt_beacon_status` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `stat_date` date NULL COMMENT '统计日期',
  `period_type` varchar(128) NULL COMMENT '周期类型',
  `total_count` varchar(128) NULL COMMENT '航标总数',
  `normal_count` varchar(128) NULL COMMENT '正常数',
  `abnormal_count` varchar(128) NULL COMMENT '异常数',
  `offline_count` varchar(128) NULL COMMENT '离线数',
  `fault_times` int NULL DEFAULT 0 COMMENT '失常次数',
  `recovery_timely_rate` decimal(6,2) NULL COMMENT '恢复及时率',
  `normal_rate` decimal(6,2) NULL COMMENT '正常率',
  `trend_json` text NULL COMMENT '趋势数据',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标运行状态统计';

DROP TABLE IF EXISTS `rpt_beacon_static`;
CREATE TABLE `rpt_beacon_static` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '周期',
  `dimension` varchar(128) NULL COMMENT '维度',
  `dimension_value` varchar(128) NULL COMMENT '维度值',
  `count` int NULL DEFAULT 0 COMMENT '数量',
  `ratio` decimal(6,2) NULL COMMENT '占比',
  `structure_json` text NULL COMMENT '结构分析',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标静态信息统计';

DROP TABLE IF EXISTS `rpt_beacon_change`;
CREATE TABLE `rpt_beacon_change` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '周期',
  `org_id` bigint NULL DEFAULT 0 COMMENT '机构',
  `change_type` varchar(128) NULL COMMENT '异动类型',
  `count` int NULL DEFAULT 0 COMMENT '数量',
  `detail_json` text NULL COMMENT '明细',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标异动统计';

DROP TABLE IF EXISTS `rpt_beacon_material`;
CREATE TABLE `rpt_beacon_material` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '周期',
  `material_id` bigint NULL DEFAULT 0 COMMENT 'material_id',
  `consume_qty` varchar(128) NULL COMMENT '消耗量',
  `replace_freq` varchar(128) NULL COMMENT '更换频次',
  `use_efficiency` decimal(6,2) NULL COMMENT '使用效率',
  `stock_change` varchar(128) NULL COMMENT '库存变化',
  `trend_json` text NULL COMMENT '趋势',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航标器材使用统计';

DROP TABLE IF EXISTS `rpt_terminal_online`;
CREATE TABLE `rpt_terminal_online` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '周期',
  `terminal_id` bigint NULL DEFAULT 0 COMMENT '终端',
  `terminal_group` varchar(128) NULL COMMENT '终端分组',
  `total_count` varchar(128) NULL COMMENT '总数',
  `online_count` varchar(128) NULL COMMENT '在线数',
  `offline_count` varchar(128) NULL COMMENT '离线数',
  `fault_count` varchar(128) NULL COMMENT '故障数',
  `online_rate` decimal(6,2) NULL COMMENT '在线率',
  `comm_qualified_rate` decimal(6,2) NULL COMMENT '通信合格率',
  `data_integrity_rate` decimal(6,2) NULL COMMENT '数据完好率',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_terminal_id` (`terminal_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='终端在线状态统计';

DROP TABLE IF EXISTS `rpt_hydro_series`;
CREATE TABLE `rpt_hydro_series` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '周期',
  `station_id` bigint NULL DEFAULT 0 COMMENT 'station_id',
  `metric_code` varchar(128) NULL COMMENT '要素',
  `max_value` varchar(128) NULL COMMENT '极值与均值',
  `min_value` varchar(128) NULL COMMENT '极值与均值',
  `avg_value` varchar(128) NULL COMMENT '极值与均值',
  `trend` varchar(128) NULL COMMENT '趋势',
  `cycle_desc` text NULL COMMENT '周期分析',
  `series_json` text NULL COMMENT '时序序列',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='水文气象时序统计';

DROP TABLE IF EXISTS `rpt_ship_performance`;
CREATE TABLE `rpt_ship_performance` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '周期',
  `ship_id` bigint NULL DEFAULT 0 COMMENT 'ship_id',
  `attendance_rate` decimal(6,2) NULL COMMENT '出勤率',
  `work_hours` int NULL DEFAULT 0 COMMENT '作业时长',
  `efficiency` decimal(6,2) NULL COMMENT '作业效率',
  `energy_level` varchar(128) NULL COMMENT '能耗水平',
  `maint_cost` decimal(14,2) NULL COMMENT '维保成本',
  `task_completion_rate` decimal(6,2) NULL COMMENT '任务完成率',
  `score` varchar(128) NULL COMMENT '绩效得分',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='船舶运营绩效';

DROP TABLE IF EXISTS `rpt_metric_anomaly`;
CREATE TABLE `rpt_metric_anomaly` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `report_type` varchar(128) NULL COMMENT '报表类型',
  `report_instance_id` bigint NULL DEFAULT 0 COMMENT 'report_instance_id',
  `metric_name` varchar(128) NULL COMMENT '指标',
  `metric_value` varchar(128) NULL COMMENT '指标值',
  `normal_range` varchar(128) NULL COMMENT '正常范围',
  `anomaly_type` varchar(128) NULL COMMENT '类型',
  `cause_analysis` text NULL COMMENT '成因解读',
  `impact_analysis` text NULL COMMENT '影响分析',
  `suggest` text NULL COMMENT '建议',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='报异常指标解读';

DROP TABLE IF EXISTS `rpt_smart_suggest`;
CREATE TABLE `rpt_smart_suggest` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `suggest_type` text NULL COMMENT '类型',
  `basis` varchar(128) NULL COMMENT '依据',
  `content` text NULL COMMENT '建议内容',
  `confidence` varchar(128) NULL COMMENT '置信度',
  `adopted_flag` varchar(2) NULL COMMENT '是否采纳',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='智能编制建议';

DROP TABLE IF EXISTS `pub_scale_data`;
CREATE TABLE `pub_scale_data` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `catalog_id` bigint NULL DEFAULT 0 COMMENT '所属数据目录',
  `segment_id` bigint NULL DEFAULT 0 COMMENT '所属航段',
  `scale_type` varchar(128) NULL COMMENT 'plan/actual/forecast',
  `depth` decimal(8,2) NULL COMMENT '水深',
  `width` decimal(8,2) NULL COMMENT '宽度',
  `bend_radius` decimal(10,2) NULL COMMENT '弯曲半径',
  `obstacle` text NULL COMMENT '障碍物说明',
  `limit_condition` text NULL COMMENT '限制条件',
  `valid_from` datetime NULL COMMENT '有效时段',
  `valid_to` datetime NULL COMMENT '有效时段',
  `data_source` varchar(128) NULL COMMENT 'auto/system/manual',
  `audit_status` varchar(128) NULL COMMENT '待审核/已审核/退回',
  `publish_status` varchar(128) NULL COMMENT '未发布/已发布/已下线',
  `data_version` varchar(20) NULL COMMENT '数据版本',
  `editor_id` bigint NULL DEFAULT 0 COMMENT '编辑人',
  `edit_at` datetime NULL COMMENT '编辑时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='养护尺度数据';

DROP TABLE IF EXISTS `pub_data_catalog`;
CREATE TABLE `pub_data_catalog` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `catalog_code` varchar(128) NULL COMMENT 'catalog_code',
  `catalog_name` varchar(128) NULL COMMENT '目录名称',
  `category_code` varchar(128) NULL COMMENT '分类编码',
  `data_type` varchar(128) NULL COMMENT '数据类型',
  `owner_org_id` bigint NULL DEFAULT 0 COMMENT '数据责任机构',
  `meta_json` text NULL COMMENT 'JSON 元数据',
  `update_cycle` varchar(128) NULL COMMENT '更新周期',
  `publish_status` varchar(128) NULL COMMENT '发布状态',
  `security_level` varchar(128) NULL COMMENT '密级',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='尺度数据资源目录';

DROP TABLE IF EXISTS `pub_edit_log`;
CREATE TABLE `pub_edit_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `scale_id` bigint NULL DEFAULT 0 COMMENT 'scale_id',
  `edit_type` varchar(128) NULL COMMENT '类型',
  `before_snapshot` text NULL COMMENT 'JSON',
  `after_snapshot` text NULL COMMENT 'JSON',
  `editor_id` bigint NULL DEFAULT 0 COMMENT '编辑人',
  `edit_at` datetime NULL COMMENT '编辑时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='尺度数据编辑日志';

DROP TABLE IF EXISTS `pub_update_policy`;
CREATE TABLE `pub_update_policy` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `catalog_id` bigint NULL DEFAULT 0 COMMENT 'catalog_id',
  `data_type` varchar(128) NULL COMMENT '数据类型',
  `update_freq` decimal(6,2) NULL COMMENT '更新频率',
  `update_mode` varchar(128) NULL COMMENT '方式',
  `source_system` varchar(128) NULL COMMENT '来源系统',
  `enabled` varchar(2) NULL COMMENT '是否启用',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据更新策略';

DROP TABLE IF EXISTS `pub_release`;
CREATE TABLE `pub_release` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `release_no` varchar(128) NULL COMMENT 'release_no',
  `release_type` varchar(128) NULL COMMENT '类型',
  `scale_ids` varchar(255) NULL COMMENT '发布数据集合',
  `period` varchar(128) NULL COMMENT '发布周期',
  `channel_ids` varchar(255) NULL COMMENT '发布渠道',
  `release_title` varchar(128) NULL COMMENT '发布标题',
  `content` text NULL COMMENT '发布内容',
  `approval_instance_id` bigint NULL DEFAULT 0 COMMENT '审批实例',
  `release_at` datetime NULL COMMENT '发布时间',
  `releaser_id` bigint NULL DEFAULT 0 COMMENT '发布人',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='尺度发布记录';

DROP TABLE IF EXISTS `pub_channel`;
CREATE TABLE `pub_channel` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `channel_code` varchar(128) NULL COMMENT '渠道编码',
  `channel_name` varchar(128) NULL COMMENT '渠道名称',
  `channel_type` varchar(128) NULL COMMENT '渠道类型',
  `endpoint` varchar(128) NULL COMMENT '接口地址',
  `auth_config` text NULL COMMENT 'JSON 鉴权配置',
  `enabled` varchar(2) NULL COMMENT '是否启用',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='发布渠道配置';

DROP TABLE IF EXISTS `pub_push_log`;
CREATE TABLE `pub_push_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `release_id` bigint NULL DEFAULT 0 COMMENT 'release_id',
  `channel_id` bigint NULL DEFAULT 0 COMMENT 'channel_id',
  `target` varchar(128) NULL COMMENT '推送对象',
  `payload` text NULL COMMENT 'JSON 报文',
  `push_at` datetime NULL COMMENT '推送时间',
  `result` varchar(128) NULL COMMENT '结果',
  `response` varchar(128) NULL COMMENT '响应',
  `retry_count` int NULL DEFAULT 0 COMMENT '重试次数',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='渠道推送日志';

DROP TABLE IF EXISTS `pub_scale_alarm`;
CREATE TABLE `pub_scale_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `scale_id` bigint NULL DEFAULT 0 COMMENT 'scale_id',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `alarm_type` varchar(128) NULL COMMENT '类型',
  `alarm_value` varchar(128) NULL COMMENT '实测值',
  `threshold_value` varchar(128) NULL COMMENT '阈值',
  `notify_targets` varchar(128) NULL COMMENT '通知人员',
  `notify_channel` varchar(128) NULL COMMENT '通知方式',
  `notify_at` datetime NULL COMMENT '通知时间',
  `alm_alarm_id` bigint NULL DEFAULT 0 COMMENT 'alm_alarm_id',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='发布尺度报警';

DROP TABLE IF EXISTS `pub_external_sync`;
CREATE TABLE `pub_external_sync` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `target_system` decimal(10,7) NULL COMMENT '目标系统',
  `data_type` varchar(128) NULL COMMENT '数据类型',
  `batch_no` varchar(128) NULL COMMENT '批次号',
  `data_count` varchar(128) NULL COMMENT '数据量',
  `sync_at` datetime NULL COMMENT '同步时间',
  `result` varchar(128) NULL COMMENT '结果',
  `receipt_no` varchar(128) NULL COMMENT '回执编号',
  `error_msg` varchar(128) NULL COMMENT '错误信息',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='外部平台汇聚';

DROP TABLE IF EXISTS `enav_feature`;
CREATE TABLE `enav_feature` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `chart_id` bigint NULL DEFAULT 0 COMMENT '所属海图版本',
  `feature_code` varchar(128) NULL COMMENT 'CJ-52 要素编码',
  `feature_type` varchar(128) NULL COMMENT '航道线/航标/泊位/禁航区/水深点/岸线',
  `feature_name` varchar(200) NULL COMMENT '要素名称',
  `attributes` text NULL COMMENT '要素属性集',
  `geom` varchar(100) NULL COMMENT '空间几何',
  `layer_code` varchar(128) NULL COMMENT '所属图层编码',
  `biz_table` varchar(128) NULL COMMENT '关联业务表',
  `biz_id` bigint NULL DEFAULT 0 COMMENT '关联业务主键',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航道空间要素';

DROP TABLE IF EXISTS `enav_chart`;
CREATE TABLE `enav_chart` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `chart_code` varchar(128) NULL COMMENT 'chart_code',
  `chart_name` varchar(128) NULL COMMENT '海图名称',
  `chart_format` varchar(128) NULL COMMENT '格式',
  `chart_scale` decimal(6,2) NULL COMMENT '比例尺',
  `chart_version` varchar(128) NULL COMMENT '版本',
  `publish_date` date NULL COMMENT '发布日期',
  `bbox` varchar(128) NULL COMMENT '范围',
  `file_id` bigint NULL DEFAULT 0 COMMENT '数据文件',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='电子航道图数据';

DROP TABLE IF EXISTS `enav_render_rule`;
CREATE TABLE `enav_render_rule` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `feature_code` varchar(128) NULL COMMENT '要素编码',
  `render_standard` varchar(128) NULL COMMENT '渲染标准',
  `symbol_config` text NULL COMMENT 'JSON 符号配置',
  `label_config` text NULL COMMENT 'JSON 注记配置',
  `min_zoom` int NULL DEFAULT 0 COMMENT '显示层级',
  `max_zoom` int NULL DEFAULT 0 COMMENT '显示层级',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='要素渲染规则';

DROP TABLE IF EXISTS `viz_scene`;
CREATE TABLE `viz_scene` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `scene_name` varchar(128) NULL COMMENT '场景名称',
  `scene_type` varchar(128) NULL COMMENT '类型',
  `layout_config` text NULL COMMENT 'JSON 布局',
  `org_id` bigint NULL DEFAULT 0 COMMENT '机构',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='可视化场景';

DROP TABLE IF EXISTS `viz_layer`;
CREATE TABLE `viz_layer` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `scene_id` bigint NULL DEFAULT 0 COMMENT 'scene_id',
  `layer_name` varchar(128) NULL COMMENT '图层名称',
  `layer_type` varchar(128) NULL COMMENT '类型',
  `data_source` varchar(128) NULL COMMENT '数据源',
  `style_config` text NULL COMMENT 'JSON 样式',
  `z_index` int NULL DEFAULT 0 COMMENT '层级',
  `default_visible` varchar(128) NULL COMMENT '默认显示',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='可视化图层';

DROP TABLE IF EXISTS `viz_query_log`;
CREATE TABLE `viz_query_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NULL DEFAULT 0 COMMENT 'user_id',
  `query_type` varchar(128) NULL COMMENT '类型',
  `params` text NULL COMMENT 'JSON 查询条件',
  `result_count` varchar(128) NULL COMMENT '结果数',
  `query_at` datetime NULL COMMENT '查询时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='空间查询日志';

DROP TABLE IF EXISTS `viz_compare`;
CREATE TABLE `viz_compare` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `compare_type` varchar(128) NULL COMMENT '类型',
  `period_a` varchar(128) NULL COMMENT '对比期',
  `period_b` varchar(128) NULL COMMENT '对比期',
  `result_json` text NULL COMMENT '对比结果',
  `geom_area` text NULL COMMENT '分析范围',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='历年变化对比';

DROP TABLE IF EXISTS `viz_metric_panel`;
CREATE TABLE `viz_metric_panel` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `scene_id` bigint NULL DEFAULT 0 COMMENT 'scene_id',
  `panel_name` varchar(128) NULL COMMENT '面板名称',
  `metric_codes` varchar(128) NULL COMMENT '指标集合',
  `chart_type` varchar(128) NULL COMMENT '图表类型',
  `config` text NULL COMMENT 'JSON 配置',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='专题指标面板';

DROP TABLE IF EXISTS `sil_survey_task`;
CREATE TABLE `sil_survey_task` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_no` varchar(128) NULL COMMENT '任务编号',
  `task_name` varchar(128) NULL COMMENT '任务名称',
  `task_type` varchar(128) NULL COMMENT 'hydro_survey/depth_survey/sediment_surve',
  `channel_id` bigint NULL DEFAULT 0 COMMENT '航道',
  `segment_ids` varchar(200) NULL COMMENT '涉及航段',
  `plan_start` date NULL COMMENT '计划工期',
  `plan_end` date NULL COMMENT '计划工期',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '作业船舶',
  `device_ids` varchar(200) NULL COMMENT '测量设备',
  `leader_id` bigint NULL DEFAULT 0 COMMENT '负责人',
  `progress` decimal(6,2) NULL COMMENT '执行进度',
  `status` varchar(128) NULL COMMENT 'planned/doing/done/archived',
  `archive_status` varchar(128) NULL COMMENT '未归档/已归档',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='水文测量任务';

DROP TABLE IF EXISTS `sil_forecast_result`;
CREATE TABLE `sil_forecast_result` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_id` bigint NULL DEFAULT 0 COMMENT '预报任务',
  `segment_id` bigint NULL DEFAULT 0 COMMENT '航段',
  `forecast_date` date NULL COMMENT '预报日期',
  `forecast_type` varchar(128) NULL COMMENT 'short/long/depth',
  `silt_thickness` decimal(8,2) NULL COMMENT '预报淤积厚度',
  `silt_range` decimal(12,2) NULL COMMENT '预报淤积范围',
  `direction` varchar(50) NULL COMMENT '发展方向',
  `forecast_depth` decimal(8,2) NULL COMMENT '预报水深',
  `confidence` decimal(5,2) NULL COMMENT '置信度',
  `data_version` varchar(20) NULL COMMENT '结果版本',
  `geom` varchar(100) NULL COMMENT '预报淤积区',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='淤积预报结果';

DROP TABLE IF EXISTS `sil_device`;
CREATE TABLE `sil_device` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `device_code` varchar(128) NULL COMMENT 'device_code',
  `device_name` varchar(128) NULL COMMENT '设备名称',
  `device_type` varchar(128) NULL COMMENT '类型',
  `model` varchar(128) NULL COMMENT '型号',
  `sn` varchar(128) NULL COMMENT '序列号',
  `install_position` varchar(128) NULL COMMENT '安装位置',
  `lon` decimal(10,7) NULL COMMENT '坐标',
  `lat` decimal(10,7) NULL COMMENT '坐标',
  `geom` decimal(10,7) NULL COMMENT '坐标',
  `channel_id` bigint NULL DEFAULT 0 COMMENT '关联航道航段',
  `segment_id` bigint NULL DEFAULT 0 COMMENT '关联航道航段',
  `use_date` datetime NULL COMMENT '投用时间',
  `run_status` varchar(128) NULL COMMENT '运行状态',
  `maint_org_id` bigint NULL DEFAULT 0 COMMENT '维护单位',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='回淤监测终端';

DROP TABLE IF EXISTS `sil_device_maint`;
CREATE TABLE `sil_device_maint` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `device_id` bigint NULL DEFAULT 0 COMMENT 'device_id',
  `maint_type` varchar(128) NULL COMMENT '类型',
  `maint_date` date NULL COMMENT '维护日期',
  `fault_desc` text NULL COMMENT '故障描述',
  `handle_desc` text NULL COMMENT '处理说明',
  `operator` varchar(128) NULL COMMENT '维护人',
  `next_date` varchar(128) NULL COMMENT '下次维护',
  `attachment_ids` varchar(255) NULL COMMENT '附件',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='回淤终端运维';

DROP TABLE IF EXISTS `sil_monitor_data`;
CREATE TABLE `sil_monitor_data` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `device_id` bigint NULL DEFAULT 0 COMMENT 'device_id',
  `station_id` bigint NULL DEFAULT 0 COMMENT '关联监测站',
  `metric_code` varchar(128) NULL COMMENT '要素',
  `obs_time` datetime NULL COMMENT '观测时间',
  `value` varchar(128) NULL COMMENT '观测值',
  `lon` decimal(10,7) NULL COMMENT '位置',
  `lat` decimal(10,7) NULL COMMENT '位置',
  `quality_flag` varchar(128) NULL COMMENT '质量标记',
  `data_source` varchar(128) NULL COMMENT '来源',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='回淤监测感知数据';

DROP TABLE IF EXISTS `sil_data_quality`;
CREATE TABLE `sil_data_quality` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `data_id` bigint NULL DEFAULT 0 COMMENT 'data_id',
  `source_batch` varchar(128) NULL COMMENT '来源批次',
  `issue_type` varchar(128) NULL COMMENT '类型',
  `description` text NULL COMMENT '描述',
  `diagnose_result` varchar(128) NULL COMMENT '诊断结果',
  `handle_method` varchar(128) NULL COMMENT '处理方式',
  `handle_result` varchar(128) NULL COMMENT '处理结果',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='回淤数据质控';

DROP TABLE IF EXISTS `sil_multisource`;
CREATE TABLE `sil_multisource` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `data_type` varchar(128) NULL COMMENT '类型',
  `source_system` varchar(128) NULL COMMENT '来源系统',
  `survey_task_id` bigint NULL DEFAULT 0 COMMENT 'survey_task_id',
  `survey_date` date NULL COMMENT '测量日期',
  `spatial_ref` varchar(128) NULL COMMENT '空间基准',
  `point_count` varchar(128) NULL COMMENT '点数',
  `file_id` bigint NULL DEFAULT 0 COMMENT '数据文件',
  `align_status` varchar(128) NULL COMMENT '对齐状态',
  `quality_status` varchar(128) NULL COMMENT '质量状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='多源测量数据汇聚';

DROP TABLE IF EXISTS `sil_depth_compare`;
CREATE TABLE `sil_depth_compare` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `survey_a_id` bigint NULL DEFAULT 0 COMMENT '对比期次',
  `survey_b_id` bigint NULL DEFAULT 0 COMMENT '对比期次',
  `compare_type` varchar(128) NULL COMMENT '对比类型',
  `silt_thickness_avg` decimal(12,3) NULL COMMENT '淤积厚度',
  `silt_thickness_max` decimal(12,3) NULL COMMENT '淤积厚度',
  `scour_depth` decimal(12,3) NULL COMMENT '冲刷强度',
  `change_area` decimal(12,3) NULL COMMENT '变化面积',
  `change_trend` varchar(128) NULL COMMENT '变化趋势',
  `result_file_id` bigint NULL DEFAULT 0 COMMENT '成果文件',
  `geom` decimal(10,7) NULL COMMENT 'GEO_POLY 变化区域',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='水深变化对比';

DROP TABLE IF EXISTS `sil_terrain_model`;
CREATE TABLE `sil_terrain_model` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `model_type` varchar(128) NULL COMMENT '类型',
  `survey_ids` varchar(255) NULL COMMENT '数据来源',
  `resolution` decimal(6,2) NULL COMMENT '分辨率',
  `file_id` bigint NULL DEFAULT 0 COMMENT '成果文件',
  `build_date` date NULL COMMENT '构建日期',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='水下地形重构';

DROP TABLE IF EXISTS `sil_feature`;
CREATE TABLE `sil_feature` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `survey_period` varchar(128) NULL COMMENT '数据期次',
  `silt_thickness` decimal(12,3) NULL COMMENT '淤积厚度',
  `silt_area` decimal(12,3) NULL COMMENT '淤积面积',
  `silt_volume` decimal(12,3) NULL COMMENT '淤积体积',
  `intensity_level` varchar(128) NULL COMMENT '强度等级',
  `gravity_lon` decimal(10,7) NULL COMMENT '淤积重心',
  `gravity_lat` decimal(10,7) NULL COMMENT '淤积重心',
  `high_freq_area` decimal(12,3) NULL COMMENT '高发区域',
  `trend_desc` text NULL COMMENT '发展趋势',
  `geom` decimal(10,7) NULL COMMENT 'GEO_POLY 淤积分布',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='淤积特征提取';

DROP TABLE IF EXISTS `sil_model`;
CREATE TABLE `sil_model` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `model_name` varchar(128) NULL COMMENT '模型名称',
  `model_type` varchar(128) NULL COMMENT '类型',
  `model_version` varchar(128) NULL COMMENT '版本',
  `algorithm_desc` text NULL COMMENT '算法说明',
  `input_params` text NULL COMMENT 'JSON 输入参数',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='回淤分析模型';

DROP TABLE IF EXISTS `sil_model_param`;
CREATE TABLE `sil_model_param` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `model_id` bigint NULL DEFAULT 0 COMMENT 'model_id',
  `param_name` varchar(128) NULL COMMENT '参数名',
  `param_value` varchar(128) NULL COMMENT '参数值',
  `unit` varchar(128) NULL COMMENT '单位',
  `calib_period` decimal(6,2) NULL COMMENT '率定周期',
  `calib_by` decimal(6,2) NULL COMMENT '率定人',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模型率定参数';

DROP TABLE IF EXISTS `sil_model_validation`;
CREATE TABLE `sil_model_validation` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `model_id` bigint NULL DEFAULT 0 COMMENT 'model_id',
  `validate_period` varchar(128) NULL COMMENT '验证期',
  `observed_ref` varchar(128) NULL COMMENT '实测数据来源',
  `mae` varchar(128) NULL COMMENT '平均绝对误差',
  `rmse` varchar(128) NULL COMMENT '均方根误差',
  `accuracy` varchar(128) NULL COMMENT '精度',
  `conclusion` text NULL COMMENT '验证结论',
  `validate_at` datetime NULL COMMENT '验证时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模型验证';

DROP TABLE IF EXISTS `sil_forecast_task`;
CREATE TABLE `sil_forecast_task` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_no` varchar(128) NULL COMMENT 'task_no',
  `model_id` bigint NULL DEFAULT 0 COMMENT 'model_id',
  `forecast_type` decimal(10,7) NULL COMMENT '类型',
  `forecast_range` varchar(128) NULL COMMENT '预报时效',
  `start_date` varchar(128) NULL COMMENT '预报期',
  `end_date` varchar(128) NULL COMMENT '预报期',
  `segment_ids` varchar(255) NULL COMMENT '预报航段',
  `input_data_ref` varchar(128) NULL COMMENT '输入数据批次',
  `run_status` varchar(128) NULL COMMENT '运行状态',
  `run_at` datetime NULL COMMENT '运行时间',
  `operator` varchar(128) NULL COMMENT '操作人',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='淤积预报任务';

DROP TABLE IF EXISTS `sil_period_stat`;
CREATE TABLE `sil_period_stat` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period_type` varchar(128) NULL COMMENT '周期类型',
  `period` varchar(128) NULL COMMENT '周期',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `silt_volume` decimal(12,3) NULL COMMENT '淤积量',
  `silt_rate` decimal(6,2) NULL COMMENT '淤积速率',
  `accum_thickness` decimal(12,3) NULL COMMENT '累积厚度',
  `rule_desc` text NULL COMMENT '规律描述',
  `trend_json` text NULL COMMENT '趋势序列',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='周期性淤积统计';

DROP TABLE IF EXISTS `sil_depth_forecast`;
CREATE TABLE `sil_depth_forecast` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_id` bigint NULL DEFAULT 0 COMMENT 'task_id',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `forecast_date` date NULL COMMENT '预报日期',
  `water_level` varchar(128) NULL COMMENT '水位',
  `tide` varchar(128) NULL COMMENT '潮汐',
  `weather` varchar(128) NULL COMMENT '气象条件',
  `forecast_depth` decimal(12,3) NULL COMMENT '预报水深',
  `navigable_depth` decimal(12,3) NULL COMMENT '可通航水深',
  `condition_desc` text NULL COMMENT '通航条件',
  `geom` decimal(10,7) NULL COMMENT 'GEO_POLY 预报分布',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='航道水深预报';

DROP TABLE IF EXISTS `sil_threshold`;
CREATE TABLE `sil_threshold` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `channel_level` varchar(128) NULL COMMENT '航道等级',
  `threshold_type` varchar(128) NULL COMMENT '类型',
  `level` varchar(128) NULL COMMENT '等级',
  `threshold_value` varchar(128) NULL COMMENT '阈值',
  `effective_from` varchar(128) NULL COMMENT '有效期',
  `effective_to` varchar(128) NULL COMMENT '有效期',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='淤积预警阈值';

DROP TABLE IF EXISTS `sil_alarm`;
CREATE TABLE `sil_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `alm_alarm_id` bigint NULL DEFAULT 0 COMMENT 'alm_alarm_id',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `alarm_type` varchar(128) NULL COMMENT '类型',
  `alarm_level` varchar(128) NULL COMMENT '等级',
  `threshold_id` bigint NULL DEFAULT 0 COMMENT 'threshold_id',
  `forecast_result_id` bigint NULL DEFAULT 0 COMMENT 'forecast_result_id',
  `alarm_value` varchar(128) NULL COMMENT '触发值',
  `threshold_value` varchar(128) NULL COMMENT '阈值',
  `alarm_time` datetime NULL COMMENT '预警时间',
  `affected_length` decimal(12,3) NULL COMMENT '影响长度',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='淤积预警';

DROP TABLE IF EXISTS `sil_impact`;
CREATE TABLE `sil_impact` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `alarm_id` bigint NULL DEFAULT 0 COMMENT 'alarm_id',
  `segment_ids` varchar(255) NULL COMMENT '影响航段',
  `nav_risk` varchar(128) NULL COMMENT '通航风险',
  `restricted_ship_types` varchar(128) NULL COMMENT '受限船型',
  `affected_area` decimal(12,3) NULL COMMENT '影响范围',
  `risk_level` varchar(128) NULL COMMENT '风险等级',
  `description` text NULL COMMENT '说明',
  `geom` decimal(10,7) NULL COMMENT 'GEO_POLY',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='淤积影响范围';

DROP TABLE IF EXISTS `sil_forecast_compare`;
CREATE TABLE `sil_forecast_compare` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `forecast_result_id` bigint NULL DEFAULT 0 COMMENT 'forecast_result_id',
  `observed_survey_id` bigint NULL DEFAULT 0 COMMENT '实测数据',
  `forecast_value` varchar(128) NULL COMMENT '预报值',
  `actual_value` varchar(128) NULL COMMENT '实测值',
  `error_value` varchar(128) NULL COMMENT '误差',
  `error_rate` decimal(6,2) NULL COMMENT '误差率',
  `compare_at` datetime NULL COMMENT '对比时间',
  `optimize_suggest` text NULL COMMENT '参数优化建议',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预报实测对比';

DROP TABLE IF EXISTS `sil_alarm_disposal`;
CREATE TABLE `sil_alarm_disposal` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `alarm_id` bigint NULL DEFAULT 0 COMMENT 'alarm_id',
  `receiver_id` bigint NULL DEFAULT 0 COMMENT '接收人',
  `receive_at` datetime NULL COMMENT '接收时间',
  `handle_at` datetime NULL COMMENT '处置时间',
  `measure` text NULL COMMENT '处理措施',
  `review_result` varchar(128) NULL COMMENT '复核结果',
  `review_by` varchar(128) NULL COMMENT '复核人',
  `close_status` varchar(128) NULL COMMENT '销号状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='淤积预警处置';

DROP TABLE IF EXISTS `sil_archive`;
CREATE TABLE `sil_archive` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `result_type` varchar(128) NULL COMMENT '类型',
  `task_id` bigint NULL DEFAULT 0 COMMENT 'task_id',
  `report_id` bigint NULL DEFAULT 0 COMMENT '关联报告',
  `data_version` varchar(128) NULL COMMENT '版本',
  `archive_at` datetime NULL COMMENT '归档时间',
  `archiver_id` bigint NULL DEFAULT 0 COMMENT '归档人',
  `retention` varchar(128) NULL COMMENT '保存期限',
  `file_id` bigint NULL DEFAULT 0 COMMENT '成果文件',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预报成果归档';

DROP TABLE IF EXISTS `sil_maint_timing`;
CREATE TABLE `sil_maint_timing` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `silt_trend` varchar(128) NULL COMMENT '淤积趋势',
  `weather_window` varchar(128) NULL COMMENT '气象窗口',
  `tide_window` varchar(128) NULL COMMENT '潮汐窗口',
  `nav_pressure` varchar(128) NULL COMMENT '通航压力',
  `recommend_start` varchar(128) NULL COMMENT '推荐时段',
  `recommend_end` varchar(128) NULL COMMENT '推荐时段',
  `reason` text NULL COMMENT '推荐理由',
  `score` varchar(128) NULL COMMENT '推荐分值',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='养护时机推荐';

DROP TABLE IF EXISTS `sil_dredge_priority`;
CREATE TABLE `sil_dredge_priority` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `risk_level` varchar(128) NULL COMMENT '风险等级',
  `obstruction_degree` varchar(128) NULL COMMENT '碍航程度',
  `nav_density` varchar(128) NULL COMMENT '通航密度',
  `urgency` varchar(128) NULL COMMENT '紧急程度',
  `priority_score` varchar(128) NULL COMMENT '优先级得分',
  `rank_no` int NULL DEFAULT 0 COMMENT '排序',
  `period` varchar(128) NULL COMMENT '周期',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='疏浚优先级';

DROP TABLE IF EXISTS `sil_dredge_volume`;
CREATE TABLE `sil_dredge_volume` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `priority_id` bigint NULL DEFAULT 0 COMMENT 'priority_id',
  `silt_area` decimal(12,3) NULL COMMENT '疏浚面积',
  `avg_thickness` decimal(12,3) NULL COMMENT '平均厚度',
  `dredge_volume` decimal(12,3) NULL COMMENT '疏浚方量',
  `work_zone` varchar(128) NULL COMMENT '作业区段',
  `calc_method` varchar(128) NULL COMMENT '计算方式',
  `list_json` text NULL COMMENT '工程量清单',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='疏浚工程量';

DROP TABLE IF EXISTS `sil_maint_scheme`;
CREATE TABLE `sil_maint_scheme` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `forecast_ref` varchar(128) NULL COMMENT '预报依据',
  `maint_content` text NULL COMMENT '养护内容',
  `work_method` varchar(128) NULL COMMENT '作业方式',
  `resource_config` text NULL COMMENT 'JSON 资源配置',
  `schedule` varchar(128) NULL COMMENT '工期安排',
  `cost_estimate` decimal(14,2) NULL COMMENT '费用估算',
  `data_version` varchar(128) NULL COMMENT '版本',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='养护方案建议';

DROP TABLE IF EXISTS `sil_multi_period`;
CREATE TABLE `sil_multi_period` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `periods` varchar(128) NULL COMMENT '对比期次集合',
  `distribution_diff` varchar(128) NULL COMMENT '分布差异',
  `thickness_diff` decimal(12,3) NULL COMMENT '厚度差异',
  `change_volume` decimal(12,3) NULL COMMENT '变化量',
  `governance_effect` varchar(128) NULL COMMENT '治理效果',
  `chart_file_id` bigint NULL DEFAULT 0 COMMENT '对比图件',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='多期淤积对比';

DROP TABLE IF EXISTS `sil_capacity`;
CREATE TABLE `sil_capacity` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '周期',
  `region_code` varchar(128) NULL COMMENT '区域',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `forecast_ref` varchar(128) NULL COMMENT '预报依据',
  `scale_standard_id` bigint NULL DEFAULT 0 COMMENT 'scale_standard_id',
  `guarantee_rate` decimal(6,2) NULL COMMENT '达标率',
  `assess_level` varchar(128) NULL COMMENT '保障水平',
  `risk_points` varchar(128) NULL COMMENT '风险点',
  `report_file_id` bigint NULL DEFAULT 0 COMMENT '评估报告',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='尺度保障能力评估';

DROP TABLE IF EXISTS `sil_resource`;
CREATE TABLE `sil_resource` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `task_id` bigint NULL DEFAULT 0 COMMENT 'task_id',
  `segment_id` bigint NULL DEFAULT 0 COMMENT 'segment_id',
  `ship_config` text NULL COMMENT 'JSON 船舶配置',
  `person_config` text NULL COMMENT 'JSON 人员配置',
  `material_config` text NULL COMMENT 'JSON 物资配置',
  `basis` varchar(128) NULL COMMENT '依据',
  `cost_estimate` decimal(14,2) NULL COMMENT '费用估算',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='养护资源配置建议';

DROP TABLE IF EXISTS `sil_typhoon`;
CREATE TABLE `sil_typhoon` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `typhoon_name` varchar(128) NULL COMMENT '台风名称',
  `typhoon_no` varchar(128) NULL COMMENT '台风编号',
  `before_survey_id` bigint NULL DEFAULT 0 COMMENT '台风前测量',
  `after_survey_id` bigint NULL DEFAULT 0 COMMENT '台风后测量',
  `silt_increment` varchar(128) NULL COMMENT '淤积增量',
  `obstruction_desc` text NULL COMMENT '碍航情况',
  `resume_condition` varchar(128) NULL COMMENT '复航条件',
  `assess_at` datetime NULL COMMENT '评估时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='台风后淤积评估';

DROP TABLE IF EXISTS `sil_cost_benefit`;
CREATE TABLE `sil_cost_benefit` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(128) NULL COMMENT '周期',
  `project_id` bigint NULL DEFAULT 0 COMMENT '关联养护工程',
  `maint_cost` decimal(14,2) NULL COMMENT '养护成本',
  `saved_days` varchar(128) NULL COMMENT '节约工期',
  `efficiency_gain` decimal(6,2) NULL COMMENT '效率提升',
  `reduced_dredge_volume` decimal(12,3) NULL COMMENT '减少疏浚量',
  `benefit_amount` decimal(14,2) NULL COMMENT '效益金额',
  `report_file_id` bigint NULL DEFAULT 0 COMMENT '评估报告',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`),
  KEY `idx_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='降本增效评估';

DROP TABLE IF EXISTS `sil_decision_report`;
CREATE TABLE `sil_decision_report` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `report_type` varchar(128) NULL COMMENT '类型',
  `period` varchar(128) NULL COMMENT '周期',
  `segment_ids` varchar(255) NULL COMMENT '涉及航段',
  `content` text NULL COMMENT 'TEXT 报告正文',
  `chart_ids` varchar(255) NULL COMMENT '图表集合',
  `map_config` text NULL COMMENT 'JSON 一张图配置',
  `file_id` bigint NULL DEFAULT 0 COMMENT '导出文件',
  `export_at` datetime NULL COMMENT '导出时间',
  `report_by` varchar(128) NULL COMMENT '编制人',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='回淤决策成果';

DROP TABLE IF EXISTS `int_system`;
CREATE TABLE `int_system` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `system_code` varchar(128) NULL COMMENT '系统编码',
  `system_name` varchar(128) NULL COMMENT '系统名称',
  `system_type` varchar(128) NULL COMMENT '监测/海图/生产/调度/政务/部级',
  `direction` varchar(128) NULL COMMENT 'input/output/bidirectional',
  `protocol` varchar(128) NULL COMMENT 'MQTT/RESTful/WebSocket/SSE/Database/File',
  `endpoint` varchar(500) NULL COMMENT '接入地址',
  `owner_org_id` bigint NULL DEFAULT 0 COMMENT '责任单位',
  `status` varchar(128) NULL COMMENT '启用/停用',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='外部系统';

DROP TABLE IF EXISTS `int_interface`;
CREATE TABLE `int_interface` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `system_id` bigint NULL DEFAULT 0 COMMENT 'system_id',
  `interface_code` varchar(128) NULL COMMENT 'interface_code',
  `interface_name` varchar(128) NULL COMMENT '接口名称',
  `data_content` text NULL COMMENT '数据内容',
  `direction` varchar(128) NULL COMMENT '方向',
  `protocol` varchar(128) NULL COMMENT '协议',
  `frequency` decimal(6,2) NULL COMMENT '频率',
  `last_sync_at` datetime NULL COMMENT '最近同步时间',
  `status` varchar(128) NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='接口定义';

DROP TABLE IF EXISTS `int_sync_log`;
CREATE TABLE `int_sync_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `interface_id` bigint NULL DEFAULT 0 COMMENT 'interface_id',
  `batch_no` varchar(128) NULL COMMENT '批次号',
  `sync_type` varchar(128) NULL COMMENT '类型',
  `data_count` varchar(128) NULL COMMENT '数据量',
  `success_count` varchar(128) NULL COMMENT '成功数',
  `fail_count` varchar(128) NULL COMMENT '失败数',
  `start_at` datetime NULL COMMENT '起止时间',
  `end_at` datetime NULL COMMENT '起止时间',
  `result` varchar(128) NULL COMMENT '结果',
  `error_msg` varchar(128) NULL COMMENT '错误信息',
  `payload_sample` text NULL COMMENT '报文样例',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据交换日志';

DROP TABLE IF EXISTS `shp_position_terminal`;
CREATE TABLE `shp_position_terminal` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `terminal_no` varchar(50) NOT NULL COMMENT '终端编号',
  `terminal_type` varchar(20) NULL COMMENT '终端类型',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '所属船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶唯一编码',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `vendor` varchar(100) NULL COMMENT '终端厂商',
  `device_model` varchar(50) NULL COMMENT '设备型号',
  `comm_mode` varchar(20) NULL COMMENT '通信方式',
  `card_no` varchar(50) NULL COMMENT 'SIM/北斗卡号',
  `install_date` date NULL COMMENT '安装日期',
  `install_pos` varchar(100) NULL COMMENT '安装位置',
  `report_interval` int NULL DEFAULT 0 COMMENT '上报间隔(s)',
  `last_heartbeat` datetime NULL COMMENT '最后心跳时间',
  `run_status` varchar(20) NULL COMMENT '运行状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='船舶定位终端';

DROP TABLE IF EXISTS `shp_realtime_status`;
CREATE TABLE `shp_realtime_status` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶唯一编码',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `terminal_no` varchar(50) NULL COMMENT '定位终端编号',
  `collect_at` datetime NULL COMMENT '采集时间',
  `lon` decimal(10,6) NULL COMMENT '经度',
  `lat` decimal(10,6) NULL COMMENT '纬度',
  `geom` varchar(60) NULL COMMENT '坐标串(经度,纬度)',
  `speed` decimal(6,2) NULL COMMENT '航速(kn)',
  `course` decimal(6,1) NULL COMMENT '航向(°)',
  `heading` decimal(6,1) NULL COMMENT '船艏向(°)',
  `nav_status` varchar(20) NULL COMMENT '航行状态',
  `work_status` varchar(20) NULL COMMENT '作业状态',
  `work_area` varchar(30) NULL COMMENT '作业区域',
  `current_task_id` bigint NULL DEFAULT 0 COMMENT '当前任务ID',
  `current_task` varchar(100) NULL COMMENT '当前任务',
  `data_source` varchar(20) NULL COMMENT '数据来源',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='船舶实时状态';

DROP TABLE IF EXISTS `shp_track`;
CREATE TABLE `shp_track` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶唯一编码',
  `terminal_no` varchar(50) NULL COMMENT '定位终端编号',
  `collect_at` datetime NULL COMMENT '采集时间',
  `lon` decimal(10,6) NULL COMMENT '经度',
  `lat` decimal(10,6) NULL COMMENT '纬度',
  `geom` varchar(60) NULL COMMENT '坐标串(经度,纬度)',
  `speed` decimal(6,2) NULL COMMENT '航速(kn)',
  `course` decimal(6,1) NULL COMMENT '航向(°)',
  `heading` decimal(6,1) NULL COMMENT '船艏向(°)',
  `nav_status` varchar(20) NULL COMMENT '航行状态',
  `work_area` varchar(30) NULL COMMENT '作业区域',
  `data_source` varchar(20) NULL COMMENT '数据来源',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='船舶轨迹';

DROP TABLE IF EXISTS `shp_geofence`;
CREATE TABLE `shp_geofence` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `fence_no` varchar(50) NOT NULL COMMENT '围栏编号',
  `name` varchar(100) NOT NULL COMMENT '围栏名称',
  `fence_type` varchar(20) NULL COMMENT '围栏类型',
  `shape` varchar(20) NULL COMMENT '区域形状',
  `rule_mode` varchar(20) NULL COMMENT '管控规则',
  `work_area` varchar(30) NULL COMMENT '作业区域',
  `points` text NULL COMMENT '区域顶点(JSON)',
  `center_lng` decimal(10,6) NULL COMMENT '中心经度',
  `center_lat` decimal(10,6) NULL COMMENT '中心纬度',
  `corridor_m` int NULL DEFAULT 0 COMMENT '走廊半宽(m)',
  `area_sqkm` decimal(10,3) NULL COMMENT '区域面积(km²)',
  `alert_level` varchar(20) NULL COMMENT '告警等级',
  `valid_from` date NULL COMMENT '生效日期',
  `valid_to` date NULL COMMENT '失效日期',
  `status` varchar(20) NULL COMMENT '状态',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='电子围栏';

DROP TABLE IF EXISTS `shp_geofence_alarm`;
CREATE TABLE `shp_geofence_alarm` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `alarm_no` varchar(50) NOT NULL COMMENT '告警编号',
  `fence_id` bigint NULL DEFAULT 0 COMMENT '围栏ID',
  `fence_name` varchar(100) NULL COMMENT '围栏名称',
  `fence_type` varchar(20) NULL COMMENT '围栏类型',
  `alarm_type` varchar(20) NULL COMMENT '告警类型',
  `alarm_level` varchar(20) NULL COMMENT '告警等级',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `alarm_time` datetime NULL COMMENT '告警时间',
  `lon` decimal(10,6) NULL COMMENT '经度',
  `lat` decimal(10,6) NULL COMMENT '纬度',
  `distance_m` decimal(8,1) NULL COMMENT '偏离/越界距离(m)',
  `speed` decimal(6,2) NULL COMMENT '航速(kn)',
  `work_area` varchar(30) NULL COMMENT '作业区域',
  `status` varchar(20) NULL COMMENT '处置状态',
  `handler` varchar(50) NULL COMMENT '处置人',
  `handle_time` datetime NULL COMMENT '处置时间',
  `handle_remark` varchar(255) NULL COMMENT '处置说明',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='围栏告警';

DROP TABLE IF EXISTS `mro_device`;
CREATE TABLE `mro_device` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `device_no` varchar(50) NOT NULL COMMENT '设备编号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '所属船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `device_system` varchar(20) NOT NULL COMMENT '设备系统',
  `device_name` varchar(100) NOT NULL COMMENT '设备名称',
  `model_spec` varchar(100) NULL COMMENT '型号规格',
  `manufacturer` varchar(100) NULL COMMENT '生产厂家',
  `factory_date` date NULL COMMENT '出厂日期',
  `use_date` date NOT NULL COMMENT '投用日期',
  `rated_param` varchar(255) NULL COMMENT '额定参数',
  `design_life` decimal(8,1) NULL COMMENT '设计寿命',
  `life_unit` varchar(20) NULL COMMENT '寿命单位',
  `total_runtime` decimal(10,1) NULL COMMENT '累计运行时长(h)',
  `maintain_cycle` decimal(8,1) NULL COMMENT '厂家建议维保周期',
  `cycle_unit` varchar(20) NULL COMMENT '周期单位',
  `status` varchar(20) NOT NULL COMMENT '当前状态',
  `doc_no` varchar(255) NULL COMMENT '技术资料',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='船舶设备档案';

DROP TABLE IF EXISTS `mro_hazard_kb`;
CREATE TABLE `mro_hazard_kb` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `hazard_code` varchar(50) NOT NULL COMMENT '隐患编码',
  `hazard_category` varchar(20) NOT NULL COMMENT '隐患分类',
  `hazard_name` varchar(100) NOT NULL COMMENT '隐患名称',
  `hazard_desc` text NOT NULL COMMENT '隐患描述',
  `risk_level` varchar(20) NOT NULL COMMENT '风险等级',
  `judge_criteria` text NULL COMMENT '判定标准',
  `prevention` text NULL COMMENT '防范措施',
  `rectify_requirement` text NULL COMMENT '整改要求',
  `typical_case` text NULL COMMENT '典型案例',
  `applicable_ship_type` varchar(200) NULL COMMENT '适用船型',
  `version` varchar(20) NULL COMMENT '版本号',
  `use_count` int NULL DEFAULT 0 COMMENT '引用次数',
  `status` varchar(20) NOT NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='安全隐患知识库';

DROP TABLE IF EXISTS `mro_check_tpl`;
CREATE TABLE `mro_check_tpl` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `tpl_no` varchar(50) NOT NULL COMMENT '模板编号',
  `tpl_name` varchar(100) NOT NULL COMMENT '模板名称',
  `check_type` varchar(20) NOT NULL COMMENT '检查类型',
  `vessel_type` varchar(20) NOT NULL COMMENT '适用船型',
  `item_count` int NULL DEFAULT 0 COMMENT '检查项数',
  `standard_ref` varchar(200) NULL COMMENT '标准依据',
  `version` varchar(20) NULL COMMENT '版本号',
  `effective_date` date NULL COMMENT '生效日期',
  `status` varchar(20) NOT NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='安全检查模板';

DROP TABLE IF EXISTS `mro_safety_check`;
CREATE TABLE `mro_safety_check` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `check_no` varchar(50) NOT NULL COMMENT '检查单号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '受检船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `vessel_type` varchar(20) NULL COMMENT '船型',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `check_type` varchar(20) NOT NULL COMMENT '检查类型',
  `check_date` date NOT NULL COMMENT '检查日期',
  `check_org` varchar(100) NOT NULL COMMENT '检查机构',
  `checkers` varchar(100) NOT NULL COMMENT '检查人员',
  `standard_ref` varchar(200) NULL COMMENT '标准依据',
  `total_items` int NULL DEFAULT 0 COMMENT '检查项数',
  `pass_items` int NULL DEFAULT 0 COMMENT '合格项数',
  `issue_count` int NULL DEFAULT 0 COMMENT '问题数',
  `high_risk_count` int NULL DEFAULT 0 COMMENT '高风险问题数',
  `conclusion` varchar(20) NOT NULL COMMENT '检查结论',
  `status` varchar(20) NOT NULL COMMENT '状态',
  `overdue_days` int NULL DEFAULT 0 COMMENT '逾期天数',
  `duplicate_flag` varchar(10) NULL COMMENT '重复检查',
  `close_date` date NULL COMMENT '闭环日期',
  `attachment` varchar(255) NULL COMMENT '附件',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='安全检查单';

DROP TABLE IF EXISTS `mro_safety_check_item`;
CREATE TABLE `mro_safety_check_item` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `check_id` bigint NULL DEFAULT 0 COMMENT '检查单ID',
  `check_no` varchar(50) NULL COMMENT '检查单号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `item_name` varchar(150) NOT NULL COMMENT '检查项名称',
  `hazard_id` bigint NULL DEFAULT 0 COMMENT '关联隐患ID',
  `hazard_name` varchar(150) NULL COMMENT '关联隐患',
  `check_result` varchar(20) NOT NULL COMMENT '检查结果',
  `issue_desc` text NULL COMMENT '问题描述',
  `risk_level` varchar(20) NULL COMMENT '风险等级',
  `rectify_deadline` date NULL COMMENT '整改期限',
  `rectify_owner` varchar(50) NULL COMMENT '整改责任人',
  `overdue_flag` varchar(10) NULL COMMENT '是否逾期',
  `rectify_result` text NULL COMMENT '整改结果',
  `rectify_date` date NULL COMMENT '整改完成日期',
  `recheck_result` varchar(20) NULL COMMENT '复查结果',
  `rechecker` varchar(50) NULL COMMENT '复查人',
  `recheck_at` datetime NULL COMMENT '复查时间',
  `item_status` varchar(20) NULL COMMENT '检查项状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='安全检查项';

DROP TABLE IF EXISTS `mro_maint_item`;
CREATE TABLE `mro_maint_item` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `item_no` varchar(50) NOT NULL COMMENT '项目编号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `device_id` bigint NULL DEFAULT 0 COMMENT '设备ID',
  `device_name` varchar(100) NULL COMMENT '设备名称',
  `item_name` varchar(150) NOT NULL COMMENT '项目名称',
  `maint_type` varchar(20) NOT NULL COMMENT '维保类型',
  `cycle_type` varchar(20) NOT NULL COMMENT '周期类型',
  `cycle_value` decimal(8,1) NOT NULL COMMENT '周期值',
  `vendor_cycle` decimal(8,1) NULL COMMENT '厂家建议周期',
  `last_date` date NULL COMMENT '上次执行日期',
  `last_runtime` decimal(10,1) NULL COMMENT '上次执行运行时长(h)',
  `duty_team` varchar(100) NULL COMMENT '责任班组',
  `std_hours` decimal(6,1) NULL COMMENT '标准工时(h)',
  `est_cost` decimal(12,2) NULL COMMENT '预估费用(元)',
  `spare_name` varchar(150) NULL COMMENT '所需备件',
  `advise_cycle` decimal(8,1) NULL COMMENT '建议周期',
  `advise_reason` varchar(255) NULL COMMENT '调整依据',
  `status` varchar(20) NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='维保项目配置';

DROP TABLE IF EXISTS `mro_maint_plan`;
CREATE TABLE `mro_maint_plan` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `plan_no` varchar(50) NOT NULL COMMENT '计划号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `device_id` bigint NULL DEFAULT 0 COMMENT '设备ID',
  `device_name` varchar(100) NULL COMMENT '设备名称',
  `device_system` varchar(20) NULL COMMENT '设备系统',
  `maint_type` varchar(20) NOT NULL COMMENT '维保类型',
  `item_name` varchar(150) NOT NULL COMMENT '维保项目',
  `planned_date` date NOT NULL COMMENT '计划日期',
  `cycle_days` int NULL DEFAULT 0 COMMENT '周期天数',
  `basis` varchar(20) NOT NULL COMMENT '生成依据',
  `source` varchar(20) NOT NULL COMMENT '来源',
  `status` varchar(20) NOT NULL COMMENT '状态',
  `remind_date` date NULL COMMENT '提醒时间',
  `exec_user` varchar(50) NULL COMMENT '执行人',
  `actual_date` date NULL COMMENT '实际完成日期',
  `work_content` text NULL COMMENT '工作内容',
  `cost` decimal(12,2) NULL COMMENT '费用(元)',
  `req_no` varchar(50) NULL COMMENT '关联领用单',
  `approve_status` varchar(20) NULL COMMENT '审批状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='维保保养计划';

DROP TABLE IF EXISTS `mro_energy`;
CREATE TABLE `mro_energy` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `record_no` varchar(50) NOT NULL COMMENT '记录编号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `stat_date` date NOT NULL COMMENT '统计日期',
  `voyage_no` varchar(50) NULL COMMENT '航次',
  `work_type` varchar(20) NOT NULL COMMENT '作业类型',
  `fuel_type` varchar(20) NULL COMMENT '燃油类型',
  `fuel_qty` decimal(12,2) NOT NULL COMMENT '燃油消耗(L)',
  `power_qty` decimal(12,2) NULL COMMENT '电耗(kWh)',
  `fuel_price` decimal(8,2) NULL COMMENT '燃油单价(元/L)',
  `power_price` decimal(8,2) NULL COMMENT '电价(元/kWh)',
  `voyage_distance` decimal(10,2) NULL COMMENT '航行里程(nm)',
  `work_hours` decimal(8,2) NULL COMMENT '作业时长(h)',
  `work_volume` decimal(12,2) NULL COMMENT '作业量(m³)',
  `energy_total` decimal(12,2) NULL COMMENT '综合能耗(kgce)',
  `navigate_unit` decimal(10,3) NULL COMMENT '航行单耗(L/n mile)',
  `volume_unit` decimal(10,4) NULL COMMENT '方量单耗(L/m³)',
  `data_source` varchar(20) NOT NULL COMMENT '数据来源',
  `status` varchar(20) NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='船舶能耗记录';

DROP TABLE IF EXISTS `mro_energy_benchmark`;
CREATE TABLE `mro_energy_benchmark` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `benchmark_no` varchar(50) NOT NULL COMMENT '标杆编号',
  `ship_type` varchar(20) NOT NULL COMMENT '船型',
  `work_type` varchar(20) NULL COMMENT '作业类型',
  `period` varchar(20) NOT NULL COMMENT '周期',
  `stat_year` int NULL DEFAULT 0 COMMENT '年度',
  `benchmark_value` decimal(10,3) NOT NULL COMMENT '标杆值',
  `unit` varchar(20) NULL COMMENT '计量单位',
  `source` varchar(20) NOT NULL COMMENT '标杆来源',
  `effective_date` date NOT NULL COMMENT '生效时间',
  `status` varchar(20) NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='能耗标杆';

DROP TABLE IF EXISTS `mro_dredge_efficiency`;
CREATE TABLE `mro_dredge_efficiency` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `stat_no` varchar(50) NOT NULL COMMENT '统计编号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `task_name` varchar(150) NULL COMMENT '关联养护任务',
  `stat_date` date NOT NULL COMMENT '统计日期',
  `shift` varchar(20) NOT NULL COMMENT '班次',
  `work_hours` decimal(8,2) NOT NULL COMMENT '施工时长(h)',
  `running_hours` decimal(8,2) NOT NULL COMMENT '运转时间(h)',
  `standby_hours` decimal(8,2) NOT NULL COMMENT '停工等待时间(h)',
  `volume` decimal(12,2) NOT NULL COMMENT '有效挖方量(m³)',
  `fuel_qty` decimal(12,2) NOT NULL COMMENT '燃油消耗(L)',
  `power_qty` decimal(12,2) NOT NULL COMMENT '电力消耗(kWh)',
  `fuel_price` decimal(8,2) NULL COMMENT '燃油单价(元/L)',
  `power_price` decimal(8,2) NULL COMMENT '电价(元/kWh)',
  `time_util` decimal(6,2) NULL COMMENT '时间利用率(%)',
  `stop_rate` decimal(6,2) NULL COMMENT '停工率(%)',
  `hour_productivity` decimal(10,2) NULL COMMENT '小时生产率(m³/h)',
  `productivity` decimal(10,2) NULL COMMENT '生产效率(m³/h)',
  `ship_productivity` decimal(10,2) NULL COMMENT '船产率(m³/天)',
  `unit_energy` decimal(10,4) NULL COMMENT '单位能耗(kgce/m³)',
  `cost` decimal(14,2) NULL COMMENT '成本(元)',
  `efficiency_level` varchar(20) NULL COMMENT '效率等级',
  `status` varchar(20) NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='挖泥作业统计';

DROP TABLE IF EXISTS `mro_tech_status_eval`;
CREATE TABLE `mro_tech_status_eval` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `eval_no` varchar(50) NOT NULL COMMENT '评估编号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `eval_date` date NOT NULL COMMENT '评估日期',
  `model_version` varchar(20) NOT NULL COMMENT '模型版本',
  `main_score` decimal(6,2) NULL COMMENT '主机得分',
  `aux_score` decimal(6,2) NULL COMMENT '辅机得分',
  `nav_score` decimal(6,2) NULL COMMENT '导航得分',
  `aid_score` decimal(6,2) NULL COMMENT '助航得分',
  `hull_score` decimal(6,2) NULL COMMENT '船体得分',
  `health_index` decimal(6,2) NULL COMMENT '健康指数',
  `aging_degree` decimal(6,2) NULL COMMENT '老化程度(%)',
  `risk_level` varchar(20) NOT NULL COMMENT '风险等级',
  `eval_conclusion` text NOT NULL COMMENT '评估结论',
  `maint_advice` text NULL COMMENT '维修建议',
  `status` varchar(20) NOT NULL COMMENT '状态',
  `eval_user` varchar(50) NULL COMMENT '评估人',
  `confirm_user` varchar(50) NULL COMMENT '确认人',
  `report_file` varchar(255) NULL COMMENT '报告文件',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='技术状态评估';

DROP TABLE IF EXISTS `mro_spare_part_forecast`;
CREATE TABLE `mro_spare_part_forecast` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `forecast_no` varchar(50) NOT NULL COMMENT '预测编号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `part_name` varchar(100) NOT NULL COMMENT '备件名称',
  `part_spec` varchar(100) NULL COMMENT '规格',
  `device_system` varchar(20) NULL COMMENT '所属设备',
  `part_type` varchar(20) NOT NULL COMMENT '备件类型',
  `forecast_period` varchar(20) NOT NULL COMMENT '预测周期',
  `history_qty` decimal(10,2) NULL COMMENT '历史消耗量',
  `forecast_qty` decimal(10,2) NULL COMMENT '预测需求量',
  `qty_unit` varchar(20) NULL COMMENT '单位',
  `replace_node` date NULL COMMENT '更换节点',
  `confidence` varchar(10) NOT NULL COMMENT '置信度',
  `stock_qty` decimal(10,2) NULL COMMENT '当前库存',
  `suggest_qty` decimal(10,2) NULL COMMENT '建议采购量',
  `model_version` varchar(20) NULL COMMENT '模型版本',
  `gen_time` datetime NULL COMMENT '生成时间',
  `confirm_status` varchar(20) NULL COMMENT '确认状态',
  `ignore_reason` varchar(255) NULL COMMENT '忽略原因',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='备件消耗预测';

DROP TABLE IF EXISTS `mro_repair_forecast`;
CREATE TABLE `mro_repair_forecast` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `advice_no` varchar(50) NOT NULL COMMENT '建议编号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `device_system` varchar(20) NOT NULL COMMENT '设备系统',
  `forecast_type` varchar(20) NOT NULL COMMENT '预测类型',
  `necessity` varchar(20) NOT NULL COMMENT '必要性',
  `best_timing` varchar(50) NULL COMMENT '最佳实施时机',
  `content` text NOT NULL COMMENT '技改内容',
  `budget_value` decimal(12,2) NULL COMMENT '预算建议(万元)',
  `budget_note` varchar(255) NULL COMMENT '预算依据',
  `plan_desc` text NULL COMMENT '实施计划',
  `basis_desc` text NOT NULL COMMENT '依据说明',
  `model_version` varchar(20) NULL COMMENT '模型版本',
  `gen_time` datetime NULL COMMENT '生成时间',
  `audit_status` varchar(20) NULL COMMENT '审核状态',
  `audit_user` varchar(50) NULL COMMENT '审核人',
  `audit_time` datetime NULL COMMENT '审核时间',
  `reject_reason` varchar(255) NULL COMMENT '否决原因',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='维修技改建议';

DROP TABLE IF EXISTS `mro_lifecycle`;
CREATE TABLE `mro_lifecycle` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `event_no` varchar(50) NOT NULL COMMENT '事件编号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `stage` varchar(20) NOT NULL COMMENT '阶段',
  `event_date` date NOT NULL COMMENT '事件日期',
  `event_type` varchar(100) NOT NULL COMMENT '事件类型',
  `event_desc` text NOT NULL COMMENT '事件描述',
  `cost` decimal(12,2) NULL COMMENT '费用(元)',
  `doc_no` varchar(255) NULL COMMENT '技术资料',
  `operator` varchar(50) NOT NULL COMMENT '经办人',
  `related_biz` varchar(100) NULL COMMENT '关联业务',
  `data_source` varchar(20) NULL COMMENT '数据来源',
  `source_flag` varchar(10) NULL COMMENT '补录标记',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='机务全生命周期';

DROP TABLE IF EXISTS `mro_fault`;
CREATE TABLE `mro_fault` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `fault_no` varchar(50) NOT NULL COMMENT '故障编号',
  `ship_id` bigint NULL DEFAULT 0 COMMENT '船舶ID',
  `ship_name` varchar(100) NULL COMMENT '船名',
  `vessel_no` varchar(50) NULL COMMENT '船舶编码',
  `unit_name` varchar(100) NULL COMMENT '管理单位',
  `device_id` bigint NULL DEFAULT 0 COMMENT '设备ID',
  `device_name` varchar(100) NULL COMMENT '设备名称',
  `discover_time` datetime NOT NULL COMMENT '发现时间',
  `fault_desc` text NOT NULL COMMENT '故障现象',
  `fault_level` varchar(20) NOT NULL COMMENT '故障等级',
  `stop_flag` varchar(10) NOT NULL COMMENT '是否停机',
  `stop_hours` decimal(8,2) NULL COMMENT '停机时长(h)',
  `handle_way` varchar(255) NULL COMMENT '处理方式',
  `fix_time` datetime NULL COMMENT '修复时间',
  `fault_cost` decimal(12,2) NULL COMMENT '维修费用(元)',
  `related_plan_no` varchar(50) NULL COMMENT '关联维保计划',
  `status` varchar(20) NOT NULL COMMENT '状态',
  `register_user` varchar(50) NOT NULL COMMENT '登记人',
  `repeat_flag` varchar(10) NULL COMMENT '重复故障',
  `attachment` varchar(255) NULL COMMENT '附件',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='故障记录';

DROP TABLE IF EXISTS `mat_category`;
CREATE TABLE `mat_category` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `category_code` varchar(10) NOT NULL COMMENT '分类编码',
  `category_name` varchar(50) NOT NULL COMMENT '分类名称',
  `parent_code` varchar(10) NULL COMMENT '上级分类编码',
  `level` int NOT NULL COMMENT '层级',
  `status` varchar(10) NOT NULL COMMENT '状态',
  `sort_no` int NULL DEFAULT 0 COMMENT '排序',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物资分类';

DROP TABLE IF EXISTS `mat_material`;
CREATE TABLE `mat_material` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NOT NULL COMMENT '物资名称',
  `spec_model` varchar(100) NOT NULL COMMENT '规格型号',
  `unit` varchar(10) NOT NULL COMMENT '计量单位',
  `cat1` varchar(20) NOT NULL COMMENT '一级分类',
  `cat2` varchar(30) NOT NULL COMMENT '二级分类',
  `manage_granularity` varchar(12) NOT NULL COMMENT '管理粒度',
  `expiry_manage` varchar(4) NOT NULL COMMENT '有效期管理',
  `abc_class` varchar(2) NULL COMMENT 'ABC分类',
  `safety_stock` decimal(12,2) NOT NULL COMMENT '安全库存',
  `ref_price` decimal(12,2) NULL COMMENT '参考单价(元)',
  `warehouse` varchar(30) NOT NULL COMMENT '默认仓库',
  `location` varchar(30) NOT NULL COMMENT '默认库位',
  `default_supplier` varchar(100) NULL COMMENT '默认供应商',
  `manufacturer` varchar(100) NULL COMMENT '生产厂家',
  `qty_on_hand` decimal(12,2) NULL COMMENT '现存量',
  `qty_locked` decimal(12,2) NULL COMMENT '锁定量',
  `qty_available` decimal(12,2) NULL COMMENT '可用量',
  `book_price` decimal(12,2) NULL COMMENT '账面单价(元)',
  `book_amount` decimal(14,2) NULL COMMENT '账面金额(元)',
  `last_in_date` date NULL COMMENT '最近入库日期',
  `last_out_date` date NULL COMMENT '最近领用日期',
  `alert_flag` varchar(10) NULL COMMENT '预警标识',
  `status` varchar(10) NOT NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物资品规档案';

DROP TABLE IF EXISTS `mat_batch`;
CREATE TABLE `mat_batch` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `batch_no` varchar(40) NOT NULL COMMENT '批次码',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `spec_model` varchar(100) NULL COMMENT '规格型号',
  `manufacturer` varchar(100) NULL COMMENT '生产厂家',
  `produce_date` date NULL COMMENT '生产日期',
  `expiry_date` date NULL COMMENT '有效期至',
  `qty_in` decimal(12,2) NULL COMMENT '入库数量',
  `qty_left` decimal(12,2) NULL COMMENT '批次余量',
  `warehouse` varchar(30) NULL COMMENT '存放仓库',
  `location` varchar(30) NULL COMMENT '库位',
  `inbound_no` varchar(30) NULL COMMENT '来源入库单',
  `status` varchar(10) NOT NULL COMMENT '批次状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物资批次';

DROP TABLE IF EXISTS `mat_instance`;
CREATE TABLE `mat_instance` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `instance_code` varchar(30) NOT NULL COMMENT '身份码',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `spec_model` varchar(100) NULL COMMENT '规格型号',
  `batch_no` varchar(40) NULL COMMENT '入库批次',
  `warehouse` varchar(30) NULL COMMENT '存放仓库',
  `location` varchar(30) NULL COMMENT '库位',
  `status` varchar(12) NOT NULL COMMENT '实例状态',
  `holder` varchar(30) NULL COMMENT '当前持有人',
  `holder_org` varchar(50) NULL COMMENT '持有人单位',
  `grant_date` date NULL COMMENT '发放日期',
  `return_date` date NULL COMMENT '归还日期',
  `writeoff_no` varchar(30) NULL COMMENT '核销单号',
  `label_printed` varchar(4) NULL COMMENT '标签已打印',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物资实例身份码';

DROP TABLE IF EXISTS `mat_stock`;
CREATE TABLE `mat_stock` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `warehouse` varchar(30) NOT NULL COMMENT '仓库',
  `location` varchar(30) NULL COMMENT '库位',
  `batch_no` varchar(40) NULL COMMENT '批次码',
  `qty_on_hand` decimal(12,2) NULL COMMENT '现存量',
  `qty_locked` decimal(12,2) NULL COMMENT '锁定量',
  `qty_available` decimal(12,2) NULL COMMENT '可用量',
  `book_price` decimal(12,2) NULL COMMENT '账面单价(元)',
  `book_amount` decimal(14,2) NULL COMMENT '账面金额(元)',
  `stock_age_days` int NULL DEFAULT 0 COMMENT '库龄(天)',
  `last_in_at` datetime NULL COMMENT '最近入库时间',
  `last_out_at` datetime NULL COMMENT '最近出库时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='库存台账';

DROP TABLE IF EXISTS `mat_stock_flow`;
CREATE TABLE `mat_stock_flow` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `flow_no` varchar(30) NOT NULL COMMENT '流水号',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `batch_no` varchar(40) NULL COMMENT '批次码',
  `instance_code` varchar(30) NULL COMMENT '身份码',
  `change_type` varchar(10) NOT NULL COMMENT '变动类型',
  `change_qty` decimal(12,2) NULL COMMENT '变动数量',
  `qty_before` decimal(12,2) NULL COMMENT '变动前数量',
  `qty_after` decimal(12,2) NULL COMMENT '变动后数量',
  `bill_no` varchar(30) NULL COMMENT '关联单据号',
  `warehouse` varchar(30) NULL COMMENT '仓库',
  `operator` varchar(30) NULL COMMENT '操作人',
  `op_at` datetime NULL COMMENT '操作时间',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='库存流水';

DROP TABLE IF EXISTS `mat_inbound`;
CREATE TABLE `mat_inbound` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `inbound_no` varchar(30) NOT NULL COMMENT '入库单号',
  `inbound_type` varchar(12) NOT NULL COMMENT '入库类型',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `spec_model` varchar(100) NULL COMMENT '规格型号',
  `batch_no` varchar(40) NULL COMMENT '批次码',
  `qty` decimal(12,2) NOT NULL COMMENT '入库数量',
  `unit` varchar(10) NULL COMMENT '计量单位',
  `unit_price` decimal(12,2) NOT NULL COMMENT '入库单价(元)',
  `amount` decimal(14,2) NULL COMMENT '入库金额(元)',
  `manufacturer` varchar(100) NULL COMMENT '生产厂家',
  `produce_date` date NULL COMMENT '生产日期',
  `expiry_date` date NULL COMMENT '有效期至',
  `warehouse` varchar(30) NOT NULL COMMENT '仓库',
  `location` varchar(30) NULL COMMENT '库位',
  `purchase_no` varchar(30) NULL COMMENT '采购单号',
  `supplier` varchar(100) NULL COMMENT '供应商',
  `inbound_at` datetime NULL COMMENT '入库时间',
  `operator` varchar(30) NULL COMMENT '经办人',
  `status` varchar(10) NOT NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物资入库单';

DROP TABLE IF EXISTS `mat_purchase_apply`;
CREATE TABLE `mat_purchase_apply` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `apply_no` varchar(30) NOT NULL COMMENT '申请单号',
  `apply_org` varchar(50) NOT NULL COMMENT '申请单位',
  `applicant` varchar(30) NOT NULL COMMENT '申请人',
  `reason_type` varchar(12) NOT NULL COMMENT '事由类型',
  `reason` text NOT NULL COMMENT '申请事由',
  `plan_task_no` varchar(30) NULL COMMENT '关联养护计划/工单',
  `expect_date` date NOT NULL COMMENT '需求到货日期',
  `item_count` int NULL DEFAULT 0 COMMENT '明细行数',
  `total_amount` decimal(14,2) NULL COMMENT '预计金额(元)',
  `approved_amount` decimal(14,2) NULL COMMENT '批准金额(元)',
  `supplier_suggest` varchar(255) NULL COMMENT '建议供应商',
  `arrive_rate` decimal(6,2) NULL COMMENT '到货率(%)',
  `status` varchar(14) NOT NULL COMMENT '状态',
  `apply_date` date NULL COMMENT '申请日期',
  `finish_date` date NULL COMMENT '完成日期',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='采购申请单';

DROP TABLE IF EXISTS `mat_purchase_apply_item`;
CREATE TABLE `mat_purchase_apply_item` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `apply_no` varchar(30) NOT NULL COMMENT '申请单号',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `spec_model` varchar(100) NULL COMMENT '规格型号',
  `unit` varchar(10) NULL COMMENT '计量单位',
  `apply_qty` decimal(12,2) NOT NULL COMMENT '申请数量',
  `ref_price` decimal(12,2) NULL COMMENT '参考单价(元)',
  `amount` decimal(14,2) NULL COMMENT '预计金额(元)',
  `arrive_qty` decimal(12,2) NULL COMMENT '累计到货数量',
  `purpose` varchar(255) NULL COMMENT '用途说明',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='采购申请明细';

DROP TABLE IF EXISTS `mat_requisition`;
CREATE TABLE `mat_requisition` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `req_no` varchar(30) NOT NULL COMMENT '领用单号',
  `req_org` varchar(50) NOT NULL COMMENT '领用单位',
  `requisitioner` varchar(30) NOT NULL COMMENT '领用人',
  `real_user` varchar(30) NULL COMMENT '实际使用人',
  `use_type` varchar(12) NOT NULL COMMENT '用途类型',
  `use_desc` text NOT NULL COMMENT '用途说明',
  `plan_task_no` varchar(30) NULL COMMENT '关联养护任务/工单',
  `item_count` int NULL DEFAULT 0 COMMENT '明细行数',
  `total_qty` decimal(12,2) NULL COMMENT '申请总量',
  `approved_qty` decimal(12,2) NULL COMMENT '批准总量',
  `issued_qty` decimal(12,2) NULL COMMENT '已出库量',
  `expect_date` date NOT NULL COMMENT '期望领用日期',
  `emergency_flag` varchar(4) NULL COMMENT '应急领用',
  `status` varchar(14) NOT NULL COMMENT '状态',
  `apply_date` date NULL COMMENT '申请日期',
  `finish_date` date NULL COMMENT '完成日期',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='领用申请单';

DROP TABLE IF EXISTS `mat_requisition_item`;
CREATE TABLE `mat_requisition_item` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `req_no` varchar(30) NOT NULL COMMENT '领用单号',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `spec_model` varchar(100) NULL COMMENT '规格型号',
  `unit` varchar(10) NULL COMMENT '计量单位',
  `apply_qty` decimal(12,2) NOT NULL COMMENT '申请数量',
  `approved_qty` decimal(12,2) NULL COMMENT '核准数量',
  `issued_qty` decimal(12,2) NULL COMMENT '实发数量',
  `use_location` varchar(50) NULL COMMENT '使用位置',
  `expect_use_date` date NULL COMMENT '预计使用时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='领用申请明细';

DROP TABLE IF EXISTS `mat_requisition_audit`;
CREATE TABLE `mat_requisition_audit` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `req_no` varchar(30) NOT NULL COMMENT '领用单号',
  `node_name` varchar(20) NOT NULL COMMENT '审批节点',
  `auditor` varchar(30) NULL COMMENT '操作人',
  `post_name` varchar(30) NULL COMMENT '岗位',
  `audit_result` varchar(10) NULL COMMENT '审核结果',
  `audit_opinion` text NULL COMMENT '审核意见',
  `before_qty` decimal(12,2) NULL COMMENT '修改前数量',
  `after_qty` decimal(12,2) NULL COMMENT '修改后数量',
  `cost_hours` decimal(8,1) NULL COMMENT '节点耗时(h)',
  `audit_at` datetime NULL COMMENT '操作时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='领用审核留痕';

DROP TABLE IF EXISTS `mat_outbound`;
CREATE TABLE `mat_outbound` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `outbound_no` varchar(30) NOT NULL COMMENT '出库单号',
  `req_no` varchar(30) NULL COMMENT '关联领用单',
  `outbound_type` varchar(12) NOT NULL COMMENT '出库类型',
  `warehouse` varchar(30) NOT NULL COMMENT '出库仓库',
  `requisitioner` varchar(30) NULL COMMENT '领用人',
  `req_org` varchar(50) NULL COMMENT '领用单位',
  `item_count` int NULL DEFAULT 0 COMMENT '明细行数',
  `total_qty` decimal(12,2) NULL COMMENT '出库总量',
  `total_amount` decimal(14,2) NULL COMMENT '出库金额(元)',
  `emergency_flag` varchar(4) NULL COMMENT '应急标记',
  `sign_status` varchar(10) NULL COMMENT '签收状态',
  `signer` varchar(30) NULL COMMENT '签收人',
  `sign_at` datetime NULL COMMENT '签收时间',
  `issued_at` datetime NULL COMMENT '出库时间',
  `operator` varchar(30) NULL COMMENT '出库人',
  `status` varchar(10) NOT NULL COMMENT '状态',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物资出库单';

DROP TABLE IF EXISTS `mat_consume_writeoff`;
CREATE TABLE `mat_consume_writeoff` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `writeoff_no` varchar(30) NOT NULL COMMENT '核销单号',
  `writeoff_type` varchar(12) NOT NULL COMMENT '核销类型',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `batch_no` varchar(40) NULL COMMENT '批次码',
  `instance_code` varchar(30) NULL COMMENT '身份码',
  `qty` decimal(12,2) NULL COMMENT '核销数量',
  `amount` decimal(14,2) NULL COMMENT '核销金额(元)',
  `reason` text NULL COMMENT '核销原因',
  `evidence` varchar(255) NULL COMMENT '证据材料',
  `req_no` varchar(30) NULL COMMENT '关联领用单',
  `outbound_no` varchar(30) NULL COMMENT '关联出库单',
  `apply_by` varchar(30) NULL COMMENT '提交人',
  `audit_by` varchar(30) NULL COMMENT '审核人',
  `confirm_by` varchar(30) NULL COMMENT '确认人',
  `confirm_at` datetime NULL COMMENT '确认时间',
  `red_flag` varchar(4) NULL COMMENT '是否红冲',
  `status` varchar(10) NOT NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消耗核销单';

DROP TABLE IF EXISTS `mat_inventory_check`;
CREATE TABLE `mat_inventory_check` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `check_no` varchar(30) NOT NULL COMMENT '盘点单号',
  `warehouse` varchar(30) NOT NULL COMMENT '盘点仓库',
  `check_date` date NOT NULL COMMENT '盘点日期',
  `check_type` varchar(12) NULL COMMENT '盘点类型',
  `checker` varchar(50) NULL COMMENT '盘点人',
  `item_count` int NULL DEFAULT 0 COMMENT '品规数',
  `book_total` decimal(12,2) NULL COMMENT '账面总数量',
  `actual_total` decimal(12,2) NULL COMMENT '实盘总数量',
  `diff_total` decimal(12,2) NULL COMMENT '差异总数量',
  `status` varchar(10) NOT NULL COMMENT '状态',
  `confirm_at` datetime NULL COMMENT '确认时间',
  `remark` varchar(255) NULL COMMENT '备注',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='库存盘点单';

DROP TABLE IF EXISTS `mat_inventory_check_item`;
CREATE TABLE `mat_inventory_check_item` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `check_no` varchar(30) NOT NULL COMMENT '盘点单号',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `batch_no` varchar(40) NULL COMMENT '批次码',
  `book_qty` decimal(12,2) NULL COMMENT '账面数量',
  `actual_qty` decimal(12,2) NULL COMMENT '实盘数量',
  `diff_qty` decimal(12,2) NULL COMMENT '差异数量',
  `diff_type` varchar(14) NULL COMMENT '差异原因',
  `diff_reason` varchar(255) NULL COMMENT '差异说明',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='盘点明细';

DROP TABLE IF EXISTS `mat_demand_forecast`;
CREATE TABLE `mat_demand_forecast` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `forecast_no` varchar(30) NOT NULL COMMENT '预测编号',
  `forecast_period` varchar(20) NOT NULL COMMENT '预测周期',
  `material_code` varchar(20) NOT NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `cat1` varchar(20) NULL COMMENT '一级分类',
  `history_avg` decimal(12,2) NULL COMMENT '历史月均消耗',
  `season_factor` decimal(6,3) NULL COMMENT '季节因子',
  `plan_qty` decimal(12,2) NULL COMMENT '计划驱动量',
  `forecast_qty` decimal(12,2) NULL COMMENT '预测需求量',
  `lower_qty` decimal(12,2) NULL COMMENT '预测下限',
  `upper_qty` decimal(12,2) NULL COMMENT '预测上限',
  `safety_stock` decimal(12,2) NULL COMMENT '安全库存',
  `available_qty` decimal(12,2) NULL COMMENT '可用量',
  `onway_qty` decimal(12,2) NULL COMMENT '在途采购量',
  `suggest_qty` decimal(12,2) NULL COMMENT '建议采购量',
  `manual_qty` decimal(12,2) NULL COMMENT '人工调整值',
  `adjust_reason` varchar(255) NULL COMMENT '调整原因',
  `model_version` varchar(20) NULL COMMENT '模型版本',
  `data_status` varchar(12) NULL COMMENT '数据完备性',
  `status` varchar(10) NOT NULL COMMENT '状态',
  `generated_at` datetime NULL COMMENT '生成时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物资需求预测';

DROP TABLE IF EXISTS `mat_abnormal_usage`;
CREATE TABLE `mat_abnormal_usage` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `clue_no` varchar(30) NOT NULL COMMENT '线索编号',
  `req_no` varchar(30) NULL COMMENT '领用单号',
  `outbound_no` varchar(30) NULL COMMENT '出库单号',
  `material_code` varchar(20) NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `user_name` varchar(30) NULL COMMENT '涉及人员',
  `org_name` varchar(50) NULL COMMENT '所属单位',
  `rule_type` varchar(14) NOT NULL COMMENT '触发规则',
  `risk_level` varchar(4) NULL COMMENT '风险等级',
  `base_value` decimal(12,2) NULL COMMENT '基准值',
  `actual_value` decimal(12,2) NULL COMMENT '实际值',
  `deviation` decimal(8,2) NULL COMMENT '偏离倍数',
  `evidence` text NULL COMMENT '证据快照',
  `status` varchar(10) NOT NULL COMMENT '线索状态',
  `identify_at` datetime NULL COMMENT '识别时间',
  `handler` varchar(30) NULL COMMENT '核实人',
  `verify_result` varchar(12) NULL COMMENT '核实结论',
  `handle_way` varchar(14) NULL COMMENT '处置方式',
  `handle_result` varchar(255) NULL COMMENT '处置结果',
  `close_at` datetime NULL COMMENT '关闭时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='异常领用线索';

DROP TABLE IF EXISTS `mat_cost_stat`;
CREATE TABLE `mat_cost_stat` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `period` varchar(20) NOT NULL COMMENT '统计周期',
  `material_code` varchar(20) NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `cat1` varchar(20) NULL COMMENT '一级分类',
  `org_name` varchar(50) NULL COMMENT '领用单位',
  `purchase_cost` decimal(16,2) NULL COMMENT '采购成本(元)',
  `consume_cost` decimal(16,2) NULL COMMENT '消耗成本(元)',
  `holding_cost` decimal(16,2) NULL COMMENT '库存持有成本(元)',
  `scrap_cost` decimal(16,2) NULL COMMENT '废弃成本(元)',
  `life_cycle_cost` decimal(16,2) NULL COMMENT '全生命周期成本(元)',
  `unit_use_cost` decimal(12,2) NULL COMMENT '单位使用成本(元)',
  `snapshot_at` datetime NULL COMMENT '快照时间',
  `status` varchar(10) NOT NULL COMMENT '状态',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物资成本统计';

DROP TABLE IF EXISTS `mat_alert`;
CREATE TABLE `mat_alert` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `alert_no` varchar(30) NOT NULL COMMENT '预警编号',
  `alert_type` varchar(12) NOT NULL COMMENT '预警类型',
  `material_code` varchar(20) NULL COMMENT '物资编码',
  `material_name` varchar(100) NULL COMMENT '物资名称',
  `warehouse` varchar(30) NULL COMMENT '仓库',
  `level` varchar(4) NULL COMMENT '预警级别',
  `content` varchar(255) NULL COMMENT '预警内容',
  `target_role` varchar(30) NULL COMMENT '接收角色',
  `status` varchar(10) NOT NULL COMMENT '处理状态',
  `fired_at` datetime NULL COMMENT '触发时间',
  `handled_at` datetime NULL COMMENT '处理时间',
  `create_time` datetime NULL COMMENT '创建时间',
  `update_time` datetime NULL COMMENT '更新时间',
  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='库存预警记录';

SET FOREIGN_KEY_CHECKS = 1;