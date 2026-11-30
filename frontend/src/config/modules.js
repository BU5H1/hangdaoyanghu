// 由 tools/gen.py 根据 tools/model*.py 生成，请勿手工修改
export const modules = [
  {
    "key": "biz_channel",
    "cn": "航道信息",
    "group": "基础数据管理",
    "api": "base/channel",
    "columns": [
      {
        "prop": "name",
        "label": "航道名称"
      },
      {
        "prop": "levelNow",
        "label": "航道现状等级",
        "dict": "channel_level"
      },
      {
        "prop": "levelPlan",
        "label": "航道规划等级",
        "dict": "channel_level"
      },
      {
        "prop": "totalMileage",
        "label": "航道总里程(km)"
      },
      {
        "prop": "surfaceWidth",
        "label": "航道面宽(m)"
      },
      {
        "prop": "bottomWidth",
        "label": "航道底宽(m)"
      },
      {
        "prop": "minNavWaterLevel",
        "label": "最低通航水位(m)"
      },
      {
        "prop": "unitName",
        "label": "管理单位"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "channelType",
        "label": "航道类型",
        "mode": "eq",
        "dict": "channel_type",
        "type": "select"
      },
      {
        "prop": "levelNow",
        "label": "航道等级",
        "mode": "eq",
        "dict": "channel_level",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "航道名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "cityUnit",
        "label": "市级单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "countyUnit",
        "label": "县级单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "航道名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "code",
        "label": "航道编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelType",
        "label": "航道类型",
        "required": false,
        "dict": "channel_type",
        "type": "select"
      },
      {
        "prop": "levelNow",
        "label": "航道现状等级",
        "required": false,
        "dict": "channel_level",
        "type": "select"
      },
      {
        "prop": "levelPlan",
        "label": "航道规划等级",
        "required": false,
        "dict": "channel_level",
        "type": "select"
      },
      {
        "prop": "totalMileage",
        "label": "航道总里程(km)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "surfaceWidth",
        "label": "航道面宽(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bottomWidth",
        "label": "航道底宽(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "minNavWaterLevel",
        "label": "最低通航水位(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "maxNavWaterLevel",
        "label": "最高通航水位(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "startPoint",
        "label": "航道起点",
        "required": false,
        "type": "input"
      },
      {
        "prop": "endPoint",
        "label": "航道终点",
        "required": false,
        "type": "input"
      },
      {
        "prop": "crossProvince",
        "label": "是否跨省",
        "required": false,
        "dict": "yes_no",
        "type": "select"
      },
      {
        "prop": "throughCities",
        "label": "途经城市",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lng",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "biz_beacon",
    "cn": "航标基础信息",
    "group": "基础数据管理",
    "api": "base/beacon",
    "columns": [
      {
        "prop": "name",
        "label": "航标名称"
      },
      {
        "prop": "channelName",
        "label": "航道名称"
      },
      {
        "prop": "sectionName",
        "label": "所属航段名称"
      },
      {
        "prop": "bank",
        "label": "岸别",
        "dict": "bank_side"
      },
      {
        "prop": "beaconType",
        "label": "航标类型",
        "dict": "beacon_type"
      },
      {
        "prop": "markerClass",
        "label": "标志大类",
        "dict": "beacon_class"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "beacon_status"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "beaconType",
        "label": "标志类型",
        "mode": "eq",
        "dict": "beacon_type",
        "type": "select"
      },
      {
        "prop": "channelType",
        "label": "航道类型",
        "mode": "eq",
        "dict": "channel_type",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "航标名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "beaconNo",
        "label": "航标编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "航标名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "markerClass",
        "label": "标志大类",
        "required": false,
        "dict": "beacon_class",
        "type": "select"
      },
      {
        "prop": "channelName",
        "label": "航道名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sectionName",
        "label": "所属航段名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelType",
        "label": "航道类型",
        "required": false,
        "dict": "channel_type",
        "type": "select"
      },
      {
        "prop": "bank",
        "label": "岸别",
        "required": false,
        "dict": "bank_side",
        "type": "select"
      },
      {
        "prop": "category",
        "label": "航标分类",
        "required": false,
        "dict": "beacon_category",
        "type": "select"
      },
      {
        "prop": "beaconType",
        "label": "航标类型",
        "required": false,
        "dict": "beacon_type",
        "type": "select"
      },
      {
        "prop": "mileage",
        "label": "里程桩号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "maintainUnit",
        "label": "维护单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "district",
        "label": "所在行政区划",
        "required": false,
        "type": "input"
      },
      {
        "prop": "ownership",
        "label": "航标权属",
        "required": false,
        "dict": "beacon_ownership",
        "type": "select"
      },
      {
        "prop": "establishDate",
        "label": "设标时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "rebuildDate",
        "label": "最近改造时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "hasTelemetry",
        "label": "是否配置遥测装置",
        "required": false,
        "dict": "yes_no",
        "type": "select"
      },
      {
        "prop": "telemetryNo",
        "label": "航标遥测号码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "structure",
        "label": "标志结构",
        "required": false,
        "dict": "beacon_structure",
        "type": "select"
      },
      {
        "prop": "isSpecial",
        "label": "是否专用标",
        "required": false,
        "dict": "yes_no",
        "type": "select"
      },
      {
        "prop": "isNight",
        "label": "是否昼夜标",
        "required": false,
        "dict": "yes_no",
        "type": "select"
      },
      {
        "prop": "lightQuality",
        "label": "灯质",
        "required": false,
        "dict": "light_quality",
        "type": "select"
      },
      {
        "prop": "lightColor",
        "label": "灯质颜色",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lightRange",
        "label": "射程(海里)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lightPeriod",
        "label": "闪光周期(s)",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vendor",
        "label": "终端厂商",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lng",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "imageUrl",
        "label": "航标图片",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "beacon_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "biz_signal",
    "cn": "信号标志",
    "group": "基础数据管理",
    "api": "base/signal",
    "columns": [
      {
        "prop": "unitName",
        "label": "管理单位"
      },
      {
        "prop": "name",
        "label": "信号标志名称"
      },
      {
        "prop": "channelName",
        "label": "航道名称"
      },
      {
        "prop": "sectionName",
        "label": "所属航段名称"
      },
      {
        "prop": "bank",
        "label": "岸别",
        "dict": "bank_side"
      },
      {
        "prop": "signalType",
        "label": "信号标志类型",
        "dict": "signal_type"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "common_status"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "signalType",
        "label": "标志类型",
        "mode": "eq",
        "dict": "signal_type",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "标志/航道名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "信号标志名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "航道名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sectionName",
        "label": "所属航段名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bank",
        "label": "岸别",
        "required": false,
        "dict": "bank_side",
        "type": "select"
      },
      {
        "prop": "signalType",
        "label": "信号标志类型",
        "required": false,
        "dict": "signal_type",
        "type": "select"
      },
      {
        "prop": "mileage",
        "label": "里程桩号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lng",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "biz_vessel",
    "cn": "船舶档案",
    "group": "基础数据管理",
    "api": "base/vessel",
    "columns": [
      {
        "prop": "name",
        "label": "船名"
      },
      {
        "prop": "vesselNo",
        "label": "船舶唯一编码"
      },
      {
        "prop": "vesselType",
        "label": "船舶种类",
        "dict": "vessel_type"
      },
      {
        "prop": "length",
        "label": "总长(m)"
      },
      {
        "prop": "hullMaterial",
        "label": "船质"
      },
      {
        "prop": "buildUnit",
        "label": "建造单位(出厂厂家)"
      },
      {
        "prop": "useUnit",
        "label": "使用单位"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "vesselType",
        "label": "船舶种类",
        "mode": "eq",
        "dict": "vessel_type",
        "type": "select"
      },
      {
        "prop": "workStatus",
        "label": "作业状态",
        "mode": "eq",
        "dict": "vessel_work_status",
        "type": "select"
      },
      {
        "prop": "sailingArea",
        "label": "航行区域",
        "mode": "eq",
        "dict": "vessel_area",
        "type": "select"
      },
      {
        "prop": "maintenanceCycle",
        "label": "维保周期",
        "mode": "eq",
        "dict": "vessel_cycle",
        "type": "select"
      },
      {
        "prop": "energyLevel",
        "label": "能耗等级",
        "mode": "eq",
        "dict": "vessel_energy",
        "type": "select"
      },
      {
        "prop": "certStatus",
        "label": "证书状态",
        "mode": "eq",
        "dict": "vessel_cert_status",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "船名",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理权属单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "船名",
        "required": true,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶唯一编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "vesselType",
        "label": "船舶种类",
        "required": false,
        "dict": "vessel_type",
        "type": "select"
      },
      {
        "prop": "workStatus",
        "label": "作业状态",
        "required": false,
        "dict": "vessel_work_status",
        "type": "select"
      },
      {
        "prop": "sailingArea",
        "label": "航行区域",
        "required": false,
        "dict": "vessel_area",
        "type": "select"
      },
      {
        "prop": "length",
        "label": "总长(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "width",
        "label": "船宽(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "depth",
        "label": "型深(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "draft",
        "label": "平均吃水(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "displacement",
        "label": "排水量(t)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "grossTonnage",
        "label": "总吨位(t)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "speed",
        "label": "航速(kn)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "crew",
        "label": "定员(人)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "hullMaterial",
        "label": "船质",
        "required": false,
        "type": "input"
      },
      {
        "prop": "buildUnit",
        "label": "建造单位(出厂厂家)",
        "required": false,
        "type": "input"
      },
      {
        "prop": "factoryDate",
        "label": "建造年月",
        "required": false,
        "type": "date"
      },
      {
        "prop": "workCapacity",
        "label": "作业能力",
        "required": false,
        "type": "input"
      },
      {
        "prop": "maintainUnit",
        "label": "维护责任主体",
        "required": false,
        "type": "input"
      },
      {
        "prop": "berthBase",
        "label": "停靠基地",
        "required": false,
        "type": "input"
      },
      {
        "prop": "maintenanceCycle",
        "label": "维保周期",
        "required": false,
        "dict": "vessel_cycle",
        "type": "select"
      },
      {
        "prop": "energyLevel",
        "label": "能耗等级",
        "required": false,
        "dict": "vessel_energy",
        "type": "select"
      },
      {
        "prop": "certNo",
        "label": "证书编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "certExpire",
        "label": "证书有效期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "certStatus",
        "label": "证书状态",
        "required": false,
        "dict": "vessel_cert_status",
        "type": "select"
      },
      {
        "prop": "engineModel",
        "label": "主机型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "engineCount",
        "label": "主机台数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "enginePower",
        "label": "主机功率(kW)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "engineSpeed",
        "label": "主机转速(r/min)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "engineMaker",
        "label": "主机制造单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "shaftGeneratorPower",
        "label": "轴带发电机功率(kW)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shaftGeneratorCount",
        "label": "轴带发电机台数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "useUnit",
        "label": "使用单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "imageUrl",
        "label": "图片",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      },
      {
        "prop": "lng",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "biz_anchorage",
    "cn": "锚地信息",
    "group": "基础数据管理",
    "api": "base/anchorage",
    "columns": [
      {
        "prop": "name",
        "label": "锚地名称"
      },
      {
        "prop": "channelName",
        "label": "所属航道名称"
      },
      {
        "prop": "sectionName",
        "label": "所属航段名称"
      },
      {
        "prop": "bank",
        "label": "岸别",
        "dict": "bank_side"
      },
      {
        "prop": "anchorageType",
        "label": "锚地类型",
        "dict": "anchorage_type"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "anchorageType",
        "label": "锚地类型",
        "mode": "eq",
        "dict": "anchorage_type",
        "type": "select"
      },
      {
        "prop": "channelType",
        "label": "航道类型",
        "mode": "eq",
        "dict": "channel_type",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "锚地名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "锚地名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "district",
        "label": "所在行政区划",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "所属航道名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sectionName",
        "label": "所属航段名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelType",
        "label": "航道类型",
        "required": false,
        "dict": "channel_type",
        "type": "select"
      },
      {
        "prop": "bank",
        "label": "岸别",
        "required": false,
        "dict": "bank_side",
        "type": "select"
      },
      {
        "prop": "anchorageType",
        "label": "锚地类型",
        "required": false,
        "dict": "anchorage_type",
        "type": "select"
      },
      {
        "prop": "structure",
        "label": "结构型式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "berthCount",
        "label": "泊位个数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shorelineLength",
        "label": "岸线长度(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "area",
        "label": "锚地面积(万㎡)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "waterDepth",
        "label": "水深(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lng",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "imageUrl",
        "label": "图片",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "biz_regulation",
    "cn": "整治建筑物",
    "group": "基础数据管理",
    "api": "base/regulation",
    "columns": [
      {
        "prop": "buildType",
        "label": "整治建筑物类型",
        "dict": "regulation_type"
      },
      {
        "prop": "name",
        "label": "整治建筑物名称"
      },
      {
        "prop": "channelName",
        "label": "所属航道名称"
      },
      {
        "prop": "techLevel",
        "label": "航段现状技术等级",
        "dict": "channel_level"
      },
      {
        "prop": "sectionName",
        "label": "所属航段名称"
      },
      {
        "prop": "bank",
        "label": "标志岸别",
        "dict": "bank_side"
      },
      {
        "prop": "shorelineLength",
        "label": "岸线长度(m)"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "buildType",
        "label": "整治建筑物类型",
        "mode": "eq",
        "dict": "regulation_type",
        "type": "select"
      },
      {
        "prop": "channelType",
        "label": "航道类型",
        "mode": "eq",
        "dict": "channel_type",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "整治建筑物名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "buildType",
        "label": "整治建筑物类型",
        "required": false,
        "dict": "regulation_type",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "整治建筑物名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "district",
        "label": "所在行政区划",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "所属航道名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sectionName",
        "label": "所属航段名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelType",
        "label": "航道类型",
        "required": false,
        "dict": "channel_type",
        "type": "select"
      },
      {
        "prop": "techLevel",
        "label": "航段现状技术等级",
        "required": false,
        "dict": "channel_level",
        "type": "select"
      },
      {
        "prop": "techCategory",
        "label": "技术状况分类",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bank",
        "label": "标志岸别",
        "required": false,
        "dict": "bank_side",
        "type": "select"
      },
      {
        "prop": "shorelineLength",
        "label": "岸线长度(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "buildDate",
        "label": "建成时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "designTopElevation",
        "label": "设计顶标高(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "designBottomElevation",
        "label": "设计底标高(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "structureNature",
        "label": "建筑结构性质",
        "required": false,
        "type": "input"
      },
      {
        "prop": "structureForm",
        "label": "建筑结构形式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lng",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "imageUrl",
        "label": "图片",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "biz_service_area",
    "cn": "水上服务区",
    "group": "基础数据管理",
    "api": "base/service-area",
    "columns": [
      {
        "prop": "name",
        "label": "水上服务区名称"
      },
      {
        "prop": "channelName",
        "label": "所属航道名称"
      },
      {
        "prop": "sectionName",
        "label": "所属航段名称"
      },
      {
        "prop": "bank",
        "label": "岸别",
        "dict": "bank_side"
      },
      {
        "prop": "serviceType",
        "label": "服务区类型",
        "dict": "service_area_type"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "serviceType",
        "label": "服务区类型",
        "mode": "eq",
        "dict": "service_area_type",
        "type": "select"
      },
      {
        "prop": "channelType",
        "label": "航道类型",
        "mode": "eq",
        "dict": "channel_type",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "水上服务区名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "水上服务区名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "district",
        "label": "所在行政区划",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "所属航道名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sectionName",
        "label": "所属航段名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelType",
        "label": "航道类型",
        "required": false,
        "dict": "channel_type",
        "type": "select"
      },
      {
        "prop": "bank",
        "label": "岸别",
        "required": false,
        "dict": "bank_side",
        "type": "select"
      },
      {
        "prop": "serviceType",
        "label": "服务区类型",
        "required": false,
        "dict": "service_area_type",
        "type": "select"
      },
      {
        "prop": "serviceFunction",
        "label": "服务功能",
        "required": false,
        "type": "input"
      },
      {
        "prop": "berthCount",
        "label": "泊位数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shorelineLength",
        "label": "岸线长度(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lng",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "imageUrl",
        "label": "图片",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "biz_lock_area",
    "cn": "船闸管理区",
    "group": "基础数据管理",
    "api": "base/lock-area",
    "columns": [
      {
        "prop": "unitName",
        "label": "管理单位"
      },
      {
        "prop": "name",
        "label": "船闸管理区名称"
      },
      {
        "prop": "channelName",
        "label": "所属航道名称"
      },
      {
        "prop": "lockType",
        "label": "船闸类型",
        "dict": "lock_type"
      },
      {
        "prop": "lockCount",
        "label": "闸室数量"
      },
      {
        "prop": "yearThroughput",
        "label": "年通过量(万t)"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "common_status"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "lockType",
        "label": "船闸类型",
        "mode": "eq",
        "dict": "lock_type",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "船闸管理区名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "船闸管理区名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "所属航道名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lockType",
        "label": "船闸类型",
        "required": false,
        "dict": "lock_type",
        "type": "select"
      },
      {
        "prop": "lockCount",
        "label": "闸室数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lockLevel",
        "label": "船闸等级",
        "required": false,
        "dict": "channel_level",
        "type": "select"
      },
      {
        "prop": "yearThroughput",
        "label": "年通过量(万t)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "manageUnit",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lng",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "biz_maintain_record",
    "cn": "维护记录",
    "group": "基础数据管理",
    "api": "base/maintain-record",
    "columns": [
      {
        "prop": "recordName",
        "label": "维护记录名称"
      },
      {
        "prop": "maintainDate",
        "label": "维护日期"
      },
      {
        "prop": "cost",
        "label": "经费(元)"
      },
      {
        "prop": "unitName",
        "label": "维护单位"
      },
      {
        "prop": "objectName",
        "label": "对象名称"
      },
      {
        "prop": "content",
        "label": "维护内容",
        "width": 220
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "recordName",
        "label": "维护记录名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "维护单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "objectType",
        "label": "对象类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "objectId",
        "label": "对象ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "objectName",
        "label": "对象名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "recordName",
        "label": "维护记录名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "maintainDate",
        "label": "维护日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "cost",
        "label": "经费(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "content",
        "label": "维护内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "fileId",
        "label": "附件",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "hb_terminal",
    "cn": "航标终端",
    "group": "航标遥控遥测",
    "api": "tele/terminal",
    "columns": [
      {
        "prop": "telemetryNo",
        "label": "遥测号"
      },
      {
        "prop": "vendor",
        "label": "终端厂商"
      },
      {
        "prop": "beaconName",
        "label": "航标名称"
      },
      {
        "prop": "bindTime",
        "label": "绑定时间",
        "width": 160
      },
      {
        "prop": "lastReportTime",
        "label": "最后上报时间",
        "width": 160
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "terminal_status"
      }
    ],
    "filters": [
      {
        "prop": "telemetryNo",
        "label": "遥测号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "beaconName",
        "label": "航标名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "telemetryNo",
        "label": "遥测号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "vendor",
        "label": "终端厂商",
        "required": false,
        "type": "input"
      },
      {
        "prop": "simNo",
        "label": "SIM卡号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "beaconId",
        "label": "航标ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "beaconName",
        "label": "航标名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bindTime",
        "label": "绑定时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "lastReportTime",
        "label": "最后上报时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "terminal_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "hb_telemetry",
    "cn": "遥测数据",
    "group": "航标遥控遥测",
    "api": "tele/data",
    "columns": [
      {
        "prop": "telemetryNo",
        "label": "遥测号"
      },
      {
        "prop": "reportTime",
        "label": "上报时间",
        "width": 160
      },
      {
        "prop": "voltage",
        "label": "电压(V)"
      },
      {
        "prop": "current",
        "label": "电流(A)"
      },
      {
        "prop": "workStatus",
        "label": "工作状态"
      },
      {
        "prop": "offsetValue",
        "label": "偏移量(m)"
      },
      {
        "prop": "signal",
        "label": "信号强度"
      }
    ],
    "filters": [
      {
        "prop": "telemetryNo",
        "label": "遥测号",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "terminalId",
        "label": "终端ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "telemetryNo",
        "label": "遥测号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reportTime",
        "label": "上报时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "voltage",
        "label": "电压(V)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "current",
        "label": "电流(A)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "workStatus",
        "label": "工作状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lng",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "offsetValue",
        "label": "偏移量(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "signal",
        "label": "信号强度",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "hb_offline",
    "cn": "离线航标处理",
    "group": "航标遥控遥测",
    "api": "tele/offline",
    "columns": [
      {
        "prop": "terminalNo",
        "label": "终端序列号"
      },
      {
        "prop": "beaconName",
        "label": "航标名称"
      },
      {
        "prop": "channelName",
        "label": "所属航道"
      },
      {
        "prop": "category",
        "label": "航标分类",
        "dict": "beacon_category"
      },
      {
        "prop": "beaconType",
        "label": "航标类型",
        "dict": "beacon_type"
      },
      {
        "prop": "lastReportTime",
        "label": "最后上报时间",
        "width": 160
      },
      {
        "prop": "unitName",
        "label": "管理单位"
      },
      {
        "prop": "district",
        "label": "行政区划"
      },
      {
        "prop": "vendor",
        "label": "终端厂商"
      },
      {
        "prop": "handleStatus",
        "label": "处理情况",
        "dict": "handle_status"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "管理单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "category",
        "label": "航标分类",
        "mode": "eq",
        "dict": "beacon_category",
        "type": "select"
      },
      {
        "prop": "vendor",
        "label": "终端厂商",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "handleStatus",
        "label": "处理情况",
        "mode": "eq",
        "dict": "handle_status",
        "type": "select"
      },
      {
        "prop": "handleDate",
        "label": "处理日期",
        "mode": "between",
        "type": "date"
      },
      {
        "prop": "beaconName",
        "label": "关键字",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "terminalNo",
        "label": "终端序列号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "beaconName",
        "label": "航标名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "所属航道",
        "required": false,
        "type": "input"
      },
      {
        "prop": "category",
        "label": "航标分类",
        "required": false,
        "dict": "beacon_category",
        "type": "select"
      },
      {
        "prop": "beaconType",
        "label": "航标类型",
        "required": false,
        "dict": "beacon_type",
        "type": "select"
      },
      {
        "prop": "lastReportTime",
        "label": "最后上报时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "district",
        "label": "行政区划",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vendor",
        "label": "终端厂商",
        "required": false,
        "type": "input"
      },
      {
        "prop": "handleStatus",
        "label": "处理情况",
        "required": false,
        "dict": "handle_status",
        "type": "select"
      },
      {
        "prop": "handleDate",
        "label": "处理日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "handleResult",
        "label": "处理结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "handleUser",
        "label": "处理人",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "hb_work_order",
    "cn": "航标动态管理",
    "group": "航标遥控遥测",
    "api": "tele/work-order",
    "columns": [
      {
        "prop": "code",
        "label": "工单编号"
      },
      {
        "prop": "name",
        "label": "工单名称"
      },
      {
        "prop": "category",
        "label": "工单类别",
        "dict": "work_order_category"
      },
      {
        "prop": "beaconName",
        "label": "航标名称"
      },
      {
        "prop": "status",
        "label": "工单状态",
        "dict": "work_order_status"
      }
    ],
    "filters": [
      {
        "prop": "category",
        "label": "工单类别",
        "mode": "eq",
        "dict": "work_order_category",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "工单状态",
        "mode": "eq",
        "dict": "work_order_status",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "工单名称/编号/航标",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "code",
        "label": "工单编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "工单名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "category",
        "label": "工单类别",
        "required": false,
        "dict": "work_order_category",
        "type": "select"
      },
      {
        "prop": "beaconId",
        "label": "航标ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "beaconName",
        "label": "航标名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "工单状态",
        "required": false,
        "dict": "work_order_status",
        "type": "select"
      },
      {
        "prop": "content",
        "label": "工单内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "creator",
        "label": "创建人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "submitTime",
        "label": "提交时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "finishTime",
        "label": "完成时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "hb_op_log",
    "cn": "运行统计",
    "group": "航标遥控遥测",
    "api": "tele/op-log",
    "columns": [
      {
        "prop": "unitName",
        "label": "养护单位"
      },
      {
        "prop": "monthMaintain",
        "label": "当月养护"
      },
      {
        "prop": "lastMonthMaintain",
        "label": "上月养护"
      },
      {
        "prop": "yearMaintain",
        "label": "年度养护"
      },
      {
        "prop": "account",
        "label": "账号"
      },
      {
        "prop": "userName",
        "label": "姓名"
      },
      {
        "prop": "status",
        "label": "状态"
      },
      {
        "prop": "ip",
        "label": "IP"
      },
      {
        "prop": "content",
        "label": "日志信息"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "养护单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "content",
        "label": "内容",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitName",
        "label": "养护单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "monthMaintain",
        "label": "当月养护",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lastMonthMaintain",
        "label": "上月养护",
        "required": false,
        "type": "number"
      },
      {
        "prop": "yearMaintain",
        "label": "年度养护",
        "required": false,
        "type": "number"
      },
      {
        "prop": "account",
        "label": "账号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "userName",
        "label": "姓名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "ip",
        "label": "IP",
        "required": false,
        "type": "input"
      },
      {
        "prop": "content",
        "label": "日志信息",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "plan_project_lib",
    "cn": "重点项目库",
    "group": "养护计划管理",
    "api": "plan/project-lib",
    "columns": [
      {
        "prop": "name",
        "label": "项目库名称"
      },
      {
        "prop": "orgName",
        "label": "立项单位"
      },
      {
        "prop": "itemCount",
        "label": "数量"
      },
      {
        "prop": "budget",
        "label": "经费(万)"
      },
      {
        "prop": "status",
        "label": "项目库状态",
        "dict": "lib_status"
      },
      {
        "prop": "summaryStatus",
        "label": "汇总状态",
        "dict": "summary_status"
      },
      {
        "prop": "reportTime",
        "label": "时间",
        "width": 160
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "行政区划",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "status",
        "label": "项目库状态",
        "mode": "eq",
        "dict": "lib_status",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "项目库名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "项目库名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "orgName",
        "label": "立项单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "yearStart",
        "label": "开始年份",
        "required": false,
        "type": "number"
      },
      {
        "prop": "yearEnd",
        "label": "结束年份",
        "required": false,
        "type": "number"
      },
      {
        "prop": "itemCount",
        "label": "数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "budget",
        "label": "经费(万)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "项目库状态",
        "required": false,
        "dict": "lib_status",
        "type": "select"
      },
      {
        "prop": "summaryStatus",
        "label": "汇总状态",
        "required": false,
        "dict": "summary_status",
        "type": "select"
      },
      {
        "prop": "reportTime",
        "label": "时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "plan_project_lib_item",
    "cn": "项目库明细",
    "group": "养护计划管理",
    "api": "plan/project-lib-item",
    "columns": [
      {
        "prop": "projectName",
        "label": "项目名称"
      },
      {
        "prop": "year",
        "label": "项目年度",
        "dict": "year"
      },
      {
        "prop": "budget",
        "label": "项目预算(万元)"
      },
      {
        "prop": "category",
        "label": "项目类别",
        "dict": "lib_category"
      }
    ],
    "filters": [
      {
        "prop": "libId",
        "label": "项目库",
        "mode": "eq",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "libId",
        "label": "项目库ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "maintainType",
        "label": "项目类型",
        "required": false,
        "dict": "maintain_type",
        "type": "select"
      },
      {
        "prop": "year",
        "label": "项目年度",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "projectName",
        "label": "项目名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "budget",
        "label": "项目预算(万元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "category",
        "label": "项目类别",
        "required": false,
        "dict": "lib_category",
        "type": "select"
      },
      {
        "prop": "dredgeAmount",
        "label": "疏浚(万方)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "revetmentLength",
        "label": "护岸(米)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "beaconCount",
        "label": "航标(座)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "otherQuantity",
        "label": "其他工程量",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "航道名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelCode",
        "label": "航道编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "startStake",
        "label": "项目起点桩号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "endStake",
        "label": "项目终点桩号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "buildUnit",
        "label": "建设单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "necessity",
        "label": "必要性",
        "required": false,
        "type": "input"
      },
      {
        "prop": "implementContent",
        "label": "实施内容",
        "required": false,
        "type": "input"
      },
      {
        "prop": "attachment",
        "label": "附件",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "plan_year_key",
    "cn": "当年重点项目库",
    "group": "养护计划管理",
    "api": "plan/year-key",
    "columns": [
      {
        "prop": "libName",
        "label": "项目库名称"
      },
      {
        "prop": "year",
        "label": "项目年度",
        "dict": "year"
      },
      {
        "prop": "projectName",
        "label": "项目名称"
      },
      {
        "prop": "buildUnit",
        "label": "建设单位"
      },
      {
        "prop": "quantity",
        "label": "数量"
      },
      {
        "prop": "projectType",
        "label": "项目类型",
        "dict": "project_type"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "行政区划",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "year",
        "label": "项目年度",
        "mode": "eq",
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "projectName",
        "label": "项目名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "libName",
        "label": "项目库名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "year",
        "label": "项目年度",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "projectName",
        "label": "项目名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "buildUnit",
        "label": "建设单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "quantity",
        "label": "数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "projectType",
        "label": "项目类型",
        "required": false,
        "dict": "project_type",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      },
      {
        "prop": "sourceLibId",
        "label": "来源项目库",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "plan_budget",
    "cn": "例行资金预算",
    "group": "养护计划管理",
    "api": "plan/budget",
    "columns": [
      {
        "prop": "name",
        "label": "计划名称"
      },
      {
        "prop": "year",
        "label": "计划年度",
        "dict": "year"
      },
      {
        "prop": "amount",
        "label": "金额(万元)"
      },
      {
        "prop": "status",
        "label": "计划状态",
        "dict": "plan_status"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "行政区划",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "year",
        "label": "年份",
        "mode": "eq",
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "计划名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "计划名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "year",
        "label": "计划年度",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "amount",
        "label": "金额(万元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "计划状态",
        "required": false,
        "dict": "plan_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "plan_patrol",
    "cn": "巡查维护计划",
    "group": "养护计划管理",
    "api": "plan/patrol",
    "columns": [
      {
        "prop": "name",
        "label": "巡查维护计划名称"
      },
      {
        "prop": "dutyUnit",
        "label": "责任单位"
      },
      {
        "prop": "budget",
        "label": "资金预算额度(万)"
      },
      {
        "prop": "cycleStart",
        "label": "执行周期开始"
      },
      {
        "prop": "cycleEnd",
        "label": "执行周期结束"
      },
      {
        "prop": "issueStatus",
        "label": "下发状态",
        "dict": "issue_status"
      }
    ],
    "filters": [
      {
        "prop": "dutyUnit",
        "label": "责任单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "issueStatus",
        "label": "下发状态",
        "mode": "eq",
        "dict": "issue_status",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "计划名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "巡查维护计划名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "dutyUnit",
        "label": "责任单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "budget",
        "label": "资金预算额度(万)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "cycleStart",
        "label": "执行周期开始",
        "required": false,
        "type": "date"
      },
      {
        "prop": "cycleEnd",
        "label": "执行周期结束",
        "required": false,
        "type": "date"
      },
      {
        "prop": "issueStatus",
        "label": "下发状态",
        "required": false,
        "dict": "issue_status",
        "type": "select"
      },
      {
        "prop": "year",
        "label": "计划年度",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "patrolType",
        "label": "巡查类型",
        "required": false,
        "dict": "patrol_type",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "plan_patrol_timed",
    "cn": "巡查定时计划",
    "group": "养护计划管理",
    "api": "plan/patrol-timed",
    "columns": [
      {
        "prop": "name",
        "label": "定时计划名称"
      },
      {
        "prop": "dutyUnit",
        "label": "责任单位"
      },
      {
        "prop": "year",
        "label": "计划年度",
        "dict": "year"
      },
      {
        "prop": "issuedTasks",
        "label": "已下发任务"
      },
      {
        "prop": "finishedTasks",
        "label": "已完成任务"
      }
    ],
    "filters": [
      {
        "prop": "name",
        "label": "定时计划名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "行政区划",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "year",
        "label": "计划年度",
        "mode": "eq",
        "dict": "year",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "定时计划名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "dutyUnit",
        "label": "责任单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "year",
        "label": "计划年度",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "issuedTasks",
        "label": "已下发任务",
        "required": false,
        "type": "number"
      },
      {
        "prop": "finishedTasks",
        "label": "已完成任务",
        "required": false,
        "type": "number"
      },
      {
        "prop": "ruleDesc",
        "label": "执行规则",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "plan_file",
    "cn": "计划文件",
    "group": "养护计划管理",
    "api": "plan/file",
    "columns": [
      {
        "prop": "fileName",
        "label": "文件名称"
      },
      {
        "prop": "unitName",
        "label": "单位名称"
      },
      {
        "prop": "uploadDate",
        "label": "上传日期"
      }
    ],
    "filters": [
      {
        "prop": "category",
        "label": "文件类别",
        "mode": "eq",
        "dict": "plan_file_type",
        "type": "select"
      },
      {
        "prop": "fileName",
        "label": "文件名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "单位名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "category",
        "label": "文件类别",
        "required": false,
        "dict": "plan_file_type",
        "type": "select"
      },
      {
        "prop": "fileName",
        "label": "文件名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "uploadDate",
        "label": "上传日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "fileId",
        "label": "附件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "spec_project",
    "cn": "专项养护项目",
    "group": "专项养护管理",
    "api": "spec/project",
    "columns": [
      {
        "prop": "name",
        "label": "项目名称"
      },
      {
        "prop": "year",
        "label": "工程年度",
        "dict": "year"
      },
      {
        "prop": "projectType",
        "label": "项目类型",
        "dict": "maintain_type"
      },
      {
        "prop": "buildUnit",
        "label": "建设单位"
      },
      {
        "prop": "contractAmount",
        "label": "合同金额(万元)"
      },
      {
        "prop": "nodeStatus",
        "label": "工程节点",
        "dict": "spec_node"
      },
      {
        "prop": "updateTime2",
        "label": "更新时间",
        "width": 160
      }
    ],
    "filters": [
      {
        "prop": "year",
        "label": "年份",
        "mode": "eq",
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "nodeStatus",
        "label": "工程节点",
        "mode": "eq",
        "dict": "spec_node",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "项目名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "projectType",
        "label": "项目类型",
        "mode": "eq",
        "dict": "maintain_type",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "planName",
        "label": "计划名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "项目名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "year",
        "label": "工程年度",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "isProvince",
        "label": "是否省专项",
        "required": false,
        "dict": "yes_no",
        "type": "select"
      },
      {
        "prop": "projectType",
        "label": "项目类型",
        "required": false,
        "dict": "maintain_type",
        "type": "select"
      },
      {
        "prop": "projectCategory",
        "label": "项目类别",
        "required": false,
        "dict": "spec_category",
        "type": "select"
      },
      {
        "prop": "buildUnit",
        "label": "建设单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "establishDate",
        "label": "立项时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "tenderDate",
        "label": "招标时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "constructUnit",
        "label": "施工单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "superviseUnit",
        "label": "监理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "startDate",
        "label": "开工时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "endDate",
        "label": "完工时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "acceptDate",
        "label": "核验(竣工验收)时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "overview",
        "label": "工程概况",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "budget",
        "label": "项目预算(万元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "contractAmount",
        "label": "合同金额(万元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "drawingBudget",
        "label": "施工图预算(万元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "settleAmount",
        "label": "决算金额(万元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "balanceAmount",
        "label": "结余金额(万元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "paidAmount",
        "label": "累计支付(万元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "attachment",
        "label": "项目附件",
        "required": false,
        "type": "input"
      },
      {
        "prop": "nodeStatus",
        "label": "工程节点",
        "required": false,
        "dict": "spec_node",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "项目状态",
        "required": false,
        "dict": "project_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "spec_project_node",
    "cn": "项目节点",
    "group": "专项养护管理",
    "api": "spec/project-node",
    "columns": [
      {
        "prop": "nodeName",
        "label": "节点名称"
      },
      {
        "prop": "nodeDate",
        "label": "节点日期"
      },
      {
        "prop": "phase",
        "label": "所属阶段",
        "dict": "project_phase"
      },
      {
        "prop": "status",
        "label": "节点状态",
        "dict": "node_status"
      }
    ],
    "filters": [
      {
        "prop": "projectId",
        "label": "项目",
        "mode": "eq",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "projectId",
        "label": "项目ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "nodeCode",
        "label": "节点编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "nodeName",
        "label": "节点名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "nodeDate",
        "label": "节点日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "phase",
        "label": "所属阶段",
        "required": false,
        "dict": "project_phase",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "节点状态",
        "required": false,
        "dict": "node_status",
        "type": "select"
      },
      {
        "prop": "suggestionFile",
        "label": "项目建议书附件",
        "required": false,
        "type": "input"
      },
      {
        "prop": "basisFile",
        "label": "立项依据文件",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "spec_project_month",
    "cn": "项目月度进展",
    "group": "专项养护管理",
    "api": "spec/project-month",
    "columns": [
      {
        "prop": "month",
        "label": "填报月份"
      },
      {
        "prop": "finishRate",
        "label": "当月完成率(%)"
      },
      {
        "prop": "progress",
        "label": "本月进度(%)"
      },
      {
        "prop": "payAmount",
        "label": "支付金额(万)"
      },
      {
        "prop": "payItem",
        "label": "支付款项"
      }
    ],
    "filters": [
      {
        "prop": "projectId",
        "label": "项目",
        "mode": "eq",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "projectId",
        "label": "项目ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "month",
        "label": "填报月份",
        "required": false,
        "type": "input"
      },
      {
        "prop": "finishRate",
        "label": "当月完成率(%)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "progress",
        "label": "本月进度(%)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "payAmount",
        "label": "支付金额(万)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "payItem",
        "label": "支付款项",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "routine_project",
    "cn": "例行养护项目",
    "group": "例行养护管理",
    "api": "routine/project",
    "columns": [
      {
        "prop": "name",
        "label": "项目名称"
      },
      {
        "prop": "year",
        "label": "年份",
        "dict": "year"
      },
      {
        "prop": "projectType",
        "label": "项目类型",
        "dict": "project_type"
      },
      {
        "prop": "buildUnit",
        "label": "建设单位"
      },
      {
        "prop": "contractAmount",
        "label": "合同金额(万)"
      },
      {
        "prop": "nodeStatus",
        "label": "工程节点",
        "dict": "project_node"
      },
      {
        "prop": "updateTime2",
        "label": "更新时间",
        "width": 160
      }
    ],
    "filters": [
      {
        "prop": "year",
        "label": "年份",
        "mode": "eq",
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "nodeStatus",
        "label": "工程节点",
        "mode": "eq",
        "dict": "project_node",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "项目名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "项目名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "year",
        "label": "年份",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "projectType",
        "label": "项目类型",
        "required": false,
        "dict": "project_type",
        "type": "select"
      },
      {
        "prop": "buildUnit",
        "label": "建设单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "contractAmount",
        "label": "合同金额(万)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "nodeStatus",
        "label": "工程节点",
        "required": false,
        "dict": "project_node",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "项目状态",
        "required": false,
        "dict": "project_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "routine_month",
    "cn": "例行月度进展",
    "group": "例行养护管理",
    "api": "routine/month",
    "columns": [
      {
        "prop": "projectName",
        "label": "项目名称"
      },
      {
        "prop": "month",
        "label": "月份"
      },
      {
        "prop": "progress",
        "label": "本月进度(%)"
      },
      {
        "prop": "amount",
        "label": "实施资金(万)"
      },
      {
        "prop": "finishRate",
        "label": "完成率(%)"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "common_status"
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "month",
        "label": "月份",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "projectId",
        "label": "项目ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "projectName",
        "label": "项目名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "month",
        "label": "月份",
        "required": false,
        "type": "input"
      },
      {
        "prop": "progress",
        "label": "本月进度(%)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "amount",
        "label": "实施资金(万)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "finishRate",
        "label": "完成率(%)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "patrol_task",
    "cn": "巡查任务",
    "group": "例行养护管理",
    "api": "routine/patrol-task",
    "columns": [
      {
        "prop": "unitName",
        "label": "单位"
      },
      {
        "prop": "name",
        "label": "任务名称"
      },
      {
        "prop": "taskType",
        "label": "任务类型",
        "dict": "patrol_type"
      },
      {
        "prop": "month",
        "label": "月份"
      },
      {
        "prop": "startTime",
        "label": "任务开始时间"
      },
      {
        "prop": "endTime",
        "label": "任务结束时间"
      },
      {
        "prop": "status",
        "label": "任务状态",
        "dict": "task_status"
      }
    ],
    "filters": [
      {
        "prop": "district",
        "label": "行政区划",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "name",
        "label": "任务名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "taskType",
        "label": "任务类型",
        "mode": "eq",
        "dict": "patrol_type",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "任务状态",
        "mode": "eq",
        "dict": "task_status",
        "type": "select"
      },
      {
        "prop": "startTime",
        "label": "开始日期",
        "mode": "between",
        "type": "date"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "任务名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "taskType",
        "label": "任务类型",
        "required": false,
        "dict": "patrol_type",
        "type": "select"
      },
      {
        "prop": "month",
        "label": "月份",
        "required": false,
        "type": "input"
      },
      {
        "prop": "startTime",
        "label": "任务开始时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "endTime",
        "label": "任务结束时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "任务状态",
        "required": false,
        "dict": "task_status",
        "type": "select"
      },
      {
        "prop": "planId",
        "label": "来源计划",
        "required": false,
        "type": "number"
      },
      {
        "prop": "district",
        "label": "行政区划",
        "required": false,
        "type": "input"
      },
      {
        "prop": "handler",
        "label": "负责人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "finishTime",
        "label": "完成时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "patrol_record",
    "cn": "巡查记录",
    "group": "例行养护管理",
    "api": "routine/patrol-record",
    "columns": [
      {
        "prop": "name",
        "label": "巡查名称"
      },
      {
        "prop": "eventCategory",
        "label": "事件分类",
        "dict": "event_category"
      },
      {
        "prop": "patrolType",
        "label": "巡查类型",
        "dict": "patrol_type"
      },
      {
        "prop": "startTime",
        "label": "开始时间",
        "width": 160
      },
      {
        "prop": "endTime",
        "label": "结束时间",
        "width": 160
      },
      {
        "prop": "mileage",
        "label": "巡查里程(km)"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "task_status"
      }
    ],
    "filters": [
      {
        "prop": "eventCategory",
        "label": "事件分类",
        "mode": "eq",
        "dict": "event_category",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "巡查名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "startTime",
        "label": "开始日期",
        "mode": "between",
        "type": "date"
      }
    ],
    "form": [
      {
        "prop": "taskId",
        "label": "任务ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "巡查名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "eventCategory",
        "label": "事件分类",
        "required": false,
        "dict": "event_category",
        "type": "select"
      },
      {
        "prop": "patrolType",
        "label": "巡查类型",
        "required": false,
        "dict": "patrol_type",
        "type": "select"
      },
      {
        "prop": "startTime",
        "label": "开始时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "endTime",
        "label": "结束时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "mileage",
        "label": "巡查里程(km)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "task_status",
        "type": "select"
      },
      {
        "prop": "handler",
        "label": "处理人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "result",
        "label": "处理结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "fileId",
        "label": "附件",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "patrol_track",
    "cn": "巡查轨迹",
    "group": "例行养护管理",
    "api": "routine/patrol-track",
    "columns": [
      {
        "prop": "recordTime",
        "label": "记录时间",
        "width": 160
      },
      {
        "prop": "lng",
        "label": "经度"
      },
      {
        "prop": "lat",
        "label": "纬度"
      },
      {
        "prop": "speed",
        "label": "速率(km/h)"
      },
      {
        "prop": "mileage",
        "label": "里程(km)"
      }
    ],
    "filters": [
      {
        "prop": "taskId",
        "label": "任务",
        "mode": "eq",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "taskId",
        "label": "任务ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "recordTime",
        "label": "记录时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "lng",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "speed",
        "label": "速率(km/h)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "mileage",
        "label": "里程(km)",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "scale_plan",
    "cn": "航道养护计划尺度",
    "group": "航道养护尺度管理",
    "api": "scale/plan",
    "columns": [
      {
        "prop": "name",
        "label": "计划名称"
      },
      {
        "prop": "year",
        "label": "计划年份",
        "dict": "year"
      },
      {
        "prop": "reportDept",
        "label": "填报部门"
      },
      {
        "prop": "reportTime",
        "label": "填报时间",
        "width": 160
      },
      {
        "prop": "auditStatus",
        "label": "审核状态",
        "dict": "audit_status"
      },
      {
        "prop": "reportStatus",
        "label": "上报状态",
        "dict": "report_status"
      }
    ],
    "filters": [
      {
        "prop": "name",
        "label": "计划名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "year",
        "label": "年份",
        "mode": "eq",
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "reportStatus",
        "label": "上报状态",
        "mode": "eq",
        "dict": "report_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "计划名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "year",
        "label": "计划年份",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "reportDept",
        "label": "填报部门",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reportTime",
        "label": "填报时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "auditStatus",
        "label": "审核状态",
        "required": false,
        "dict": "audit_status",
        "type": "select"
      },
      {
        "prop": "reportStatus",
        "label": "上报状态",
        "required": false,
        "dict": "report_status",
        "type": "select"
      },
      {
        "prop": "auditUser",
        "label": "审核人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "auditTime",
        "label": "审核时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "scale_plan_detail",
    "cn": "计划尺度明细",
    "group": "航道养护尺度管理",
    "api": "scale/plan-detail",
    "columns": [
      {
        "prop": "channelName",
        "label": "航道名称"
      },
      {
        "prop": "sectionStart",
        "label": "区段起点里程"
      },
      {
        "prop": "sectionEnd",
        "label": "区段讫点里程"
      },
      {
        "prop": "levelName",
        "label": "航道等级",
        "dict": "channel_level"
      },
      {
        "prop": "length",
        "label": "长度(km)"
      },
      {
        "prop": "navWidth",
        "label": "通航宽度(m)"
      },
      {
        "prop": "minDepth",
        "label": "最小水深(m)"
      },
      {
        "prop": "bottomWidth",
        "label": "底宽(m)"
      },
      {
        "prop": "bendRadius",
        "label": "弯曲半径(m)"
      },
      {
        "prop": "designLevel",
        "label": "设计最低通航水位(m)"
      },
      {
        "prop": "guaranteeRate",
        "label": "保证率(%)"
      }
    ],
    "filters": [
      {
        "prop": "planId",
        "label": "计划",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "航道名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "planId",
        "label": "计划ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "channelName",
        "label": "航道名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sectionStart",
        "label": "区段起点里程",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sectionEnd",
        "label": "区段讫点里程",
        "required": false,
        "type": "input"
      },
      {
        "prop": "levelName",
        "label": "航道等级",
        "required": false,
        "dict": "channel_level",
        "type": "select"
      },
      {
        "prop": "length",
        "label": "长度(km)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "navWidth",
        "label": "通航宽度(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "minDepth",
        "label": "最小水深(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bottomWidth",
        "label": "底宽(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bendRadius",
        "label": "弯曲半径(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "designLevel",
        "label": "设计最低通航水位(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bottomElevation",
        "label": "底标高(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "guaranteeRate",
        "label": "保证率(%)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "manageUnit",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "waterStation",
        "label": "关联水位站",
        "required": false,
        "type": "input"
      },
      {
        "prop": "collectTime",
        "label": "采集时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "scale_actual",
    "cn": "航道实际维护尺度",
    "group": "航道养护尺度管理",
    "api": "scale/actual",
    "columns": [
      {
        "prop": "channelName",
        "label": "航道名称"
      },
      {
        "prop": "sectionStart",
        "label": "区段起点里程"
      },
      {
        "prop": "sectionEnd",
        "label": "区段讫点里程"
      },
      {
        "prop": "year",
        "label": "年份",
        "dict": "year"
      },
      {
        "prop": "quarter",
        "label": "季度",
        "dict": "quarter"
      },
      {
        "prop": "navWidth",
        "label": "通航宽度(m)"
      },
      {
        "prop": "minDepth",
        "label": "最小水深(m)"
      },
      {
        "prop": "bottomWidth",
        "label": "底宽(m)"
      },
      {
        "prop": "bendRadius",
        "label": "弯曲半径(m)"
      },
      {
        "prop": "collectTime",
        "label": "采集时间",
        "width": 160
      }
    ],
    "filters": [
      {
        "prop": "unitName",
        "label": "单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "year",
        "label": "年份",
        "mode": "eq",
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "quarter",
        "label": "季度",
        "mode": "eq",
        "dict": "quarter",
        "type": "select"
      },
      {
        "prop": "channelName",
        "label": "航道名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "航道名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sectionStart",
        "label": "区段起点里程",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sectionEnd",
        "label": "区段讫点里程",
        "required": false,
        "type": "input"
      },
      {
        "prop": "year",
        "label": "年份",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "quarter",
        "label": "季度",
        "required": false,
        "dict": "quarter",
        "type": "select"
      },
      {
        "prop": "navWidth",
        "label": "通航宽度(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "minDepth",
        "label": "最小水深(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bottomWidth",
        "label": "底宽(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bendRadius",
        "label": "弯曲半径(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "designLevel",
        "label": "设计最低通航水位(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bottomElevation",
        "label": "底标高(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "collectTime",
        "label": "采集时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "scale_compare",
    "cn": "航道尺度对比分析",
    "group": "航道养护尺度管理",
    "api": "scale/compare",
    "columns": [
      {
        "prop": "year",
        "label": "年份",
        "dict": "year"
      },
      {
        "prop": "quarter",
        "label": "季度",
        "dict": "quarter"
      },
      {
        "prop": "abnormalContent",
        "label": "异常内容"
      },
      {
        "prop": "unitName",
        "label": "责任单位"
      },
      {
        "prop": "handleStatus",
        "label": "处理状态",
        "dict": "handle_status"
      }
    ],
    "filters": [
      {
        "prop": "year",
        "label": "年份",
        "mode": "eq",
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "quarter",
        "label": "季度",
        "mode": "eq",
        "dict": "quarter",
        "type": "select"
      },
      {
        "prop": "handleStatus",
        "label": "处理状态",
        "mode": "eq",
        "dict": "handle_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "责任单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "year",
        "label": "年份",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "quarter",
        "label": "季度",
        "required": false,
        "dict": "quarter",
        "type": "select"
      },
      {
        "prop": "abnormalContent",
        "label": "异常内容",
        "required": false,
        "type": "input"
      },
      {
        "prop": "planValue",
        "label": "计划值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "actualValue",
        "label": "实际值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "threshold",
        "label": "告警阈值",
        "required": false,
        "type": "number"
      },
      {
        "prop": "handleStatus",
        "label": "处理状态",
        "required": false,
        "dict": "handle_status",
        "type": "select"
      },
      {
        "prop": "handleUser",
        "label": "处理人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "handleTime",
        "label": "处理时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "kb_doc",
    "cn": "养护资料库",
    "group": "养护知识库",
    "api": "kb/doc",
    "columns": [
      {
        "prop": "title",
        "label": "资料标题"
      },
      {
        "prop": "docNo",
        "label": "文号"
      },
      {
        "prop": "downloadCount",
        "label": "下载次数"
      },
      {
        "prop": "publishUnit",
        "label": "发布单位"
      },
      {
        "prop": "publishTime",
        "label": "发布时间"
      }
    ],
    "filters": [
      {
        "prop": "title",
        "label": "资料标题",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "docNo",
        "label": "文号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "docType",
        "label": "资料类型",
        "mode": "eq",
        "dict": "doc_type",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "title",
        "label": "资料标题",
        "required": true,
        "type": "input"
      },
      {
        "prop": "docNo",
        "label": "文号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "docType",
        "label": "资料类型",
        "required": false,
        "dict": "doc_type",
        "type": "select"
      },
      {
        "prop": "publishUnit",
        "label": "发布单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "publishTime",
        "label": "发布时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "downloadCount",
        "label": "下载次数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "fileId",
        "label": "附件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "content",
        "label": "摘要",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "kb_model",
    "cn": "行标博物馆",
    "group": "养护知识库",
    "api": "kb/model",
    "columns": [
      {
        "prop": "name",
        "label": "模型名称"
      },
      {
        "prop": "modelType",
        "label": "模型类型",
        "dict": "beacon_category"
      },
      {
        "prop": "standardNo",
        "label": "标准编号"
      },
      {
        "prop": "spec",
        "label": "规格"
      },
      {
        "prop": "material",
        "label": "材质"
      }
    ],
    "filters": [
      {
        "prop": "name",
        "label": "模型名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "modelType",
        "label": "模型类型",
        "mode": "eq",
        "dict": "beacon_category",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "name",
        "label": "模型名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "modelType",
        "label": "模型类型",
        "required": false,
        "dict": "beacon_category",
        "type": "select"
      },
      {
        "prop": "standardNo",
        "label": "标准编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "spec",
        "label": "规格",
        "required": false,
        "type": "input"
      },
      {
        "prop": "material",
        "label": "材质",
        "required": false,
        "type": "input"
      },
      {
        "prop": "imageUrl",
        "label": "模型图",
        "required": false,
        "type": "input"
      },
      {
        "prop": "modelUrl",
        "label": "3D模型地址",
        "required": false,
        "type": "input"
      },
      {
        "prop": "intro",
        "label": "说明",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "em_plan",
    "cn": "应急预案",
    "group": "应急抢通",
    "api": "em/plan",
    "columns": [
      {
        "prop": "name",
        "label": "预案名称"
      },
      {
        "prop": "creator",
        "label": "创建帐号"
      },
      {
        "prop": "createTime2",
        "label": "创建时间",
        "width": 160
      },
      {
        "prop": "unitName",
        "label": "单位"
      },
      {
        "prop": "dept",
        "label": "部门"
      },
      {
        "prop": "drillStatus",
        "label": "演习状态",
        "dict": "drill_status"
      }
    ],
    "filters": [
      {
        "prop": "name",
        "label": "预案名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "drillStatus",
        "label": "演习状态",
        "mode": "eq",
        "dict": "drill_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dept",
        "label": "部门",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "预案名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "creator",
        "label": "创建帐号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "createTime2",
        "label": "创建时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "drillStatus",
        "label": "演习状态",
        "required": false,
        "dict": "drill_status",
        "type": "select"
      },
      {
        "prop": "level",
        "label": "预案等级",
        "required": false,
        "dict": "em_level",
        "type": "select"
      },
      {
        "prop": "content",
        "label": "预案内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "fileId",
        "label": "附件",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "em_task",
    "cn": "应急任务",
    "group": "应急抢通",
    "api": "em/task",
    "columns": [
      {
        "prop": "name",
        "label": "工程名称"
      },
      {
        "prop": "dutyDept",
        "label": "责任部门"
      },
      {
        "prop": "actualAmount",
        "label": "实际经费(万)"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "em_task_status"
      },
      {
        "prop": "nodeStatus",
        "label": "节点",
        "dict": "project_node"
      }
    ],
    "filters": [
      {
        "prop": "name",
        "label": "工程名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "责任单位",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "em_task_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "责任单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "工程名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "dutyDept",
        "label": "责任部门",
        "required": false,
        "type": "input"
      },
      {
        "prop": "actualAmount",
        "label": "实际经费(万)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "em_task_status",
        "type": "select"
      },
      {
        "prop": "nodeStatus",
        "label": "节点",
        "required": false,
        "dict": "project_node",
        "type": "select"
      },
      {
        "prop": "startTime",
        "label": "开始时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "endTime",
        "label": "结束时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "content",
        "label": "任务内容",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "em_spare",
    "cn": "备品库存",
    "group": "应急抢通",
    "api": "em/spare",
    "columns": [
      {
        "prop": "name",
        "label": "备品名称"
      },
      {
        "prop": "spareType",
        "label": "备品类型",
        "dict": "spare_type"
      },
      {
        "prop": "spec",
        "label": "规格型号"
      },
      {
        "prop": "quantity",
        "label": "库存数量"
      },
      {
        "prop": "unit",
        "label": "单位"
      },
      {
        "prop": "warnQuantity",
        "label": "预警数量"
      },
      {
        "prop": "unitName",
        "label": "管理单位"
      }
    ],
    "filters": [
      {
        "prop": "spareType",
        "label": "备品类型",
        "mode": "eq",
        "dict": "spare_type",
        "type": "select"
      },
      {
        "prop": "name",
        "label": "备品名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "备品名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "spareType",
        "label": "备品类型",
        "required": false,
        "dict": "spare_type",
        "type": "select"
      },
      {
        "prop": "spec",
        "label": "规格型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "quantity",
        "label": "库存数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unit",
        "label": "单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "warnQuantity",
        "label": "预警数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "location",
        "label": "存放地点",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "em_spare_record",
    "cn": "备品出入库记录",
    "group": "应急抢通",
    "api": "em/spare-record",
    "columns": [
      {
        "prop": "spareName",
        "label": "备品名称"
      },
      {
        "prop": "bizType",
        "label": "出入库类型",
        "dict": "spare_biz"
      },
      {
        "prop": "quantity",
        "label": "数量"
      },
      {
        "prop": "unit",
        "label": "单位"
      },
      {
        "prop": "operateTime",
        "label": "操作时间",
        "width": 160
      },
      {
        "prop": "operator",
        "label": "操作人"
      }
    ],
    "filters": [
      {
        "prop": "spareId",
        "label": "备品",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "bizType",
        "label": "出入库类型",
        "mode": "eq",
        "dict": "spare_biz",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "spareId",
        "label": "备品ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "spareName",
        "label": "备品名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bizType",
        "label": "出入库类型",
        "required": false,
        "dict": "spare_biz",
        "type": "select"
      },
      {
        "prop": "quantity",
        "label": "数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unit",
        "label": "单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "operateTime",
        "label": "操作时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "operator",
        "label": "操作人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "tech_check",
    "cn": "养护技术核查",
    "group": "养护技术核查",
    "api": "check/record",
    "columns": [
      {
        "prop": "name",
        "label": "考核表名称"
      },
      {
        "prop": "dept",
        "label": "部门"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "check_status"
      }
    ],
    "filters": [
      {
        "prop": "name",
        "label": "考核表名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "check_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "unitId",
        "label": "管理单位ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dept",
        "label": "部门",
        "required": false,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "考核表名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "year",
        "label": "年度",
        "required": false,
        "dict": "year",
        "type": "select"
      },
      {
        "prop": "createUser",
        "label": "创建人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "check_status",
        "type": "select"
      },
      {
        "prop": "reportTime",
        "label": "上报时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "score",
        "label": "得分",
        "required": false,
        "type": "number"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "report_custom",
    "cn": "自定义报表",
    "group": "统计分析",
    "api": "report/custom",
    "columns": [
      {
        "prop": "name",
        "label": "报表名称"
      },
      {
        "prop": "bizType",
        "label": "业务类型",
        "dict": "report_biz"
      },
      {
        "prop": "creator",
        "label": "创建人"
      }
    ],
    "filters": [
      {
        "prop": "name",
        "label": "报表名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "name",
        "label": "报表名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "bizType",
        "label": "业务类型",
        "required": false,
        "dict": "report_biz",
        "type": "select"
      },
      {
        "prop": "columnsJson",
        "label": "列定义",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "creator",
        "label": "创建人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "common_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "alm_alarm",
    "cn": "统一告警",
    "group": "告警处置",
    "api": "alm/alarm",
    "columns": [
      {
        "prop": "alarmNo",
        "label": "告警编号"
      },
      {
        "prop": "alarmType",
        "label": "告警类型"
      },
      {
        "prop": "alarmLevel",
        "label": "一般/较重/严重"
      },
      {
        "prop": "bizType",
        "label": "业务对象类型"
      },
      {
        "prop": "title",
        "label": "告警标题"
      },
      {
        "prop": "geom",
        "label": "告警空间点"
      }
    ],
    "filters": [
      {
        "prop": "alarmNo",
        "label": "告警编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "alarmType",
        "label": "告警类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "alarmNo",
        "label": "告警编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmDomain",
        "label": "来源域：beacon/terminal/scale/silt/geofence/",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmType",
        "label": "告警类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmLevel",
        "label": "一般/较重/严重",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bizType",
        "label": "业务对象类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bizId",
        "label": "业务对象主键",
        "required": false,
        "type": "number"
      },
      {
        "prop": "title",
        "label": "告警标题",
        "required": false,
        "type": "input"
      },
      {
        "prop": "content",
        "label": "告警内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "lon",
        "label": "告警位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "告警位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "告警空间点",
        "required": false,
        "type": "input"
      },
      {
        "prop": "detectTime",
        "label": "发现时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "detectSource",
        "label": "自动识别/人工上报/巡查发现",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "pending/dispatched/handling/closed/inval",
        "required": false,
        "type": "input"
      },
      {
        "prop": "currentHandlerId",
        "label": "当前处置人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "pushChannels",
        "label": "推送渠道",
        "required": false,
        "type": "input"
      },
      {
        "prop": "closedAt",
        "label": "销号时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "alm_disposal",
    "cn": "告警处置",
    "group": "告警处置",
    "api": "alm/disposal",
    "columns": [
      {
        "prop": "dispatchNo",
        "label": "派单编号"
      },
      {
        "prop": "dispatchType",
        "label": "派单方式"
      },
      {
        "prop": "deadline",
        "label": "处置时限"
      },
      {
        "prop": "result",
        "label": "处置结果"
      },
      {
        "prop": "reviewStatus",
        "label": "复核状态"
      },
      {
        "prop": "reviewAt",
        "label": "review_at"
      }
    ],
    "filters": [
      {
        "prop": "dispatchNo",
        "label": "派单编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "dispatchType",
        "label": "派单方式",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "alarmId",
        "label": "alarm_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dispatchNo",
        "label": "派单编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dispatchType",
        "label": "派单方式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "assigneeId",
        "label": "处置人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "assigneeOrgId",
        "label": "处置机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "deadline",
        "label": "处置时限",
        "required": false,
        "type": "input"
      },
      {
        "prop": "receiveAt",
        "label": "接收时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "handleAt",
        "label": "处置时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "measure",
        "label": "处置措施",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "result",
        "label": "处置结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reviewStatus",
        "label": "复核状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reviewerId",
        "label": "复核人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reviewAt",
        "label": "review_at",
        "required": false,
        "type": "input"
      },
      {
        "prop": "closeAt",
        "label": "销号时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "attachmentIds",
        "label": "附件",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "bcn_terminal_bind",
    "cn": "航标终端绑定",
    "group": "航标管理",
    "api": "bcn/terminal-bind",
    "columns": [
      {
        "prop": "bindType",
        "label": "绑定类型"
      },
      {
        "prop": "operator",
        "label": "操作人"
      },
      {
        "prop": "status",
        "label": "状态"
      },
      {
        "prop": "attachmentIds",
        "label": "附件"
      }
    ],
    "filters": [
      {
        "prop": "bindType",
        "label": "绑定类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "operator",
        "label": "操作人",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "beaconId",
        "label": "beacon_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "terminalId",
        "label": "terminal_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bindType",
        "label": "绑定类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bindAt",
        "label": "绑定时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "unbindAt",
        "label": "解绑时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "bindReason",
        "label": "绑定 解绑原因",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "operator",
        "label": "操作人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "approvalInstanceId",
        "label": "审批实例",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "attachmentIds",
        "label": "附件",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "bcn_terminal_alarm",
    "cn": "终端异常告警",
    "group": "航标管理",
    "api": "bcn/terminal-alarm",
    "columns": [
      {
        "prop": "alarmType",
        "label": "类型"
      },
      {
        "prop": "alarmLevel",
        "label": "等级"
      },
      {
        "prop": "alarmValue",
        "label": "实测值"
      },
      {
        "prop": "thresholdValue",
        "label": "阈值"
      },
      {
        "prop": "firstAt",
        "label": "首次发生"
      },
      {
        "prop": "lastAt",
        "label": "最近发生"
      }
    ],
    "filters": [
      {
        "prop": "alarmType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "alarmLevel",
        "label": "等级",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "almAlarmId",
        "label": "alm_alarm_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "terminalId",
        "label": "terminal_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "beaconId",
        "label": "beacon_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "alarmType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmLevel",
        "label": "等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmValue",
        "label": "实测值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "thresholdValue",
        "label": "阈值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "firstAt",
        "label": "首次发生",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lastAt",
        "label": "最近发生",
        "required": false,
        "type": "input"
      },
      {
        "prop": "duration",
        "label": "持续时长",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "bcn_beacon_alarm",
    "cn": "航标异常告警",
    "group": "航标管理",
    "api": "bcn/beacon-alarm",
    "columns": [
      {
        "prop": "alarmType",
        "label": "类型"
      },
      {
        "prop": "alarmLevel",
        "label": "等级"
      },
      {
        "prop": "detectSource",
        "label": "来源"
      },
      {
        "prop": "affectRange",
        "label": "影响范围"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "alarmType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "alarmLevel",
        "label": "等级",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "almAlarmId",
        "label": "alm_alarm_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "beaconId",
        "label": "beacon_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "alarmType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmLevel",
        "label": "等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "detectSource",
        "label": "来源",
        "required": false,
        "type": "input"
      },
      {
        "prop": "detectAt",
        "label": "识别时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "lon",
        "label": "异常位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "异常位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "异常位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "affectRange",
        "label": "影响范围",
        "required": false,
        "type": "input"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "snapshot",
        "label": "现场快照",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "bcn_beacon_shift_advice",
    "cn": "移标建议",
    "group": "航标管理",
    "api": "bcn/beacon-shift-advice",
    "columns": [
      {
        "prop": "triggerType",
        "label": "触发类型"
      },
      {
        "prop": "adjustDirection",
        "label": "调整方向"
      },
      {
        "prop": "confidence",
        "label": "置信度"
      },
      {
        "prop": "status",
        "label": "状态"
      },
      {
        "prop": "reviewAt",
        "label": "审核信息"
      }
    ],
    "filters": [
      {
        "prop": "triggerType",
        "label": "触发类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "adjustDirection",
        "label": "调整方向",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "beaconId",
        "label": "beacon_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "triggerType",
        "label": "触发类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "surveyId",
        "label": "关联探测成果",
        "required": false,
        "type": "number"
      },
      {
        "prop": "silFeatureId",
        "label": "关联淤积特征",
        "required": false,
        "type": "number"
      },
      {
        "prop": "currentDepth",
        "label": "当前水深",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltThickness",
        "label": "淤积厚度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "adviceLon",
        "label": "建议位置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "adviceLat",
        "label": "建议位置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "adviceGeom",
        "label": "建议位置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "adjustDirection",
        "label": "调整方向",
        "required": false,
        "type": "input"
      },
      {
        "prop": "shiftDistance",
        "label": "移动距离",
        "required": false,
        "type": "number"
      },
      {
        "prop": "schemeDesc",
        "label": "布设优化方案",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "confidence",
        "label": "置信度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reviewerId",
        "label": "审核信息",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reviewAt",
        "label": "审核信息",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "bcn_beacon_replace",
    "cn": "航标更换",
    "group": "航标管理",
    "api": "bcn/beacon-replace",
    "columns": [
      {
        "prop": "replaceNo",
        "label": "replace_no"
      },
      {
        "prop": "newBeaconCode",
        "label": "新标信息"
      },
      {
        "prop": "newBeaconType",
        "label": "新标信息"
      },
      {
        "prop": "newLightChar",
        "label": "新标信息"
      },
      {
        "prop": "oldRecoverStatus",
        "label": "旧标回收状态"
      },
      {
        "prop": "acceptanceResult",
        "label": "验收结果"
      }
    ],
    "filters": [
      {
        "prop": "replaceNo",
        "label": "replace_no",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "newBeaconCode",
        "label": "新标信息",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "replaceNo",
        "label": "replace_no",
        "required": false,
        "type": "input"
      },
      {
        "prop": "beaconId",
        "label": "beacon_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "replaceReason",
        "label": "更换原因",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "oldSnapshot",
        "label": "JSON 旧标信息",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "newBeaconCode",
        "label": "新标信息",
        "required": false,
        "type": "input"
      },
      {
        "prop": "newBeaconType",
        "label": "新标信息",
        "required": false,
        "type": "input"
      },
      {
        "prop": "newLightChar",
        "label": "新标信息",
        "required": false,
        "type": "input"
      },
      {
        "prop": "newGeom",
        "label": "新标信息",
        "required": false,
        "type": "number"
      },
      {
        "prop": "applyUserId",
        "label": "申请人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "approvalInstanceId",
        "label": "审批实例",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dispatchTaskId",
        "label": "派工任务",
        "required": false,
        "type": "number"
      },
      {
        "prop": "materialOutboundId",
        "label": "物资领用出库",
        "required": false,
        "type": "number"
      },
      {
        "prop": "oldRecoverStatus",
        "label": "旧标回收状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "newSetDate",
        "label": "新标布设日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "acceptanceResult",
        "label": "验收结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "archiveAt",
        "label": "归档时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "bcn_beacon_change",
    "cn": "航标异动",
    "group": "航标管理",
    "api": "bcn/beacon-change",
    "columns": [
      {
        "prop": "changeType",
        "label": "类型"
      },
      {
        "prop": "operator",
        "label": "操作人"
      }
    ],
    "filters": [
      {
        "prop": "changeType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "operator",
        "label": "操作人",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "beaconId",
        "label": "beacon_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "changeType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "beforeSnapshot",
        "label": "JSON",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "afterSnapshot",
        "label": "JSON",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "changeAt",
        "label": "变更时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "reason",
        "label": "变更原因",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "operator",
        "label": "操作人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "approvalInstanceId",
        "label": "审批实例",
        "required": false,
        "type": "number"
      },
      {
        "prop": "relatedBizId",
        "label": "关联业务",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "bcn_beacon_waterdepth",
    "cn": "航标周边水深",
    "group": "航标管理",
    "api": "bcn/beacon-waterdepth",
    "columns": [
      {
        "prop": "terrainChange",
        "label": "地形变化"
      },
      {
        "prop": "shallowFlag",
        "label": "是否浅点"
      },
      {
        "prop": "dataSource",
        "label": "数据来源"
      }
    ],
    "filters": [
      {
        "prop": "terrainChange",
        "label": "地形变化",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shallowFlag",
        "label": "是否浅点",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "beaconId",
        "label": "beacon_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "surveyId",
        "label": "关联尺度探测",
        "required": false,
        "type": "number"
      },
      {
        "prop": "surveyDate",
        "label": "测量日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "depthValue",
        "label": "水深",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltThickness",
        "label": "淤积厚度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "terrainChange",
        "label": "地形变化",
        "required": false,
        "type": "input"
      },
      {
        "prop": "shallowFlag",
        "label": "是否浅点",
        "required": false,
        "type": "input"
      },
      {
        "prop": "geom",
        "label": "监测位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dataSource",
        "label": "数据来源",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "bcn_beacon_material",
    "cn": "航标器材配置",
    "group": "航标管理",
    "api": "bcn/beacon-material",
    "columns": [
      {
        "prop": "replaceCycle",
        "label": "更换周期"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "replaceCycle",
        "label": "更换周期",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "beaconId",
        "label": "beacon_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "materialId",
        "label": "material_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "configQty",
        "label": "配置数量",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "installDate",
        "label": "安装日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "replaceCycle",
        "label": "更换周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lastReplaceDate",
        "label": "最近更换日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "shp_certificate",
    "cn": "船舶证书",
    "group": "工作船舶",
    "api": "shp/certificate",
    "columns": [
      {
        "prop": "certType",
        "label": "证书类型"
      },
      {
        "prop": "certNo",
        "label": "证书编号"
      },
      {
        "prop": "issueOrg",
        "label": "发证机构"
      },
      {
        "prop": "validFrom",
        "label": "有效期"
      },
      {
        "prop": "validTo",
        "label": "有效期"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "certType",
        "label": "证书类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "certNo",
        "label": "证书编号",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "shipId",
        "label": "ship_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "certType",
        "label": "证书类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "certNo",
        "label": "证书编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "issueOrg",
        "label": "发证机构",
        "required": false,
        "type": "input"
      },
      {
        "prop": "issueDate",
        "label": "发证日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "validFrom",
        "label": "有效期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "validTo",
        "label": "有效期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "fileId",
        "label": "证书附件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mon_station",
    "cn": "监测站点",
    "group": "监测站点",
    "api": "mon/station",
    "columns": [
      {
        "prop": "stationCode",
        "label": "站点编号"
      },
      {
        "prop": "stationName",
        "label": "站点名称"
      },
      {
        "prop": "geom",
        "label": "空间点位"
      },
      {
        "prop": "regionCode",
        "label": "所属区域"
      },
      {
        "prop": "monitorElements",
        "label": "监测要素汇总"
      },
      {
        "prop": "deviceModel",
        "label": "设备型号"
      }
    ],
    "filters": [
      {
        "prop": "stationCode",
        "label": "站点编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "stationName",
        "label": "站点名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "stationCode",
        "label": "站点编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "stationName",
        "label": "站点名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "stationType",
        "label": "水位站/流速站/水文泥沙站/气象站/雷达站/视频监控点",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lon",
        "label": "经度、纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "经度、纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "空间点位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "regionCode",
        "label": "所属区域",
        "required": false,
        "type": "input"
      },
      {
        "prop": "mileage",
        "label": "里程位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "channelId",
        "label": "所属航道",
        "required": false,
        "type": "number"
      },
      {
        "prop": "monitorElements",
        "label": "监测要素汇总",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceModel",
        "label": "设备型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "defaultDatum",
        "label": "默认基准",
        "required": false,
        "type": "input"
      },
      {
        "prop": "commMode",
        "label": "通信方式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "maintOrgId",
        "label": "维护单位",
        "required": false,
        "type": "number"
      },
      {
        "prop": "useDate",
        "label": "投用时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "runStatus",
        "label": "在线/离线/故障/停用",
        "required": false,
        "type": "input"
      },
      {
        "prop": "videoStreamUrl",
        "label": "视频流地址",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "启用/停用",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mon_station_metric",
    "cn": "站点监测要素",
    "group": "监测站点",
    "api": "mon/station-metric",
    "columns": [
      {
        "prop": "metricCode",
        "label": "要素编码"
      },
      {
        "prop": "metricName",
        "label": "要素名称"
      },
      {
        "prop": "unit",
        "label": "单位"
      },
      {
        "prop": "precision",
        "label": "精度"
      },
      {
        "prop": "validMin",
        "label": "有效范围"
      },
      {
        "prop": "validMax",
        "label": "有效范围"
      }
    ],
    "filters": [
      {
        "prop": "metricCode",
        "label": "要素编码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "metricName",
        "label": "要素名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "stationId",
        "label": "station_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "metricCode",
        "label": "要素编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "metricName",
        "label": "要素名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unit",
        "label": "单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "precision",
        "label": "精度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sampleInterval",
        "label": "采样间隔",
        "required": false,
        "type": "number"
      },
      {
        "prop": "validMin",
        "label": "有效范围",
        "required": false,
        "type": "input"
      },
      {
        "prop": "validMax",
        "label": "有效范围",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmThreshold",
        "label": "JSON 告警阈值",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mon_observation",
    "cn": "监测观测数据",
    "group": "监测站点",
    "api": "mon/observation",
    "columns": [
      {
        "prop": "metricCode",
        "label": "要素"
      },
      {
        "prop": "obsValue",
        "label": "观测值"
      },
      {
        "prop": "qualityFlag",
        "label": "质量标记"
      },
      {
        "prop": "dataSource",
        "label": "来源"
      }
    ],
    "filters": [
      {
        "prop": "metricCode",
        "label": "要素",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "obsValue",
        "label": "观测值",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "stationId",
        "label": "station_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "metricCode",
        "label": "要素",
        "required": false,
        "type": "input"
      },
      {
        "prop": "obsTime",
        "label": "观测时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "obsValue",
        "label": "观测值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "qualityFlag",
        "label": "质量标记",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataSource",
        "label": "来源",
        "required": false,
        "type": "input"
      },
      {
        "prop": "rawJson",
        "label": "原始数据",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "mon_data_supplement",
    "cn": "监测数据补录",
    "group": "监测站点",
    "api": "mon/data-supplement",
    "columns": [
      {
        "prop": "metricCode",
        "label": "要素"
      },
      {
        "prop": "startTime",
        "label": "断线时段"
      },
      {
        "prop": "endTime",
        "label": "断线时段"
      },
      {
        "prop": "fillValue",
        "label": "补录值"
      },
      {
        "prop": "operator",
        "label": "操作人"
      },
      {
        "prop": "verifyStatus",
        "label": "校验状态"
      }
    ],
    "filters": [
      {
        "prop": "metricCode",
        "label": "要素",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "startTime",
        "label": "断线时段",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "stationId",
        "label": "station_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "metricCode",
        "label": "要素",
        "required": false,
        "type": "input"
      },
      {
        "prop": "startTime",
        "label": "断线时段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "endTime",
        "label": "断线时段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "method",
        "label": "方式",
        "required": false,
        "type": "number"
      },
      {
        "prop": "fillValue",
        "label": "补录值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "fillCount",
        "label": "补录条数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "operator",
        "label": "操作人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reason",
        "label": "补录原因",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "verifyStatus",
        "label": "校验状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "verifyBy",
        "label": "校验人",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mon_data_quality",
    "cn": "监测数据质控",
    "group": "监测站点",
    "api": "mon/data-quality",
    "columns": [
      {
        "prop": "metricCode",
        "label": "metric_code"
      },
      {
        "prop": "issueType",
        "label": "问题"
      },
      {
        "prop": "handleMethod",
        "label": "处理方式"
      },
      {
        "prop": "handleResult",
        "label": "处理结果"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "metricCode",
        "label": "metric_code",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "issueType",
        "label": "问题",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "stationId",
        "label": "station_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "metricCode",
        "label": "metric_code",
        "required": false,
        "type": "input"
      },
      {
        "prop": "checkTime",
        "label": "检查时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "issueType",
        "label": "问题",
        "required": false,
        "type": "input"
      },
      {
        "prop": "issueDesc",
        "label": "描述",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "issueCount",
        "label": "数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "handleMethod",
        "label": "处理方式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "handleResult",
        "label": "处理结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mon_device_runtime",
    "cn": "监测设备运行",
    "group": "监测站点",
    "api": "mon/device-runtime",
    "columns": [
      {
        "prop": "onlineStatus",
        "label": "在线状态"
      },
      {
        "prop": "signalStrength",
        "label": "信号强度"
      },
      {
        "prop": "alarmFlag",
        "label": "是否告警"
      }
    ],
    "filters": [
      {
        "prop": "onlineStatus",
        "label": "在线状态",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "signalStrength",
        "label": "信号强度",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "stationId",
        "label": "station_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reportTime",
        "label": "上报时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "onlineStatus",
        "label": "在线状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "signalStrength",
        "label": "信号强度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "supplyVoltage",
        "label": "供电电压",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dataInterval",
        "label": "上报间隔",
        "required": false,
        "type": "number"
      },
      {
        "prop": "missingCount",
        "label": "缺测条数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "alarmFlag",
        "label": "是否告警",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "chn_segment",
    "cn": "航段",
    "group": "航道尺度",
    "api": "chn/segment",
    "columns": [
      {
        "prop": "segmentCode",
        "label": "segment_code"
      },
      {
        "prop": "segmentName",
        "label": "航段名称"
      },
      {
        "prop": "segmentType",
        "label": "类型"
      }
    ],
    "filters": [
      {
        "prop": "segmentCode",
        "label": "segment_code",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "segmentName",
        "label": "航段名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "channelId",
        "label": "channel_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentCode",
        "label": "segment_code",
        "required": false,
        "type": "input"
      },
      {
        "prop": "segmentName",
        "label": "航段名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "startMileage",
        "label": "起止里程",
        "required": false,
        "type": "number"
      },
      {
        "prop": "endMileage",
        "label": "起止里程",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "designDepth",
        "label": "设计尺度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "designWidth",
        "label": "设计尺度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "designBendRadius",
        "label": "设计尺度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "maintDepth",
        "label": "维护尺度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "maintWidth",
        "label": "维护尺度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "maintBendRadius",
        "label": "维护尺度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "GEO_LINE 航段范围",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "chn_scale_standard",
    "cn": "尺度标准",
    "group": "航道尺度",
    "api": "chn/scale-standard",
    "columns": [
      {
        "prop": "standardType",
        "label": "类型"
      },
      {
        "prop": "navLevel",
        "label": "通航等级"
      },
      {
        "prop": "effectiveFrom",
        "label": "有效期"
      },
      {
        "prop": "effectiveTo",
        "label": "有效期"
      },
      {
        "prop": "version",
        "label": "版本"
      },
      {
        "prop": "approveStatus",
        "label": "审批状态"
      }
    ],
    "filters": [
      {
        "prop": "standardType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "navLevel",
        "label": "通航等级",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "standardType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "depth",
        "label": "水深",
        "required": false,
        "type": "number"
      },
      {
        "prop": "width",
        "label": "宽度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bendRadius",
        "label": "弯曲半径",
        "required": false,
        "type": "number"
      },
      {
        "prop": "navLevel",
        "label": "通航等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "effectiveFrom",
        "label": "有效期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "effectiveTo",
        "label": "有效期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "version",
        "label": "版本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "approveStatus",
        "label": "审批状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "chn_section",
    "cn": "航道断面",
    "group": "航道尺度",
    "api": "chn/section",
    "columns": [
      {
        "prop": "sectionNo",
        "label": "断面号"
      },
      {
        "prop": "waterLevel",
        "label": "水位"
      }
    ],
    "filters": [
      {
        "prop": "sectionNo",
        "label": "断面号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "waterLevel",
        "label": "水位",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "surveyId",
        "label": "survey_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "mileage",
        "label": "里程",
        "required": false,
        "type": "number"
      },
      {
        "prop": "sectionNo",
        "label": "断面号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "waterLevel",
        "label": "水位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sectionPoints",
        "label": "JSON 断面点列",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "width",
        "label": "断面宽度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "area",
        "label": "断面面积",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "GEO_LINE 断面线",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "chn_shoal",
    "cn": "浅点",
    "group": "航道尺度",
    "api": "chn/shoal",
    "columns": [
      {
        "prop": "shoalName",
        "label": "浅点名称"
      },
      {
        "prop": "changeTrend",
        "label": "变化趋势"
      },
      {
        "prop": "severity",
        "label": "严重程度"
      }
    ],
    "filters": [
      {
        "prop": "shoalName",
        "label": "浅点名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "changeTrend",
        "label": "变化趋势",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "surveyId",
        "label": "survey_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shoalName",
        "label": "浅点名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "depth",
        "label": "水深",
        "required": false,
        "type": "number"
      },
      {
        "prop": "area",
        "label": "面积",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltThickness",
        "label": "淤积厚度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "changeTrend",
        "label": "变化趋势",
        "required": false,
        "type": "input"
      },
      {
        "prop": "severity",
        "label": "严重程度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lon",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "位置",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "chn_scale_threshold",
    "cn": "尺度预警阈值",
    "group": "航道尺度",
    "api": "chn/scale-threshold",
    "columns": [
      {
        "prop": "channelLevel",
        "label": "航道等级"
      },
      {
        "prop": "season",
        "label": "季节"
      },
      {
        "prop": "warnLevel",
        "label": "预警等级"
      },
      {
        "prop": "effectiveFrom",
        "label": "有效期"
      },
      {
        "prop": "effectiveTo",
        "label": "有效期"
      },
      {
        "prop": "version",
        "label": "版本"
      }
    ],
    "filters": [
      {
        "prop": "channelLevel",
        "label": "航道等级",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "season",
        "label": "季节",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "channelLevel",
        "label": "航道等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "season",
        "label": "季节",
        "required": false,
        "type": "input"
      },
      {
        "prop": "depthMin",
        "label": "水深下限",
        "required": false,
        "type": "number"
      },
      {
        "prop": "widthMin",
        "label": "宽度下限",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bendRadiusMin",
        "label": "弯曲半径下限",
        "required": false,
        "type": "number"
      },
      {
        "prop": "warnLevel",
        "label": "预警等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "effectiveFrom",
        "label": "有效期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "effectiveTo",
        "label": "有效期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "version",
        "label": "版本",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "chn_guarantee_stat",
    "cn": "尺度保证率统计",
    "group": "航道尺度",
    "api": "chn/guarantee-stat",
    "columns": [
      {
        "prop": "periodType",
        "label": "周期类型"
      },
      {
        "prop": "period",
        "label": "周期值"
      },
      {
        "prop": "regionCode",
        "label": "区域"
      },
      {
        "prop": "rankNo",
        "label": "排名"
      },
      {
        "prop": "score",
        "label": "得分"
      }
    ],
    "filters": [
      {
        "prop": "periodType",
        "label": "周期类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "period",
        "label": "周期值",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "periodType",
        "label": "周期类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "period",
        "label": "周期值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "regionCode",
        "label": "区域",
        "required": false,
        "type": "input"
      },
      {
        "prop": "orgId",
        "label": "机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentId",
        "label": "航段",
        "required": false,
        "type": "number"
      },
      {
        "prop": "totalCount",
        "label": "统计总次数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "qualifiedCount",
        "label": "达标次数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "guaranteeRate",
        "label": "保证率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reachingRate",
        "label": "达标率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "excellentRate",
        "label": "优良率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "rankNo",
        "label": "排名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "score",
        "label": "得分",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pln_plan_adjust",
    "cn": "计划审批调整",
    "group": "养护计划",
    "api": "pln/plan-adjust",
    "columns": [
      {
        "prop": "adjustType",
        "label": "类型"
      },
      {
        "prop": "applyBy",
        "label": "申请人"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "adjustType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "applyBy",
        "label": "申请人",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "planId",
        "label": "plan_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "adjustType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "beforeSnapshot",
        "label": "JSON",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "afterSnapshot",
        "label": "JSON",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "reason",
        "label": "原因",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "applyBy",
        "label": "申请人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "approvalInstanceId",
        "label": "审批实例",
        "required": false,
        "type": "number"
      },
      {
        "prop": "adjustAt",
        "label": "调整时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pln_task",
    "cn": "养护生产任务",
    "group": "养护计划",
    "api": "pln/task",
    "columns": [
      {
        "prop": "taskNo",
        "label": "task_no"
      },
      {
        "prop": "taskName",
        "label": "任务名称"
      },
      {
        "prop": "taskType",
        "label": "类型"
      },
      {
        "prop": "workScope",
        "label": "作业范围"
      },
      {
        "prop": "engineeringQty",
        "label": "工程量"
      },
      {
        "prop": "deadline",
        "label": "完成时限"
      }
    ],
    "filters": [
      {
        "prop": "taskNo",
        "label": "task_no",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "taskName",
        "label": "任务名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "taskNo",
        "label": "task_no",
        "required": false,
        "type": "input"
      },
      {
        "prop": "planId",
        "label": "plan_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "planItemId",
        "label": "plan_item_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "taskName",
        "label": "任务名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "taskType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "workContent",
        "label": "作业内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "workScope",
        "label": "作业范围",
        "required": false,
        "type": "input"
      },
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "engineeringQty",
        "label": "工程量",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deadline",
        "label": "完成时限",
        "required": false,
        "type": "input"
      },
      {
        "prop": "respOrgId",
        "label": "责任机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "respPersonId",
        "label": "责任人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "resourceConfig",
        "label": "JSON 资源配置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "source",
        "label": "来源",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pln_schedule",
    "cn": "养护排班",
    "group": "养护计划",
    "api": "pln/schedule",
    "columns": [
      {
        "prop": "crewIds",
        "label": "作业人员"
      },
      {
        "prop": "deviceIds",
        "label": "设备器材"
      },
      {
        "prop": "startTime",
        "label": "作业时段"
      },
      {
        "prop": "endTime",
        "label": "作业时段"
      },
      {
        "prop": "conflictFlag",
        "label": "是否冲突"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "crewIds",
        "label": "作业人员",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "deviceIds",
        "label": "设备器材",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "taskId",
        "label": "task_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipId",
        "label": "ship_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "crewIds",
        "label": "作业人员",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceIds",
        "label": "设备器材",
        "required": false,
        "type": "input"
      },
      {
        "prop": "startTime",
        "label": "作业时段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "endTime",
        "label": "作业时段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "required": false,
        "type": "number"
      },
      {
        "prop": "conflictFlag",
        "label": "是否冲突",
        "required": false,
        "type": "input"
      },
      {
        "prop": "conflictReason",
        "label": "冲突原因",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pln_task_dispatch",
    "cn": "任务指派执行",
    "group": "养护计划",
    "api": "pln/task-dispatch",
    "columns": [
      {
        "prop": "dispatchTarget",
        "label": "指派对象类型"
      },
      {
        "prop": "pushChannel",
        "label": "推送渠道"
      },
      {
        "prop": "progress",
        "label": "执行进度"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "dispatchTarget",
        "label": "指派对象类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "pushChannel",
        "label": "推送渠道",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "taskId",
        "label": "task_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dispatchTarget",
        "label": "指派对象类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "targetId",
        "label": "对象主键",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dispatchAt",
        "label": "指派时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "dispatcherId",
        "label": "指派人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "pushChannel",
        "label": "推送渠道",
        "required": false,
        "type": "input"
      },
      {
        "prop": "receiveAt",
        "label": "接收时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "progress",
        "label": "执行进度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "finishAt",
        "label": "完成时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "feedback",
        "label": "反馈内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pln_progress",
    "cn": "养护工程进度",
    "group": "养护计划",
    "api": "pln/progress",
    "columns": [
      {
        "prop": "plannedQty",
        "label": "计划工程量"
      },
      {
        "prop": "completedQty",
        "label": "已完成工程量"
      },
      {
        "prop": "progressStatus",
        "label": "状态"
      },
      {
        "prop": "warnLevel",
        "label": "预警等级"
      },
      {
        "prop": "attachmentIds",
        "label": "附件"
      }
    ],
    "filters": [
      {
        "prop": "plannedQty",
        "label": "计划工程量",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "completedQty",
        "label": "已完成工程量",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "taskId",
        "label": "task_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "planId",
        "label": "plan_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reportDate",
        "label": "上报日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "plannedQty",
        "label": "计划工程量",
        "required": false,
        "type": "input"
      },
      {
        "prop": "completedQty",
        "label": "已完成工程量",
        "required": false,
        "type": "input"
      },
      {
        "prop": "completionRate",
        "label": "完成比例",
        "required": false,
        "type": "number"
      },
      {
        "prop": "overdueDays",
        "label": "逾期天数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "progressStatus",
        "label": "状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "warnLevel",
        "label": "预警等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "attachmentIds",
        "label": "附件",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pln_conflict",
    "cn": "计划冲突检测",
    "group": "养护计划",
    "api": "pln/conflict",
    "columns": [
      {
        "prop": "checkBatch",
        "label": "检测批次"
      },
      {
        "prop": "conflictType",
        "label": "类型"
      },
      {
        "prop": "planIds",
        "label": "涉及计划"
      },
      {
        "prop": "taskIds",
        "label": "涉及任务"
      },
      {
        "prop": "level",
        "label": "冲突等级"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "checkBatch",
        "label": "检测批次",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "conflictType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "checkBatch",
        "label": "检测批次",
        "required": false,
        "type": "input"
      },
      {
        "prop": "conflictType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "planIds",
        "label": "涉及计划",
        "required": false,
        "type": "input"
      },
      {
        "prop": "taskIds",
        "label": "涉及任务",
        "required": false,
        "type": "input"
      },
      {
        "prop": "description",
        "label": "冲突描述",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "level",
        "label": "冲突等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "suggest",
        "label": "调整建议",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "ptl_issue",
    "cn": "巡查问题事件",
    "group": "巡查管理",
    "api": "ptl/issue",
    "columns": [
      {
        "prop": "issueNo",
        "label": "问题编号"
      },
      {
        "prop": "source",
        "label": "pc/mobile/auto"
      },
      {
        "prop": "issueLevel",
        "label": "一般/较重/严重"
      },
      {
        "prop": "geom",
        "label": "空间点"
      },
      {
        "prop": "imageIds",
        "label": "现场影像"
      },
      {
        "prop": "autoClassify",
        "label": "自动分类结果"
      }
    ],
    "filters": [
      {
        "prop": "issueNo",
        "label": "问题编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "source",
        "label": "pc/mobile/auto",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "issueNo",
        "label": "问题编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "recordId",
        "label": "所属巡查记录",
        "required": false,
        "type": "number"
      },
      {
        "prop": "source",
        "label": "pc/mobile/auto",
        "required": false,
        "type": "input"
      },
      {
        "prop": "issueType",
        "label": "隐患/异常/碍航物/浅点/设施损坏",
        "required": false,
        "type": "input"
      },
      {
        "prop": "issueLevel",
        "label": "一般/较重/严重",
        "required": false,
        "type": "input"
      },
      {
        "prop": "issueDesc",
        "label": "问题描述",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "lon",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "空间点",
        "required": false,
        "type": "input"
      },
      {
        "prop": "imageIds",
        "label": "现场影像",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reportAt",
        "label": "上报时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "reporterId",
        "label": "上报人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "autoClassify",
        "label": "自动分类结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "kbId",
        "label": "匹配问题库",
        "required": false,
        "type": "number"
      },
      {
        "prop": "respOrgId",
        "label": "责任单位",
        "required": false,
        "type": "number"
      },
      {
        "prop": "processFlow",
        "label": "处置流程标识",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmId",
        "label": "关联告警",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "reported/dispatched/handling/closed",
        "required": false,
        "type": "input"
      },
      {
        "prop": "closeAt",
        "label": "销号时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "ptl_device",
    "cn": "巡查设备",
    "group": "巡查管理",
    "api": "ptl/device",
    "columns": [
      {
        "prop": "deviceCode",
        "label": "device_code"
      },
      {
        "prop": "deviceName",
        "label": "设备名称"
      },
      {
        "prop": "deviceType",
        "label": "类型"
      },
      {
        "prop": "model",
        "label": "型号"
      },
      {
        "prop": "sn",
        "label": "序列号"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "deviceCode",
        "label": "device_code",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "deviceCode",
        "label": "device_code",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "model",
        "label": "型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sn",
        "label": "序列号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "orgId",
        "label": "所属机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bindUserId",
        "label": "绑定人员",
        "required": false,
        "type": "number"
      },
      {
        "prop": "useDate",
        "label": "投用时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "maintRecord",
        "label": "维护记录",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lon",
        "label": "当前位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "当前位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "当前位置",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "ptl_route",
    "cn": "巡查路线",
    "group": "巡查管理",
    "api": "ptl/route",
    "columns": [
      {
        "prop": "routeName",
        "label": "路线名称"
      },
      {
        "prop": "routeType",
        "label": "类型"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "routeName",
        "label": "路线名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "routeType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "routeName",
        "label": "路线名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelId",
        "label": "channel_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "routeType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "waypoints",
        "label": "JSON 路径点",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "geom",
        "label": "GEO_LINE 路线",
        "required": false,
        "type": "number"
      },
      {
        "prop": "distance",
        "label": "里程",
        "required": false,
        "type": "number"
      },
      {
        "prop": "estDuration",
        "label": "预计时长",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "ptl_issue_kb",
    "cn": "巡查问题库",
    "group": "巡查管理",
    "api": "ptl/issue-kb",
    "columns": [
      {
        "prop": "issueCategory",
        "label": "问题分类"
      },
      {
        "prop": "level",
        "label": "等级"
      },
      {
        "prop": "typicalCase",
        "label": "典型案例"
      },
      {
        "prop": "version",
        "label": "版本"
      }
    ],
    "filters": [
      {
        "prop": "issueCategory",
        "label": "问题分类",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "level",
        "label": "等级",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "issueCategory",
        "label": "问题分类",
        "required": false,
        "type": "input"
      },
      {
        "prop": "issueDesc",
        "label": "标准描述",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "level",
        "label": "等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "disposeMeasure",
        "label": "处置措施",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "respOrgId",
        "label": "责任单位",
        "required": false,
        "type": "number"
      },
      {
        "prop": "typicalCase",
        "label": "典型案例",
        "required": false,
        "type": "input"
      },
      {
        "prop": "version",
        "label": "版本",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "ptl_archive",
    "cn": "巡查成果归档",
    "group": "巡查管理",
    "api": "ptl/archive",
    "columns": [
      {
        "prop": "archiveType",
        "label": "类型"
      },
      {
        "prop": "archiveBy",
        "label": "归档人"
      },
      {
        "prop": "retention",
        "label": "保存期限"
      }
    ],
    "filters": [
      {
        "prop": "archiveType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "archiveBy",
        "label": "归档人",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "recordId",
        "label": "record_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "planId",
        "label": "plan_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "archiveType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "fileId",
        "label": "文件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "surveyId",
        "label": "关联测量成果",
        "required": false,
        "type": "number"
      },
      {
        "prop": "archiveAt",
        "label": "归档时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "archiveBy",
        "label": "归档人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "retention",
        "label": "保存期限",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "ptl_report",
    "cn": "巡查报告",
    "group": "巡查管理",
    "api": "ptl/report",
    "columns": [
      {
        "prop": "reportNo",
        "label": "report_no"
      },
      {
        "prop": "period",
        "label": "报告周期"
      },
      {
        "prop": "summary",
        "label": "总结"
      },
      {
        "prop": "reportBy",
        "label": "生成人"
      },
      {
        "prop": "sealStatus",
        "label": "盖章状态"
      }
    ],
    "filters": [
      {
        "prop": "reportNo",
        "label": "report_no",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "period",
        "label": "报告周期",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "reportNo",
        "label": "report_no",
        "required": false,
        "type": "input"
      },
      {
        "prop": "recordId",
        "label": "record_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "planId",
        "label": "plan_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "period",
        "label": "报告周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "summary",
        "label": "总结",
        "required": false,
        "type": "input"
      },
      {
        "prop": "issueStat",
        "label": "JSON 隐患统计",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "disposeStat",
        "label": "JSON 处置统计",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "content",
        "label": "TEXT 报告正文",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "fileId",
        "label": "报告文件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reportAt",
        "label": "生成时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "reportBy",
        "label": "生成人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sealStatus",
        "label": "盖章状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "ptl_compare",
    "cn": "多期巡查对比",
    "group": "巡查管理",
    "api": "ptl/compare",
    "columns": [
      {
        "prop": "periodA",
        "label": "对比期次"
      },
      {
        "prop": "periodB",
        "label": "对比期次"
      },
      {
        "prop": "compareDim",
        "label": "对比维度"
      }
    ],
    "filters": [
      {
        "prop": "periodA",
        "label": "对比期次",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "periodB",
        "label": "对比期次",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "channelId",
        "label": "对比范围",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentId",
        "label": "对比范围",
        "required": false,
        "type": "number"
      },
      {
        "prop": "periodA",
        "label": "对比期次",
        "required": false,
        "type": "input"
      },
      {
        "prop": "periodB",
        "label": "对比期次",
        "required": false,
        "type": "input"
      },
      {
        "prop": "compareDim",
        "label": "对比维度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "resultJson",
        "label": "对比结果",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "trendDesc",
        "label": "趋势说明",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "fileId",
        "label": "对比图件",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "mob_message",
    "cn": "消息中心",
    "group": "移动巡查",
    "api": "mob/message",
    "columns": [
      {
        "prop": "title",
        "label": "消息标题"
      },
      {
        "prop": "bizType",
        "label": "业务类型"
      },
      {
        "prop": "level",
        "label": "提示/警告/严重"
      },
      {
        "prop": "pushChannel",
        "label": "推送渠道"
      }
    ],
    "filters": [
      {
        "prop": "title",
        "label": "消息标题",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "bizType",
        "label": "业务类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "msgType",
        "label": "alarm/task/progress/notice/audit",
        "required": false,
        "type": "input"
      },
      {
        "prop": "title",
        "label": "消息标题",
        "required": false,
        "type": "input"
      },
      {
        "prop": "content",
        "label": "消息内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "bizType",
        "label": "业务类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bizId",
        "label": "业务主键",
        "required": false,
        "type": "number"
      },
      {
        "prop": "level",
        "label": "提示/警告/严重",
        "required": false,
        "type": "input"
      },
      {
        "prop": "senderId",
        "label": "发送人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "sendTime",
        "label": "发送时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "pushChannel",
        "label": "推送渠道",
        "required": false,
        "type": "input"
      },
      {
        "prop": "targetScope",
        "label": "all/org/role/user",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mob_checkin",
    "cn": "移动端打卡",
    "group": "移动巡查",
    "api": "mob/checkin",
    "columns": [
      {
        "prop": "checkinType",
        "label": "类型"
      },
      {
        "prop": "address",
        "label": "地址"
      },
      {
        "prop": "deviceInfo",
        "label": "设备信息"
      },
      {
        "prop": "validFlag",
        "label": "位置校验是否通过"
      }
    ],
    "filters": [
      {
        "prop": "checkinType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "address",
        "label": "地址",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "userId",
        "label": "user_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "taskId",
        "label": "task_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "patrolRecordId",
        "label": "patrol_record_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "checkinType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "checkinTime",
        "label": "打卡时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "lon",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "address",
        "label": "地址",
        "required": false,
        "type": "input"
      },
      {
        "prop": "trackId",
        "label": "轨迹",
        "required": false,
        "type": "number"
      },
      {
        "prop": "deviceInfo",
        "label": "设备信息",
        "required": false,
        "type": "input"
      },
      {
        "prop": "validFlag",
        "label": "位置校验是否通过",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mob_offline_sync",
    "cn": "离线同步日志",
    "group": "移动巡查",
    "api": "mob/offline-sync",
    "columns": [
      {
        "prop": "dataType",
        "label": "数据类型"
      },
      {
        "prop": "recordCount",
        "label": "记录数"
      },
      {
        "prop": "syncStatus",
        "label": "状态"
      },
      {
        "prop": "failCount",
        "label": "失败数"
      },
      {
        "prop": "errorMsg",
        "label": "错误信息"
      }
    ],
    "filters": [
      {
        "prop": "dataType",
        "label": "数据类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "recordCount",
        "label": "记录数",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "userId",
        "label": "user_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "deviceId",
        "label": "设备",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dataType",
        "label": "数据类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "localId",
        "label": "本地标识",
        "required": false,
        "type": "number"
      },
      {
        "prop": "recordCount",
        "label": "记录数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "syncAt",
        "label": "同步时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "syncStatus",
        "label": "状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "failCount",
        "label": "失败数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "errorMsg",
        "label": "错误信息",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mob_voice",
    "cn": "语音记录",
    "group": "移动巡查",
    "api": "mob/voice",
    "columns": [
      {
        "prop": "bizType",
        "label": "关联业务"
      },
      {
        "prop": "transcript",
        "label": "转写文本"
      },
      {
        "prop": "asrStatus",
        "label": "转写状态"
      }
    ],
    "filters": [
      {
        "prop": "bizType",
        "label": "关联业务",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "transcript",
        "label": "转写文本",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "userId",
        "label": "user_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bizType",
        "label": "关联业务",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bizId",
        "label": "关联业务",
        "required": false,
        "type": "number"
      },
      {
        "prop": "voiceFileId",
        "label": "语音文件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "duration",
        "label": "时长",
        "required": false,
        "type": "number"
      },
      {
        "prop": "transcript",
        "label": "转写文本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "asrStatus",
        "label": "转写状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mob_event_report",
    "cn": "移动端事件上报",
    "group": "移动巡查",
    "api": "mob/event-report",
    "columns": [
      {
        "prop": "eventType",
        "label": "事件类型"
      },
      {
        "prop": "mediaIds",
        "label": "影像"
      },
      {
        "prop": "deviceInfo",
        "label": "设备信息"
      },
      {
        "prop": "syncStatus",
        "label": "同步状态"
      },
      {
        "prop": "autoClassifyResult",
        "label": "自动分类结果"
      }
    ],
    "filters": [
      {
        "prop": "eventType",
        "label": "事件类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "mediaIds",
        "label": "影像",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "userId",
        "label": "user_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "issueId",
        "label": "issue_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "eventType",
        "label": "事件类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "eventDesc",
        "label": "描述",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "lon",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reportTime",
        "label": "上报时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "mediaIds",
        "label": "影像",
        "required": false,
        "type": "input"
      },
      {
        "prop": "voiceId",
        "label": "语音",
        "required": false,
        "type": "number"
      },
      {
        "prop": "deviceInfo",
        "label": "设备信息",
        "required": false,
        "type": "input"
      },
      {
        "prop": "syncStatus",
        "label": "同步状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "autoClassifyResult",
        "label": "自动分类结果",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mob_route_plan",
    "cn": "巡查路径规划",
    "group": "移动巡查",
    "api": "mob/route-plan",
    "columns": [
      {
        "prop": "planType",
        "label": "类型"
      },
      {
        "prop": "tideWindow",
        "label": "潮汐窗口"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "planType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "tideWindow",
        "label": "潮汐窗口",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "userId",
        "label": "user_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "taskId",
        "label": "task_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "planType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "routeId",
        "label": "route_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "waypoints",
        "label": "JSON 路径",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "distance",
        "label": "里程",
        "required": false,
        "type": "number"
      },
      {
        "prop": "estDuration",
        "label": "预计时长",
        "required": false,
        "type": "number"
      },
      {
        "prop": "weatherSnapshot",
        "label": "气象快照",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "tideWindow",
        "label": "潮汐窗口",
        "required": false,
        "type": "input"
      },
      {
        "prop": "recommendReason",
        "label": "推荐理由",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mob_nearby_search",
    "cn": "周边设施检索",
    "group": "移动巡查",
    "api": "mob/nearby-search",
    "columns": [
      {
        "prop": "bizTypes",
        "label": "检索类型集合"
      },
      {
        "prop": "keyword",
        "label": "关键词"
      },
      {
        "prop": "resultCount",
        "label": "结果数"
      }
    ],
    "filters": [
      {
        "prop": "bizTypes",
        "label": "检索类型集合",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "keyword",
        "label": "关键词",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "userId",
        "label": "user_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bizTypes",
        "label": "检索类型集合",
        "required": false,
        "type": "input"
      },
      {
        "prop": "centerLon",
        "label": "检索中心",
        "required": false,
        "type": "number"
      },
      {
        "prop": "centerLat",
        "label": "检索中心",
        "required": false,
        "type": "number"
      },
      {
        "prop": "centerGeom",
        "label": "检索中心",
        "required": false,
        "type": "number"
      },
      {
        "prop": "radius",
        "label": "检索半径",
        "required": false,
        "type": "number"
      },
      {
        "prop": "keyword",
        "label": "关键词",
        "required": false,
        "type": "input"
      },
      {
        "prop": "resultCount",
        "label": "结果数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "searchAt",
        "label": "检索时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "mob_message_receiver",
    "cn": "消息接收",
    "group": "移动巡查",
    "api": "mob/message-receiver",
    "columns": [
      {
        "prop": "readFlag",
        "label": "是否已读"
      }
    ],
    "filters": [
      {
        "prop": "readFlag",
        "label": "是否已读",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "msgId",
        "label": "msg_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "receiverId",
        "label": "receiver_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "readFlag",
        "label": "是否已读",
        "required": false,
        "type": "input"
      },
      {
        "prop": "readAt",
        "label": "阅读时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "rpt_evaluation",
    "cn": "计划执行考评",
    "group": "报表统计",
    "api": "rpt/evaluation",
    "columns": [
      {
        "prop": "period",
        "label": "考评周期"
      },
      {
        "prop": "rankNo",
        "label": "排名"
      },
      {
        "prop": "resultLevel",
        "label": "优秀/良好/合格/不合格"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "考评周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "rankNo",
        "label": "排名",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "考评周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "orgId",
        "label": "被考评机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "planExecRate",
        "label": "计划执行率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "taskCompletionRate",
        "label": "任务完成率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "scaleGuaranteeRate",
        "label": "尺度保证率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "hazardRectifyRate",
        "label": "隐患整改率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "score",
        "label": "综合得分",
        "required": false,
        "type": "number"
      },
      {
        "prop": "rankNo",
        "label": "排名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "resultLevel",
        "label": "优秀/良好/合格/不合格",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reportFileId",
        "label": "考评报告",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "rpt_template",
    "cn": "报模板",
    "group": "报表统计",
    "api": "rpt/template",
    "columns": [
      {
        "prop": "reportType",
        "label": "类型"
      },
      {
        "prop": "bizDomain",
        "label": "业务域"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "reportType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "bizDomain",
        "label": "业务域",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "templateCode",
        "label": "template_code",
        "required": false,
        "type": "number"
      },
      {
        "prop": "templateName",
        "label": "模板名称",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reportType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bizDomain",
        "label": "业务域",
        "required": false,
        "type": "input"
      },
      {
        "prop": "contentConfig",
        "label": "JSON 内容配置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "rpt_instance",
    "cn": "报实例",
    "group": "报表统计",
    "api": "rpt/instance",
    "columns": [
      {
        "prop": "reportPeriod",
        "label": "报告周期"
      },
      {
        "prop": "status",
        "label": "状态"
      },
      {
        "prop": "generatedBy",
        "label": "生成人"
      }
    ],
    "filters": [
      {
        "prop": "reportPeriod",
        "label": "报告周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "generatedBy",
        "label": "生成人",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "templateId",
        "label": "template_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reportPeriod",
        "label": "报告周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reportDate",
        "label": "生成日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "orgId",
        "label": "机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "fileId",
        "label": "报表文件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "generatedBy",
        "label": "生成人",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "rpt_plan_summary",
    "cn": "生产计划统计",
    "group": "报表统计",
    "api": "rpt/plan-summary",
    "columns": [
      {
        "prop": "period",
        "label": "周期"
      },
      {
        "prop": "planType",
        "label": "计划类型"
      },
      {
        "prop": "planCount",
        "label": "计划数"
      },
      {
        "prop": "totalQty",
        "label": "总工程量"
      },
      {
        "prop": "completedQty",
        "label": "已完成量"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "planType",
        "label": "计划类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "orgId",
        "label": "机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "planType",
        "label": "计划类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "planCount",
        "label": "计划数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "totalQty",
        "label": "总工程量",
        "required": false,
        "type": "input"
      },
      {
        "prop": "completedQty",
        "label": "已完成量",
        "required": false,
        "type": "input"
      },
      {
        "prop": "resourceSummary",
        "label": "JSON 资源配置汇总",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "rpt_plan_exec",
    "cn": "计划执行统计",
    "group": "报表统计",
    "api": "rpt/plan-exec",
    "columns": [
      {
        "prop": "period",
        "label": "周期"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "orgId",
        "label": "机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "planId",
        "label": "plan_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "planCompletionRate",
        "label": "计划完成率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "taskExecRate",
        "label": "任务执行率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "timelyDisposeRate",
        "label": "及时处置率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "overdueRate",
        "label": "逾期率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "compareJson",
        "label": "计划执行对比",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "rpt_beacon_status",
    "cn": "航标运行状态统计",
    "group": "报表统计",
    "api": "rpt/beacon-status",
    "columns": [
      {
        "prop": "periodType",
        "label": "周期类型"
      },
      {
        "prop": "totalCount",
        "label": "航标总数"
      },
      {
        "prop": "normalCount",
        "label": "正常数"
      },
      {
        "prop": "abnormalCount",
        "label": "异常数"
      },
      {
        "prop": "offlineCount",
        "label": "离线数"
      }
    ],
    "filters": [
      {
        "prop": "periodType",
        "label": "周期类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "totalCount",
        "label": "航标总数",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "statDate",
        "label": "统计日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "periodType",
        "label": "周期类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "totalCount",
        "label": "航标总数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "normalCount",
        "label": "正常数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "abnormalCount",
        "label": "异常数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "offlineCount",
        "label": "离线数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "faultTimes",
        "label": "失常次数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "recoveryTimelyRate",
        "label": "恢复及时率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "normalRate",
        "label": "正常率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "trendJson",
        "label": "趋势数据",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "rpt_beacon_static",
    "cn": "航标静态信息统计",
    "group": "报表统计",
    "api": "rpt/beacon-static",
    "columns": [
      {
        "prop": "period",
        "label": "周期"
      },
      {
        "prop": "dimension",
        "label": "维度"
      },
      {
        "prop": "dimensionValue",
        "label": "维度值"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "dimension",
        "label": "维度",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dimension",
        "label": "维度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dimensionValue",
        "label": "维度值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "count",
        "label": "数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "ratio",
        "label": "占比",
        "required": false,
        "type": "number"
      },
      {
        "prop": "structureJson",
        "label": "结构分析",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "rpt_beacon_change",
    "cn": "航标异动统计",
    "group": "报表统计",
    "api": "rpt/beacon-change",
    "columns": [
      {
        "prop": "period",
        "label": "周期"
      },
      {
        "prop": "changeType",
        "label": "异动类型"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "changeType",
        "label": "异动类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "orgId",
        "label": "机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "changeType",
        "label": "异动类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "count",
        "label": "数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "detailJson",
        "label": "明细",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "rpt_beacon_material",
    "cn": "航标器材使用统计",
    "group": "报表统计",
    "api": "rpt/beacon-material",
    "columns": [
      {
        "prop": "period",
        "label": "周期"
      },
      {
        "prop": "consumeQty",
        "label": "消耗量"
      },
      {
        "prop": "replaceFreq",
        "label": "更换频次"
      },
      {
        "prop": "stockChange",
        "label": "库存变化"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "consumeQty",
        "label": "消耗量",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "materialId",
        "label": "material_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "consumeQty",
        "label": "消耗量",
        "required": false,
        "type": "input"
      },
      {
        "prop": "replaceFreq",
        "label": "更换频次",
        "required": false,
        "type": "input"
      },
      {
        "prop": "useEfficiency",
        "label": "使用效率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "stockChange",
        "label": "库存变化",
        "required": false,
        "type": "input"
      },
      {
        "prop": "trendJson",
        "label": "趋势",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "rpt_terminal_online",
    "cn": "终端在线状态统计",
    "group": "报表统计",
    "api": "rpt/terminal-online",
    "columns": [
      {
        "prop": "period",
        "label": "周期"
      },
      {
        "prop": "terminalGroup",
        "label": "终端分组"
      },
      {
        "prop": "totalCount",
        "label": "总数"
      },
      {
        "prop": "onlineCount",
        "label": "在线数"
      },
      {
        "prop": "offlineCount",
        "label": "离线数"
      },
      {
        "prop": "faultCount",
        "label": "故障数"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "terminalGroup",
        "label": "终端分组",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "terminalId",
        "label": "终端",
        "required": false,
        "type": "number"
      },
      {
        "prop": "terminalGroup",
        "label": "终端分组",
        "required": false,
        "type": "input"
      },
      {
        "prop": "totalCount",
        "label": "总数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "onlineCount",
        "label": "在线数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "offlineCount",
        "label": "离线数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "faultCount",
        "label": "故障数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "onlineRate",
        "label": "在线率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "commQualifiedRate",
        "label": "通信合格率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dataIntegrityRate",
        "label": "数据完好率",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "rpt_hydro_series",
    "cn": "水文气象时序统计",
    "group": "报表统计",
    "api": "rpt/hydro-series",
    "columns": [
      {
        "prop": "period",
        "label": "周期"
      },
      {
        "prop": "metricCode",
        "label": "要素"
      },
      {
        "prop": "maxValue",
        "label": "极值与均值"
      },
      {
        "prop": "minValue",
        "label": "极值与均值"
      },
      {
        "prop": "avgValue",
        "label": "极值与均值"
      },
      {
        "prop": "trend",
        "label": "趋势"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "metricCode",
        "label": "要素",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "stationId",
        "label": "station_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "metricCode",
        "label": "要素",
        "required": false,
        "type": "input"
      },
      {
        "prop": "maxValue",
        "label": "极值与均值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "minValue",
        "label": "极值与均值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "avgValue",
        "label": "极值与均值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "trend",
        "label": "趋势",
        "required": false,
        "type": "input"
      },
      {
        "prop": "cycleDesc",
        "label": "周期分析",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "seriesJson",
        "label": "时序序列",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "rpt_ship_performance",
    "cn": "船舶运营绩效",
    "group": "报表统计",
    "api": "rpt/ship-performance",
    "columns": [
      {
        "prop": "period",
        "label": "周期"
      },
      {
        "prop": "energyLevel",
        "label": "能耗水平"
      },
      {
        "prop": "score",
        "label": "绩效得分"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "energyLevel",
        "label": "能耗水平",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "ship_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "attendanceRate",
        "label": "出勤率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "workHours",
        "label": "作业时长",
        "required": false,
        "type": "number"
      },
      {
        "prop": "efficiency",
        "label": "作业效率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "energyLevel",
        "label": "能耗水平",
        "required": false,
        "type": "input"
      },
      {
        "prop": "maintCost",
        "label": "维保成本",
        "required": false,
        "type": "number"
      },
      {
        "prop": "taskCompletionRate",
        "label": "任务完成率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "score",
        "label": "绩效得分",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "rpt_metric_anomaly",
    "cn": "报异常指标解读",
    "group": "报表统计",
    "api": "rpt/metric-anomaly",
    "columns": [
      {
        "prop": "reportType",
        "label": "报表类型"
      },
      {
        "prop": "metricName",
        "label": "指标"
      },
      {
        "prop": "metricValue",
        "label": "指标值"
      },
      {
        "prop": "normalRange",
        "label": "正常范围"
      },
      {
        "prop": "anomalyType",
        "label": "类型"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "reportType",
        "label": "报表类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "metricName",
        "label": "指标",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "reportType",
        "label": "报表类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reportInstanceId",
        "label": "report_instance_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "metricName",
        "label": "指标",
        "required": false,
        "type": "input"
      },
      {
        "prop": "metricValue",
        "label": "指标值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "normalRange",
        "label": "正常范围",
        "required": false,
        "type": "input"
      },
      {
        "prop": "anomalyType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "causeAnalysis",
        "label": "成因解读",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "impactAnalysis",
        "label": "影响分析",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "suggest",
        "label": "建议",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "rpt_smart_suggest",
    "cn": "智能编制建议",
    "group": "报表统计",
    "api": "rpt/smart-suggest",
    "columns": [
      {
        "prop": "basis",
        "label": "依据"
      },
      {
        "prop": "confidence",
        "label": "置信度"
      },
      {
        "prop": "adoptedFlag",
        "label": "是否采纳"
      }
    ],
    "filters": [
      {
        "prop": "basis",
        "label": "依据",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "confidence",
        "label": "置信度",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "suggestType",
        "label": "类型",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "basis",
        "label": "依据",
        "required": false,
        "type": "input"
      },
      {
        "prop": "content",
        "label": "建议内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "confidence",
        "label": "置信度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "adoptedFlag",
        "label": "是否采纳",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pub_scale_data",
    "cn": "养护尺度数据",
    "group": "尺度发布",
    "api": "pub/scale-data",
    "columns": [
      {
        "prop": "auditStatus",
        "label": "待审核/已审核/退回"
      },
      {
        "prop": "publishStatus",
        "label": "未发布/已发布/已下线"
      },
      {
        "prop": "dataVersion",
        "label": "数据版本"
      }
    ],
    "filters": [
      {
        "prop": "auditStatus",
        "label": "待审核/已审核/退回",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "publishStatus",
        "label": "未发布/已发布/已下线",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "catalogId",
        "label": "所属数据目录",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentId",
        "label": "所属航段",
        "required": false,
        "type": "number"
      },
      {
        "prop": "scaleType",
        "label": "plan/actual/forecast",
        "required": false,
        "type": "input"
      },
      {
        "prop": "depth",
        "label": "水深",
        "required": false,
        "type": "number"
      },
      {
        "prop": "width",
        "label": "宽度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bendRadius",
        "label": "弯曲半径",
        "required": false,
        "type": "number"
      },
      {
        "prop": "obstacle",
        "label": "障碍物说明",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "limitCondition",
        "label": "限制条件",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "validFrom",
        "label": "有效时段",
        "required": false,
        "type": "date"
      },
      {
        "prop": "validTo",
        "label": "有效时段",
        "required": false,
        "type": "date"
      },
      {
        "prop": "dataSource",
        "label": "auto/system/manual",
        "required": false,
        "type": "input"
      },
      {
        "prop": "auditStatus",
        "label": "待审核/已审核/退回",
        "required": false,
        "type": "input"
      },
      {
        "prop": "publishStatus",
        "label": "未发布/已发布/已下线",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataVersion",
        "label": "数据版本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "editorId",
        "label": "编辑人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "editAt",
        "label": "编辑时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "pub_data_catalog",
    "cn": "尺度数据资源目录",
    "group": "尺度发布",
    "api": "pub/data-catalog",
    "columns": [
      {
        "prop": "catalogCode",
        "label": "catalog_code"
      },
      {
        "prop": "catalogName",
        "label": "目录名称"
      },
      {
        "prop": "categoryCode",
        "label": "分类编码"
      },
      {
        "prop": "dataType",
        "label": "数据类型"
      },
      {
        "prop": "updateCycle",
        "label": "更新周期"
      },
      {
        "prop": "publishStatus",
        "label": "发布状态"
      }
    ],
    "filters": [
      {
        "prop": "catalogCode",
        "label": "catalog_code",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "catalogName",
        "label": "目录名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "catalogCode",
        "label": "catalog_code",
        "required": false,
        "type": "input"
      },
      {
        "prop": "catalogName",
        "label": "目录名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "categoryCode",
        "label": "分类编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataType",
        "label": "数据类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "ownerOrgId",
        "label": "数据责任机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "metaJson",
        "label": "JSON 元数据",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "updateCycle",
        "label": "更新周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "publishStatus",
        "label": "发布状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "securityLevel",
        "label": "密级",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pub_edit_log",
    "cn": "尺度数据编辑日志",
    "group": "尺度发布",
    "api": "pub/edit-log",
    "columns": [
      {
        "prop": "editType",
        "label": "类型"
      }
    ],
    "filters": [
      {
        "prop": "editType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "scaleId",
        "label": "scale_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "editType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "beforeSnapshot",
        "label": "JSON",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "afterSnapshot",
        "label": "JSON",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "editorId",
        "label": "编辑人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "editAt",
        "label": "编辑时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "pub_update_policy",
    "cn": "数据更新策略",
    "group": "尺度发布",
    "api": "pub/update-policy",
    "columns": [
      {
        "prop": "dataType",
        "label": "数据类型"
      },
      {
        "prop": "updateMode",
        "label": "方式"
      },
      {
        "prop": "sourceSystem",
        "label": "来源系统"
      },
      {
        "prop": "enabled",
        "label": "是否启用"
      }
    ],
    "filters": [
      {
        "prop": "dataType",
        "label": "数据类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "updateMode",
        "label": "方式",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "catalogId",
        "label": "catalog_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dataType",
        "label": "数据类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "updateFreq",
        "label": "更新频率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "updateMode",
        "label": "方式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sourceSystem",
        "label": "来源系统",
        "required": false,
        "type": "input"
      },
      {
        "prop": "enabled",
        "label": "是否启用",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pub_release",
    "cn": "尺度发布记录",
    "group": "尺度发布",
    "api": "pub/release",
    "columns": [
      {
        "prop": "releaseNo",
        "label": "release_no"
      },
      {
        "prop": "releaseType",
        "label": "类型"
      },
      {
        "prop": "scaleIds",
        "label": "发布数据集合"
      },
      {
        "prop": "period",
        "label": "发布周期"
      },
      {
        "prop": "channelIds",
        "label": "发布渠道"
      },
      {
        "prop": "releaseTitle",
        "label": "发布标题"
      }
    ],
    "filters": [
      {
        "prop": "releaseNo",
        "label": "release_no",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "releaseType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "releaseNo",
        "label": "release_no",
        "required": false,
        "type": "input"
      },
      {
        "prop": "releaseType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "scaleIds",
        "label": "发布数据集合",
        "required": false,
        "type": "input"
      },
      {
        "prop": "period",
        "label": "发布周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelIds",
        "label": "发布渠道",
        "required": false,
        "type": "input"
      },
      {
        "prop": "releaseTitle",
        "label": "发布标题",
        "required": false,
        "type": "input"
      },
      {
        "prop": "content",
        "label": "发布内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "approvalInstanceId",
        "label": "审批实例",
        "required": false,
        "type": "number"
      },
      {
        "prop": "releaseAt",
        "label": "发布时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "releaserId",
        "label": "发布人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pub_channel",
    "cn": "发布渠道配置",
    "group": "尺度发布",
    "api": "pub/channel",
    "columns": [
      {
        "prop": "channelCode",
        "label": "渠道编码"
      },
      {
        "prop": "channelName",
        "label": "渠道名称"
      },
      {
        "prop": "channelType",
        "label": "渠道类型"
      },
      {
        "prop": "endpoint",
        "label": "接口地址"
      },
      {
        "prop": "enabled",
        "label": "是否启用"
      }
    ],
    "filters": [
      {
        "prop": "channelCode",
        "label": "渠道编码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "渠道名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "channelCode",
        "label": "渠道编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelName",
        "label": "渠道名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelType",
        "label": "渠道类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "endpoint",
        "label": "接口地址",
        "required": false,
        "type": "input"
      },
      {
        "prop": "authConfig",
        "label": "JSON 鉴权配置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "enabled",
        "label": "是否启用",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "pub_push_log",
    "cn": "渠道推送日志",
    "group": "尺度发布",
    "api": "pub/push-log",
    "columns": [
      {
        "prop": "target",
        "label": "推送对象"
      },
      {
        "prop": "result",
        "label": "结果"
      },
      {
        "prop": "response",
        "label": "响应"
      }
    ],
    "filters": [
      {
        "prop": "target",
        "label": "推送对象",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "result",
        "label": "结果",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "releaseId",
        "label": "release_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "channelId",
        "label": "channel_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "target",
        "label": "推送对象",
        "required": false,
        "type": "input"
      },
      {
        "prop": "payload",
        "label": "JSON 报文",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "pushAt",
        "label": "推送时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "result",
        "label": "结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "response",
        "label": "响应",
        "required": false,
        "type": "input"
      },
      {
        "prop": "retryCount",
        "label": "重试次数",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "pub_scale_alarm",
    "cn": "发布尺度报警",
    "group": "尺度发布",
    "api": "pub/scale-alarm",
    "columns": [
      {
        "prop": "alarmType",
        "label": "类型"
      },
      {
        "prop": "alarmValue",
        "label": "实测值"
      },
      {
        "prop": "thresholdValue",
        "label": "阈值"
      },
      {
        "prop": "notifyTargets",
        "label": "通知人员"
      },
      {
        "prop": "notifyChannel",
        "label": "通知方式"
      }
    ],
    "filters": [
      {
        "prop": "alarmType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "alarmValue",
        "label": "实测值",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "scaleId",
        "label": "scale_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "alarmType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmValue",
        "label": "实测值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "thresholdValue",
        "label": "阈值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "notifyTargets",
        "label": "通知人员",
        "required": false,
        "type": "input"
      },
      {
        "prop": "notifyChannel",
        "label": "通知方式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "notifyAt",
        "label": "通知时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "almAlarmId",
        "label": "alm_alarm_id",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "pub_external_sync",
    "cn": "外部平台汇聚",
    "group": "尺度发布",
    "api": "pub/external-sync",
    "columns": [
      {
        "prop": "dataType",
        "label": "数据类型"
      },
      {
        "prop": "batchNo",
        "label": "批次号"
      },
      {
        "prop": "dataCount",
        "label": "数据量"
      },
      {
        "prop": "result",
        "label": "结果"
      },
      {
        "prop": "receiptNo",
        "label": "回执编号"
      },
      {
        "prop": "errorMsg",
        "label": "错误信息"
      }
    ],
    "filters": [
      {
        "prop": "dataType",
        "label": "数据类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "batchNo",
        "label": "批次号",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "targetSystem",
        "label": "目标系统",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dataType",
        "label": "数据类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "batchNo",
        "label": "批次号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataCount",
        "label": "数据量",
        "required": false,
        "type": "input"
      },
      {
        "prop": "syncAt",
        "label": "同步时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "result",
        "label": "结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "receiptNo",
        "label": "回执编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "errorMsg",
        "label": "错误信息",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "enav_feature",
    "cn": "航道空间要素",
    "group": "一张图与电子航道图",
    "api": "enav/feature",
    "columns": [
      {
        "prop": "featureCode",
        "label": "CJ-52 要素编码"
      },
      {
        "prop": "featureName",
        "label": "要素名称"
      },
      {
        "prop": "geom",
        "label": "空间几何"
      },
      {
        "prop": "layerCode",
        "label": "所属图层编码"
      },
      {
        "prop": "bizTable",
        "label": "关联业务表"
      }
    ],
    "filters": [
      {
        "prop": "featureCode",
        "label": "CJ-52 要素编码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "featureName",
        "label": "要素名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "chartId",
        "label": "所属海图版本",
        "required": false,
        "type": "number"
      },
      {
        "prop": "featureCode",
        "label": "CJ-52 要素编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "featureType",
        "label": "航道线/航标/泊位/禁航区/水深点/岸线",
        "required": false,
        "type": "input"
      },
      {
        "prop": "featureName",
        "label": "要素名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "attributes",
        "label": "要素属性集",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "geom",
        "label": "空间几何",
        "required": false,
        "type": "input"
      },
      {
        "prop": "layerCode",
        "label": "所属图层编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bizTable",
        "label": "关联业务表",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bizId",
        "label": "关联业务主键",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "enav_chart",
    "cn": "电子航道图数据",
    "group": "一张图与电子航道图",
    "api": "enav/chart",
    "columns": [
      {
        "prop": "chartCode",
        "label": "chart_code"
      },
      {
        "prop": "chartName",
        "label": "海图名称"
      },
      {
        "prop": "chartFormat",
        "label": "格式"
      },
      {
        "prop": "chartVersion",
        "label": "版本"
      },
      {
        "prop": "bbox",
        "label": "范围"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "chartCode",
        "label": "chart_code",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "chartName",
        "label": "海图名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "chartCode",
        "label": "chart_code",
        "required": false,
        "type": "input"
      },
      {
        "prop": "chartName",
        "label": "海图名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "chartFormat",
        "label": "格式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "chartScale",
        "label": "比例尺",
        "required": false,
        "type": "number"
      },
      {
        "prop": "chartVersion",
        "label": "版本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "publishDate",
        "label": "发布日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "bbox",
        "label": "范围",
        "required": false,
        "type": "input"
      },
      {
        "prop": "fileId",
        "label": "数据文件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "enav_render_rule",
    "cn": "要素渲染规则",
    "group": "一张图与电子航道图",
    "api": "enav/render-rule",
    "columns": [
      {
        "prop": "featureCode",
        "label": "要素编码"
      },
      {
        "prop": "renderStandard",
        "label": "渲染标准"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "featureCode",
        "label": "要素编码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "renderStandard",
        "label": "渲染标准",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "featureCode",
        "label": "要素编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "renderStandard",
        "label": "渲染标准",
        "required": false,
        "type": "input"
      },
      {
        "prop": "symbolConfig",
        "label": "JSON 符号配置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "labelConfig",
        "label": "JSON 注记配置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "minZoom",
        "label": "显示层级",
        "required": false,
        "type": "number"
      },
      {
        "prop": "maxZoom",
        "label": "显示层级",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "viz_scene",
    "cn": "可视化场景",
    "group": "一张图与电子航道图",
    "api": "viz/scene",
    "columns": [
      {
        "prop": "sceneName",
        "label": "场景名称"
      },
      {
        "prop": "sceneType",
        "label": "类型"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "sceneName",
        "label": "场景名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "sceneType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "sceneName",
        "label": "场景名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sceneType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "layoutConfig",
        "label": "JSON 布局",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "orgId",
        "label": "机构",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "viz_layer",
    "cn": "可视化图层",
    "group": "一张图与电子航道图",
    "api": "viz/layer",
    "columns": [
      {
        "prop": "layerName",
        "label": "图层名称"
      },
      {
        "prop": "layerType",
        "label": "类型"
      },
      {
        "prop": "dataSource",
        "label": "数据源"
      },
      {
        "prop": "defaultVisible",
        "label": "默认显示"
      }
    ],
    "filters": [
      {
        "prop": "layerName",
        "label": "图层名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "layerType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "sceneId",
        "label": "scene_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "layerName",
        "label": "图层名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "layerType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataSource",
        "label": "数据源",
        "required": false,
        "type": "input"
      },
      {
        "prop": "styleConfig",
        "label": "JSON 样式",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "zIndex",
        "label": "层级",
        "required": false,
        "type": "number"
      },
      {
        "prop": "defaultVisible",
        "label": "默认显示",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "viz_query_log",
    "cn": "空间查询日志",
    "group": "一张图与电子航道图",
    "api": "viz/query-log",
    "columns": [
      {
        "prop": "queryType",
        "label": "类型"
      },
      {
        "prop": "resultCount",
        "label": "结果数"
      }
    ],
    "filters": [
      {
        "prop": "queryType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "resultCount",
        "label": "结果数",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "userId",
        "label": "user_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "queryType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "params",
        "label": "JSON 查询条件",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "resultCount",
        "label": "结果数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "queryAt",
        "label": "查询时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "viz_compare",
    "cn": "历年变化对比",
    "group": "一张图与电子航道图",
    "api": "viz/compare",
    "columns": [
      {
        "prop": "compareType",
        "label": "类型"
      },
      {
        "prop": "periodA",
        "label": "对比期"
      },
      {
        "prop": "periodB",
        "label": "对比期"
      }
    ],
    "filters": [
      {
        "prop": "compareType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "periodA",
        "label": "对比期",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "compareType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "periodA",
        "label": "对比期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "periodB",
        "label": "对比期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "resultJson",
        "label": "对比结果",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "geomArea",
        "label": "分析范围",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "viz_metric_panel",
    "cn": "专题指标面板",
    "group": "一张图与电子航道图",
    "api": "viz/metric-panel",
    "columns": [
      {
        "prop": "panelName",
        "label": "面板名称"
      },
      {
        "prop": "metricCodes",
        "label": "指标集合"
      },
      {
        "prop": "chartType",
        "label": "图表类型"
      }
    ],
    "filters": [
      {
        "prop": "panelName",
        "label": "面板名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "metricCodes",
        "label": "指标集合",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "sceneId",
        "label": "scene_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "panelName",
        "label": "面板名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "metricCodes",
        "label": "指标集合",
        "required": false,
        "type": "input"
      },
      {
        "prop": "chartType",
        "label": "图表类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "config",
        "label": "JSON 配置",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "sil_survey_task",
    "cn": "水文测量任务",
    "group": "人工航道回淤分析",
    "api": "sil/survey-task",
    "columns": [
      {
        "prop": "taskNo",
        "label": "任务编号"
      },
      {
        "prop": "taskName",
        "label": "任务名称"
      },
      {
        "prop": "segmentIds",
        "label": "涉及航段"
      },
      {
        "prop": "deviceIds",
        "label": "测量设备"
      },
      {
        "prop": "archiveStatus",
        "label": "未归档/已归档"
      }
    ],
    "filters": [
      {
        "prop": "taskNo",
        "label": "任务编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "taskName",
        "label": "任务名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "taskNo",
        "label": "任务编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "taskName",
        "label": "任务名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "taskType",
        "label": "hydro_survey/depth_survey/sediment_surve",
        "required": false,
        "type": "input"
      },
      {
        "prop": "channelId",
        "label": "航道",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentIds",
        "label": "涉及航段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "planStart",
        "label": "计划工期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "planEnd",
        "label": "计划工期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "shipId",
        "label": "作业船舶",
        "required": false,
        "type": "number"
      },
      {
        "prop": "deviceIds",
        "label": "测量设备",
        "required": false,
        "type": "input"
      },
      {
        "prop": "leaderId",
        "label": "负责人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "progress",
        "label": "执行进度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "planned/doing/done/archived",
        "required": false,
        "type": "input"
      },
      {
        "prop": "archiveStatus",
        "label": "未归档/已归档",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_forecast_result",
    "cn": "淤积预报结果",
    "group": "人工航道回淤分析",
    "api": "sil/forecast-result",
    "columns": [
      {
        "prop": "direction",
        "label": "发展方向"
      },
      {
        "prop": "dataVersion",
        "label": "结果版本"
      },
      {
        "prop": "geom",
        "label": "预报淤积区"
      }
    ],
    "filters": [
      {
        "prop": "direction",
        "label": "发展方向",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "dataVersion",
        "label": "结果版本",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "taskId",
        "label": "预报任务",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentId",
        "label": "航段",
        "required": false,
        "type": "number"
      },
      {
        "prop": "forecastDate",
        "label": "预报日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "forecastType",
        "label": "short/long/depth",
        "required": false,
        "type": "input"
      },
      {
        "prop": "siltThickness",
        "label": "预报淤积厚度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltRange",
        "label": "预报淤积范围",
        "required": false,
        "type": "number"
      },
      {
        "prop": "direction",
        "label": "发展方向",
        "required": false,
        "type": "input"
      },
      {
        "prop": "forecastDepth",
        "label": "预报水深",
        "required": false,
        "type": "number"
      },
      {
        "prop": "confidence",
        "label": "置信度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dataVersion",
        "label": "结果版本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "geom",
        "label": "预报淤积区",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_device",
    "cn": "回淤监测终端",
    "group": "人工航道回淤分析",
    "api": "sil/device",
    "columns": [
      {
        "prop": "deviceCode",
        "label": "device_code"
      },
      {
        "prop": "deviceName",
        "label": "设备名称"
      },
      {
        "prop": "deviceType",
        "label": "类型"
      },
      {
        "prop": "model",
        "label": "型号"
      },
      {
        "prop": "sn",
        "label": "序列号"
      },
      {
        "prop": "installPosition",
        "label": "安装位置"
      }
    ],
    "filters": [
      {
        "prop": "deviceCode",
        "label": "device_code",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "deviceCode",
        "label": "device_code",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "model",
        "label": "型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sn",
        "label": "序列号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "installPosition",
        "label": "安装位置",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lon",
        "label": "坐标",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "坐标",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "坐标",
        "required": false,
        "type": "number"
      },
      {
        "prop": "channelId",
        "label": "关联航道航段",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentId",
        "label": "关联航道航段",
        "required": false,
        "type": "number"
      },
      {
        "prop": "useDate",
        "label": "投用时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "runStatus",
        "label": "运行状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "maintOrgId",
        "label": "维护单位",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_device_maint",
    "cn": "回淤终端运维",
    "group": "人工航道回淤分析",
    "api": "sil/device-maint",
    "columns": [
      {
        "prop": "maintType",
        "label": "类型"
      },
      {
        "prop": "operator",
        "label": "维护人"
      },
      {
        "prop": "nextDate",
        "label": "下次维护"
      },
      {
        "prop": "attachmentIds",
        "label": "附件"
      }
    ],
    "filters": [
      {
        "prop": "maintType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "operator",
        "label": "维护人",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "deviceId",
        "label": "device_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "maintType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "maintDate",
        "label": "维护日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "faultDesc",
        "label": "故障描述",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "handleDesc",
        "label": "处理说明",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "operator",
        "label": "维护人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "nextDate",
        "label": "下次维护",
        "required": false,
        "type": "input"
      },
      {
        "prop": "attachmentIds",
        "label": "附件",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_monitor_data",
    "cn": "回淤监测感知数据",
    "group": "人工航道回淤分析",
    "api": "sil/monitor-data",
    "columns": [
      {
        "prop": "metricCode",
        "label": "要素"
      },
      {
        "prop": "value",
        "label": "观测值"
      },
      {
        "prop": "qualityFlag",
        "label": "质量标记"
      },
      {
        "prop": "dataSource",
        "label": "来源"
      }
    ],
    "filters": [
      {
        "prop": "metricCode",
        "label": "要素",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "value",
        "label": "观测值",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "deviceId",
        "label": "device_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "stationId",
        "label": "关联监测站",
        "required": false,
        "type": "number"
      },
      {
        "prop": "metricCode",
        "label": "要素",
        "required": false,
        "type": "input"
      },
      {
        "prop": "obsTime",
        "label": "观测时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "value",
        "label": "观测值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "lon",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "位置",
        "required": false,
        "type": "number"
      },
      {
        "prop": "qualityFlag",
        "label": "质量标记",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataSource",
        "label": "来源",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_data_quality",
    "cn": "回淤数据质控",
    "group": "人工航道回淤分析",
    "api": "sil/data-quality",
    "columns": [
      {
        "prop": "sourceBatch",
        "label": "来源批次"
      },
      {
        "prop": "issueType",
        "label": "类型"
      },
      {
        "prop": "diagnoseResult",
        "label": "诊断结果"
      },
      {
        "prop": "handleMethod",
        "label": "处理方式"
      },
      {
        "prop": "handleResult",
        "label": "处理结果"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "sourceBatch",
        "label": "来源批次",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "issueType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "dataId",
        "label": "data_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "sourceBatch",
        "label": "来源批次",
        "required": false,
        "type": "input"
      },
      {
        "prop": "issueType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "description",
        "label": "描述",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "diagnoseResult",
        "label": "诊断结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "handleMethod",
        "label": "处理方式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "handleResult",
        "label": "处理结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_multisource",
    "cn": "多源测量数据汇聚",
    "group": "人工航道回淤分析",
    "api": "sil/multisource",
    "columns": [
      {
        "prop": "dataType",
        "label": "类型"
      },
      {
        "prop": "sourceSystem",
        "label": "来源系统"
      },
      {
        "prop": "spatialRef",
        "label": "空间基准"
      },
      {
        "prop": "pointCount",
        "label": "点数"
      },
      {
        "prop": "alignStatus",
        "label": "对齐状态"
      },
      {
        "prop": "qualityStatus",
        "label": "质量状态"
      }
    ],
    "filters": [
      {
        "prop": "dataType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "sourceSystem",
        "label": "来源系统",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "dataType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "sourceSystem",
        "label": "来源系统",
        "required": false,
        "type": "input"
      },
      {
        "prop": "surveyTaskId",
        "label": "survey_task_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "surveyDate",
        "label": "测量日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "spatialRef",
        "label": "空间基准",
        "required": false,
        "type": "input"
      },
      {
        "prop": "pointCount",
        "label": "点数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "fileId",
        "label": "数据文件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "alignStatus",
        "label": "对齐状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "qualityStatus",
        "label": "质量状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_depth_compare",
    "cn": "水深变化对比",
    "group": "人工航道回淤分析",
    "api": "sil/depth-compare",
    "columns": [
      {
        "prop": "compareType",
        "label": "对比类型"
      },
      {
        "prop": "changeTrend",
        "label": "变化趋势"
      }
    ],
    "filters": [
      {
        "prop": "compareType",
        "label": "对比类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "changeTrend",
        "label": "变化趋势",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "surveyAId",
        "label": "对比期次",
        "required": false,
        "type": "number"
      },
      {
        "prop": "surveyBId",
        "label": "对比期次",
        "required": false,
        "type": "number"
      },
      {
        "prop": "compareType",
        "label": "对比类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "siltThicknessAvg",
        "label": "淤积厚度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltThicknessMax",
        "label": "淤积厚度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "scourDepth",
        "label": "冲刷强度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "changeArea",
        "label": "变化面积",
        "required": false,
        "type": "number"
      },
      {
        "prop": "changeTrend",
        "label": "变化趋势",
        "required": false,
        "type": "input"
      },
      {
        "prop": "resultFileId",
        "label": "成果文件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "GEO_POLY 变化区域",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "sil_terrain_model",
    "cn": "水下地形重构",
    "group": "人工航道回淤分析",
    "api": "sil/terrain-model",
    "columns": [
      {
        "prop": "modelType",
        "label": "类型"
      },
      {
        "prop": "surveyIds",
        "label": "数据来源"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "modelType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "surveyIds",
        "label": "数据来源",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "modelType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "surveyIds",
        "label": "数据来源",
        "required": false,
        "type": "input"
      },
      {
        "prop": "resolution",
        "label": "分辨率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "fileId",
        "label": "成果文件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "buildDate",
        "label": "构建日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_feature",
    "cn": "淤积特征提取",
    "group": "人工航道回淤分析",
    "api": "sil/feature",
    "columns": [
      {
        "prop": "surveyPeriod",
        "label": "数据期次"
      },
      {
        "prop": "intensityLevel",
        "label": "强度等级"
      }
    ],
    "filters": [
      {
        "prop": "surveyPeriod",
        "label": "数据期次",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "intensityLevel",
        "label": "强度等级",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "surveyPeriod",
        "label": "数据期次",
        "required": false,
        "type": "input"
      },
      {
        "prop": "siltThickness",
        "label": "淤积厚度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltArea",
        "label": "淤积面积",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltVolume",
        "label": "淤积体积",
        "required": false,
        "type": "number"
      },
      {
        "prop": "intensityLevel",
        "label": "强度等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "gravityLon",
        "label": "淤积重心",
        "required": false,
        "type": "number"
      },
      {
        "prop": "gravityLat",
        "label": "淤积重心",
        "required": false,
        "type": "number"
      },
      {
        "prop": "highFreqArea",
        "label": "高发区域",
        "required": false,
        "type": "number"
      },
      {
        "prop": "trendDesc",
        "label": "发展趋势",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "geom",
        "label": "GEO_POLY 淤积分布",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "sil_model",
    "cn": "回淤分析模型",
    "group": "人工航道回淤分析",
    "api": "sil/model",
    "columns": [
      {
        "prop": "modelName",
        "label": "模型名称"
      },
      {
        "prop": "modelType",
        "label": "类型"
      },
      {
        "prop": "modelVersion",
        "label": "版本"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "modelName",
        "label": "模型名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "modelType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "modelName",
        "label": "模型名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "modelType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "modelVersion",
        "label": "版本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "algorithmDesc",
        "label": "算法说明",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "inputParams",
        "label": "JSON 输入参数",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_model_param",
    "cn": "模型率定参数",
    "group": "人工航道回淤分析",
    "api": "sil/model-param",
    "columns": [
      {
        "prop": "paramName",
        "label": "参数名"
      },
      {
        "prop": "paramValue",
        "label": "参数值"
      },
      {
        "prop": "unit",
        "label": "单位"
      }
    ],
    "filters": [
      {
        "prop": "paramName",
        "label": "参数名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "paramValue",
        "label": "参数值",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "modelId",
        "label": "model_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "paramName",
        "label": "参数名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "paramValue",
        "label": "参数值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unit",
        "label": "单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "calibPeriod",
        "label": "率定周期",
        "required": false,
        "type": "number"
      },
      {
        "prop": "calibBy",
        "label": "率定人",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "sil_model_validation",
    "cn": "模型验证",
    "group": "人工航道回淤分析",
    "api": "sil/model-validation",
    "columns": [
      {
        "prop": "validatePeriod",
        "label": "验证期"
      },
      {
        "prop": "observedRef",
        "label": "实测数据来源"
      },
      {
        "prop": "mae",
        "label": "平均绝对误差"
      },
      {
        "prop": "rmse",
        "label": "均方根误差"
      },
      {
        "prop": "accuracy",
        "label": "精度"
      }
    ],
    "filters": [
      {
        "prop": "validatePeriod",
        "label": "验证期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "observedRef",
        "label": "实测数据来源",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "modelId",
        "label": "model_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "validatePeriod",
        "label": "验证期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "observedRef",
        "label": "实测数据来源",
        "required": false,
        "type": "input"
      },
      {
        "prop": "mae",
        "label": "平均绝对误差",
        "required": false,
        "type": "input"
      },
      {
        "prop": "rmse",
        "label": "均方根误差",
        "required": false,
        "type": "input"
      },
      {
        "prop": "accuracy",
        "label": "精度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "conclusion",
        "label": "验证结论",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "validateAt",
        "label": "验证时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "sil_forecast_task",
    "cn": "淤积预报任务",
    "group": "人工航道回淤分析",
    "api": "sil/forecast-task",
    "columns": [
      {
        "prop": "taskNo",
        "label": "task_no"
      },
      {
        "prop": "forecastRange",
        "label": "预报时效"
      },
      {
        "prop": "startDate",
        "label": "预报期"
      },
      {
        "prop": "endDate",
        "label": "预报期"
      },
      {
        "prop": "segmentIds",
        "label": "预报航段"
      },
      {
        "prop": "inputDataRef",
        "label": "输入数据批次"
      }
    ],
    "filters": [
      {
        "prop": "taskNo",
        "label": "task_no",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "forecastRange",
        "label": "预报时效",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "taskNo",
        "label": "task_no",
        "required": false,
        "type": "input"
      },
      {
        "prop": "modelId",
        "label": "model_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "forecastType",
        "label": "类型",
        "required": false,
        "type": "number"
      },
      {
        "prop": "forecastRange",
        "label": "预报时效",
        "required": false,
        "type": "input"
      },
      {
        "prop": "startDate",
        "label": "预报期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "endDate",
        "label": "预报期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "segmentIds",
        "label": "预报航段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "inputDataRef",
        "label": "输入数据批次",
        "required": false,
        "type": "input"
      },
      {
        "prop": "runStatus",
        "label": "运行状态",
        "required": false,
        "type": "input"
      },
      {
        "prop": "runAt",
        "label": "运行时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "operator",
        "label": "操作人",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_period_stat",
    "cn": "周期性淤积统计",
    "group": "人工航道回淤分析",
    "api": "sil/period-stat",
    "columns": [
      {
        "prop": "periodType",
        "label": "周期类型"
      },
      {
        "prop": "period",
        "label": "周期"
      }
    ],
    "filters": [
      {
        "prop": "periodType",
        "label": "周期类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "periodType",
        "label": "周期类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltVolume",
        "label": "淤积量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltRate",
        "label": "淤积速率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "accumThickness",
        "label": "累积厚度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "ruleDesc",
        "label": "规律描述",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "trendJson",
        "label": "趋势序列",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "sil_depth_forecast",
    "cn": "航道水深预报",
    "group": "人工航道回淤分析",
    "api": "sil/depth-forecast",
    "columns": [
      {
        "prop": "waterLevel",
        "label": "水位"
      },
      {
        "prop": "tide",
        "label": "潮汐"
      },
      {
        "prop": "weather",
        "label": "气象条件"
      }
    ],
    "filters": [
      {
        "prop": "waterLevel",
        "label": "水位",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "tide",
        "label": "潮汐",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "taskId",
        "label": "task_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "forecastDate",
        "label": "预报日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "waterLevel",
        "label": "水位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "tide",
        "label": "潮汐",
        "required": false,
        "type": "input"
      },
      {
        "prop": "weather",
        "label": "气象条件",
        "required": false,
        "type": "input"
      },
      {
        "prop": "forecastDepth",
        "label": "预报水深",
        "required": false,
        "type": "number"
      },
      {
        "prop": "navigableDepth",
        "label": "可通航水深",
        "required": false,
        "type": "number"
      },
      {
        "prop": "conditionDesc",
        "label": "通航条件",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "geom",
        "label": "GEO_POLY 预报分布",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "sil_threshold",
    "cn": "淤积预警阈值",
    "group": "人工航道回淤分析",
    "api": "sil/threshold",
    "columns": [
      {
        "prop": "channelLevel",
        "label": "航道等级"
      },
      {
        "prop": "thresholdType",
        "label": "类型"
      },
      {
        "prop": "level",
        "label": "等级"
      },
      {
        "prop": "thresholdValue",
        "label": "阈值"
      },
      {
        "prop": "effectiveFrom",
        "label": "有效期"
      },
      {
        "prop": "effectiveTo",
        "label": "有效期"
      }
    ],
    "filters": [
      {
        "prop": "channelLevel",
        "label": "航道等级",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "thresholdType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "channelLevel",
        "label": "航道等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "thresholdType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "level",
        "label": "等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "thresholdValue",
        "label": "阈值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "effectiveFrom",
        "label": "有效期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "effectiveTo",
        "label": "有效期",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_alarm",
    "cn": "淤积预警",
    "group": "人工航道回淤分析",
    "api": "sil/alarm",
    "columns": [
      {
        "prop": "alarmType",
        "label": "类型"
      },
      {
        "prop": "alarmLevel",
        "label": "等级"
      },
      {
        "prop": "alarmValue",
        "label": "触发值"
      },
      {
        "prop": "thresholdValue",
        "label": "阈值"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "alarmType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "alarmLevel",
        "label": "等级",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "almAlarmId",
        "label": "alm_alarm_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "alarmType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmLevel",
        "label": "等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "thresholdId",
        "label": "threshold_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "forecastResultId",
        "label": "forecast_result_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "alarmValue",
        "label": "触发值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "thresholdValue",
        "label": "阈值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmTime",
        "label": "预警时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "affectedLength",
        "label": "影响长度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_impact",
    "cn": "淤积影响范围",
    "group": "人工航道回淤分析",
    "api": "sil/impact",
    "columns": [
      {
        "prop": "segmentIds",
        "label": "影响航段"
      },
      {
        "prop": "navRisk",
        "label": "通航风险"
      },
      {
        "prop": "restrictedShipTypes",
        "label": "受限船型"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级"
      }
    ],
    "filters": [
      {
        "prop": "segmentIds",
        "label": "影响航段",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "navRisk",
        "label": "通航风险",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "alarmId",
        "label": "alarm_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentIds",
        "label": "影响航段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "navRisk",
        "label": "通航风险",
        "required": false,
        "type": "input"
      },
      {
        "prop": "restrictedShipTypes",
        "label": "受限船型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "affectedArea",
        "label": "影响范围",
        "required": false,
        "type": "number"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "description",
        "label": "说明",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "geom",
        "label": "GEO_POLY",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "sil_forecast_compare",
    "cn": "预报实测对比",
    "group": "人工航道回淤分析",
    "api": "sil/forecast-compare",
    "columns": [
      {
        "prop": "forecastValue",
        "label": "预报值"
      },
      {
        "prop": "actualValue",
        "label": "实测值"
      },
      {
        "prop": "errorValue",
        "label": "误差"
      }
    ],
    "filters": [
      {
        "prop": "forecastValue",
        "label": "预报值",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "actualValue",
        "label": "实测值",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "forecastResultId",
        "label": "forecast_result_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "observedSurveyId",
        "label": "实测数据",
        "required": false,
        "type": "number"
      },
      {
        "prop": "forecastValue",
        "label": "预报值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "actualValue",
        "label": "实测值",
        "required": false,
        "type": "input"
      },
      {
        "prop": "errorValue",
        "label": "误差",
        "required": false,
        "type": "input"
      },
      {
        "prop": "errorRate",
        "label": "误差率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "compareAt",
        "label": "对比时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "optimizeSuggest",
        "label": "参数优化建议",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "sil_alarm_disposal",
    "cn": "淤积预警处置",
    "group": "人工航道回淤分析",
    "api": "sil/alarm-disposal",
    "columns": [
      {
        "prop": "reviewResult",
        "label": "复核结果"
      },
      {
        "prop": "reviewBy",
        "label": "复核人"
      },
      {
        "prop": "closeStatus",
        "label": "销号状态"
      }
    ],
    "filters": [
      {
        "prop": "reviewResult",
        "label": "复核结果",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "reviewBy",
        "label": "复核人",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "alarmId",
        "label": "alarm_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "receiverId",
        "label": "接收人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "receiveAt",
        "label": "接收时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "handleAt",
        "label": "处置时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "measure",
        "label": "处理措施",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "reviewResult",
        "label": "复核结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reviewBy",
        "label": "复核人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "closeStatus",
        "label": "销号状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_archive",
    "cn": "预报成果归档",
    "group": "人工航道回淤分析",
    "api": "sil/archive",
    "columns": [
      {
        "prop": "resultType",
        "label": "类型"
      },
      {
        "prop": "dataVersion",
        "label": "版本"
      },
      {
        "prop": "retention",
        "label": "保存期限"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "resultType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "dataVersion",
        "label": "版本",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "resultType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "taskId",
        "label": "task_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reportId",
        "label": "关联报告",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dataVersion",
        "label": "版本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "archiveAt",
        "label": "归档时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "archiverId",
        "label": "归档人",
        "required": false,
        "type": "number"
      },
      {
        "prop": "retention",
        "label": "保存期限",
        "required": false,
        "type": "input"
      },
      {
        "prop": "fileId",
        "label": "成果文件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_maint_timing",
    "cn": "养护时机推荐",
    "group": "人工航道回淤分析",
    "api": "sil/maint-timing",
    "columns": [
      {
        "prop": "siltTrend",
        "label": "淤积趋势"
      },
      {
        "prop": "weatherWindow",
        "label": "气象窗口"
      },
      {
        "prop": "tideWindow",
        "label": "潮汐窗口"
      },
      {
        "prop": "navPressure",
        "label": "通航压力"
      },
      {
        "prop": "recommendStart",
        "label": "推荐时段"
      },
      {
        "prop": "recommendEnd",
        "label": "推荐时段"
      }
    ],
    "filters": [
      {
        "prop": "siltTrend",
        "label": "淤积趋势",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "weatherWindow",
        "label": "气象窗口",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltTrend",
        "label": "淤积趋势",
        "required": false,
        "type": "input"
      },
      {
        "prop": "weatherWindow",
        "label": "气象窗口",
        "required": false,
        "type": "input"
      },
      {
        "prop": "tideWindow",
        "label": "潮汐窗口",
        "required": false,
        "type": "input"
      },
      {
        "prop": "navPressure",
        "label": "通航压力",
        "required": false,
        "type": "input"
      },
      {
        "prop": "recommendStart",
        "label": "推荐时段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "recommendEnd",
        "label": "推荐时段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reason",
        "label": "推荐理由",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "score",
        "label": "推荐分值",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_dredge_priority",
    "cn": "疏浚优先级",
    "group": "人工航道回淤分析",
    "api": "sil/dredge-priority",
    "columns": [
      {
        "prop": "riskLevel",
        "label": "风险等级"
      },
      {
        "prop": "obstructionDegree",
        "label": "碍航程度"
      },
      {
        "prop": "navDensity",
        "label": "通航密度"
      },
      {
        "prop": "urgency",
        "label": "紧急程度"
      },
      {
        "prop": "priorityScore",
        "label": "优先级得分"
      },
      {
        "prop": "period",
        "label": "周期"
      }
    ],
    "filters": [
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "obstructionDegree",
        "label": "碍航程度",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "obstructionDegree",
        "label": "碍航程度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "navDensity",
        "label": "通航密度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "urgency",
        "label": "紧急程度",
        "required": false,
        "type": "input"
      },
      {
        "prop": "priorityScore",
        "label": "优先级得分",
        "required": false,
        "type": "input"
      },
      {
        "prop": "rankNo",
        "label": "排序",
        "required": false,
        "type": "number"
      },
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_dredge_volume",
    "cn": "疏浚工程量",
    "group": "人工航道回淤分析",
    "api": "sil/dredge-volume",
    "columns": [
      {
        "prop": "workZone",
        "label": "作业区段"
      },
      {
        "prop": "calcMethod",
        "label": "计算方式"
      }
    ],
    "filters": [
      {
        "prop": "workZone",
        "label": "作业区段",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "calcMethod",
        "label": "计算方式",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "priorityId",
        "label": "priority_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltArea",
        "label": "疏浚面积",
        "required": false,
        "type": "number"
      },
      {
        "prop": "avgThickness",
        "label": "平均厚度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dredgeVolume",
        "label": "疏浚方量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "workZone",
        "label": "作业区段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "calcMethod",
        "label": "计算方式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "listJson",
        "label": "工程量清单",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "sil_maint_scheme",
    "cn": "养护方案建议",
    "group": "人工航道回淤分析",
    "api": "sil/maint-scheme",
    "columns": [
      {
        "prop": "forecastRef",
        "label": "预报依据"
      },
      {
        "prop": "workMethod",
        "label": "作业方式"
      },
      {
        "prop": "schedule",
        "label": "工期安排"
      },
      {
        "prop": "dataVersion",
        "label": "版本"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "forecastRef",
        "label": "预报依据",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "workMethod",
        "label": "作业方式",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "forecastRef",
        "label": "预报依据",
        "required": false,
        "type": "input"
      },
      {
        "prop": "maintContent",
        "label": "养护内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "workMethod",
        "label": "作业方式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "resourceConfig",
        "label": "JSON 资源配置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "schedule",
        "label": "工期安排",
        "required": false,
        "type": "input"
      },
      {
        "prop": "costEstimate",
        "label": "费用估算",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dataVersion",
        "label": "版本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "sil_multi_period",
    "cn": "多期淤积对比",
    "group": "人工航道回淤分析",
    "api": "sil/multi-period",
    "columns": [
      {
        "prop": "periods",
        "label": "对比期次集合"
      },
      {
        "prop": "distributionDiff",
        "label": "分布差异"
      },
      {
        "prop": "governanceEffect",
        "label": "治理效果"
      }
    ],
    "filters": [
      {
        "prop": "periods",
        "label": "对比期次集合",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "distributionDiff",
        "label": "分布差异",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "periods",
        "label": "对比期次集合",
        "required": false,
        "type": "input"
      },
      {
        "prop": "distributionDiff",
        "label": "分布差异",
        "required": false,
        "type": "input"
      },
      {
        "prop": "thicknessDiff",
        "label": "厚度差异",
        "required": false,
        "type": "number"
      },
      {
        "prop": "changeVolume",
        "label": "变化量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "governanceEffect",
        "label": "治理效果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "chartFileId",
        "label": "对比图件",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "sil_capacity",
    "cn": "尺度保障能力评估",
    "group": "人工航道回淤分析",
    "api": "sil/capacity",
    "columns": [
      {
        "prop": "period",
        "label": "周期"
      },
      {
        "prop": "regionCode",
        "label": "区域"
      },
      {
        "prop": "forecastRef",
        "label": "预报依据"
      },
      {
        "prop": "assessLevel",
        "label": "保障水平"
      },
      {
        "prop": "riskPoints",
        "label": "风险点"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "regionCode",
        "label": "区域",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "regionCode",
        "label": "区域",
        "required": false,
        "type": "input"
      },
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "forecastRef",
        "label": "预报依据",
        "required": false,
        "type": "input"
      },
      {
        "prop": "scaleStandardId",
        "label": "scale_standard_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "guaranteeRate",
        "label": "达标率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "assessLevel",
        "label": "保障水平",
        "required": false,
        "type": "input"
      },
      {
        "prop": "riskPoints",
        "label": "风险点",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reportFileId",
        "label": "评估报告",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "sil_resource",
    "cn": "养护资源配置建议",
    "group": "人工航道回淤分析",
    "api": "sil/resource",
    "columns": [
      {
        "prop": "basis",
        "label": "依据"
      }
    ],
    "filters": [
      {
        "prop": "basis",
        "label": "依据",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "taskId",
        "label": "task_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "segmentId",
        "label": "segment_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipConfig",
        "label": "JSON 船舶配置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "personConfig",
        "label": "JSON 人员配置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "materialConfig",
        "label": "JSON 物资配置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "basis",
        "label": "依据",
        "required": false,
        "type": "input"
      },
      {
        "prop": "costEstimate",
        "label": "费用估算",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "sil_typhoon",
    "cn": "台风后淤积评估",
    "group": "人工航道回淤分析",
    "api": "sil/typhoon",
    "columns": [
      {
        "prop": "typhoonName",
        "label": "台风名称"
      },
      {
        "prop": "typhoonNo",
        "label": "台风编号"
      },
      {
        "prop": "siltIncrement",
        "label": "淤积增量"
      },
      {
        "prop": "resumeCondition",
        "label": "复航条件"
      }
    ],
    "filters": [
      {
        "prop": "typhoonName",
        "label": "台风名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "typhoonNo",
        "label": "台风编号",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "typhoonName",
        "label": "台风名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "typhoonNo",
        "label": "台风编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "beforeSurveyId",
        "label": "台风前测量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "afterSurveyId",
        "label": "台风后测量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "siltIncrement",
        "label": "淤积增量",
        "required": false,
        "type": "input"
      },
      {
        "prop": "obstructionDesc",
        "label": "碍航情况",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "resumeCondition",
        "label": "复航条件",
        "required": false,
        "type": "input"
      },
      {
        "prop": "assessAt",
        "label": "评估时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "sil_cost_benefit",
    "cn": "降本增效评估",
    "group": "人工航道回淤分析",
    "api": "sil/cost-benefit",
    "columns": [
      {
        "prop": "period",
        "label": "周期"
      },
      {
        "prop": "savedDays",
        "label": "节约工期"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "savedDays",
        "label": "节约工期",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "projectId",
        "label": "关联养护工程",
        "required": false,
        "type": "number"
      },
      {
        "prop": "maintCost",
        "label": "养护成本",
        "required": false,
        "type": "number"
      },
      {
        "prop": "savedDays",
        "label": "节约工期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "efficiencyGain",
        "label": "效率提升",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reducedDredgeVolume",
        "label": "减少疏浚量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "benefitAmount",
        "label": "效益金额",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reportFileId",
        "label": "评估报告",
        "required": false,
        "type": "number"
      }
    ]
  },
  {
    "key": "sil_decision_report",
    "cn": "回淤决策成果",
    "group": "人工航道回淤分析",
    "api": "sil/decision-report",
    "columns": [
      {
        "prop": "reportType",
        "label": "类型"
      },
      {
        "prop": "period",
        "label": "周期"
      },
      {
        "prop": "segmentIds",
        "label": "涉及航段"
      },
      {
        "prop": "chartIds",
        "label": "图表集合"
      },
      {
        "prop": "reportBy",
        "label": "编制人"
      }
    ],
    "filters": [
      {
        "prop": "reportType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "period",
        "label": "周期",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "reportType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "period",
        "label": "周期",
        "required": false,
        "type": "input"
      },
      {
        "prop": "segmentIds",
        "label": "涉及航段",
        "required": false,
        "type": "input"
      },
      {
        "prop": "content",
        "label": "TEXT 报告正文",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "chartIds",
        "label": "图表集合",
        "required": false,
        "type": "input"
      },
      {
        "prop": "mapConfig",
        "label": "JSON 一张图配置",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "fileId",
        "label": "导出文件",
        "required": false,
        "type": "number"
      },
      {
        "prop": "exportAt",
        "label": "导出时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "reportBy",
        "label": "编制人",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "int_system",
    "cn": "外部系统",
    "group": "接口集成",
    "api": "intg/system",
    "columns": [
      {
        "prop": "systemCode",
        "label": "系统编码"
      },
      {
        "prop": "systemName",
        "label": "系统名称"
      },
      {
        "prop": "endpoint",
        "label": "接入地址"
      },
      {
        "prop": "status",
        "label": "启用/停用"
      }
    ],
    "filters": [
      {
        "prop": "systemCode",
        "label": "系统编码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "systemName",
        "label": "系统名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "systemCode",
        "label": "系统编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "systemName",
        "label": "系统名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "systemType",
        "label": "监测/海图/生产/调度/政务/部级",
        "required": false,
        "type": "input"
      },
      {
        "prop": "direction",
        "label": "input/output/bidirectional",
        "required": false,
        "type": "input"
      },
      {
        "prop": "protocol",
        "label": "MQTT/RESTful/WebSocket/SSE/Database/File",
        "required": false,
        "type": "input"
      },
      {
        "prop": "endpoint",
        "label": "接入地址",
        "required": false,
        "type": "input"
      },
      {
        "prop": "ownerOrgId",
        "label": "责任单位",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "启用/停用",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "int_interface",
    "cn": "接口定义",
    "group": "接口集成",
    "api": "intg/interface",
    "columns": [
      {
        "prop": "interfaceCode",
        "label": "interface_code"
      },
      {
        "prop": "interfaceName",
        "label": "接口名称"
      },
      {
        "prop": "direction",
        "label": "方向"
      },
      {
        "prop": "protocol",
        "label": "协议"
      },
      {
        "prop": "status",
        "label": "状态"
      }
    ],
    "filters": [
      {
        "prop": "interfaceCode",
        "label": "interface_code",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "interfaceName",
        "label": "接口名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "systemId",
        "label": "system_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "interfaceCode",
        "label": "interface_code",
        "required": false,
        "type": "input"
      },
      {
        "prop": "interfaceName",
        "label": "接口名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataContent",
        "label": "数据内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "direction",
        "label": "方向",
        "required": false,
        "type": "input"
      },
      {
        "prop": "protocol",
        "label": "协议",
        "required": false,
        "type": "input"
      },
      {
        "prop": "frequency",
        "label": "频率",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lastSyncAt",
        "label": "最近同步时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "int_sync_log",
    "cn": "数据交换日志",
    "group": "接口集成",
    "api": "intg/sync-log",
    "columns": [
      {
        "prop": "batchNo",
        "label": "批次号"
      },
      {
        "prop": "syncType",
        "label": "类型"
      },
      {
        "prop": "dataCount",
        "label": "数据量"
      },
      {
        "prop": "successCount",
        "label": "成功数"
      },
      {
        "prop": "failCount",
        "label": "失败数"
      },
      {
        "prop": "result",
        "label": "结果"
      }
    ],
    "filters": [
      {
        "prop": "batchNo",
        "label": "批次号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "syncType",
        "label": "类型",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "interfaceId",
        "label": "interface_id",
        "required": false,
        "type": "number"
      },
      {
        "prop": "batchNo",
        "label": "批次号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "syncType",
        "label": "类型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataCount",
        "label": "数据量",
        "required": false,
        "type": "input"
      },
      {
        "prop": "successCount",
        "label": "成功数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "failCount",
        "label": "失败数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "startAt",
        "label": "起止时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "endAt",
        "label": "起止时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "result",
        "label": "结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "errorMsg",
        "label": "错误信息",
        "required": false,
        "type": "input"
      },
      {
        "prop": "payloadSample",
        "label": "报文样例",
        "required": false,
        "type": "textarea"
      }
    ]
  },
  {
    "key": "shp_position_terminal",
    "cn": "船舶定位终端",
    "group": "基础数据管理",
    "api": "shp/position-terminal",
    "columns": [
      {
        "prop": "terminalNo",
        "label": "终端编号"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 150
      },
      {
        "prop": "terminalType",
        "label": "终端类型",
        "dict": "pos_terminal_type"
      },
      {
        "prop": "commMode",
        "label": "通信方式",
        "dict": "pos_comm_mode"
      },
      {
        "prop": "cardNo",
        "label": "SIM/北斗卡号"
      },
      {
        "prop": "reportInterval",
        "label": "上报间隔(s)"
      },
      {
        "prop": "lastHeartbeat",
        "label": "最后心跳时间",
        "width": 170
      },
      {
        "prop": "runStatus",
        "label": "运行状态",
        "dict": "pos_run_status"
      }
    ],
    "filters": [
      {
        "prop": "terminalNo",
        "label": "终端编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "terminalType",
        "label": "终端类型",
        "mode": "eq",
        "dict": "pos_terminal_type",
        "type": "select"
      },
      {
        "prop": "commMode",
        "label": "通信方式",
        "mode": "eq",
        "dict": "pos_comm_mode",
        "type": "select"
      },
      {
        "prop": "runStatus",
        "label": "运行状态",
        "mode": "eq",
        "dict": "pos_run_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "terminalNo",
        "label": "终端编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "terminalType",
        "label": "终端类型",
        "required": false,
        "dict": "pos_terminal_type",
        "type": "select"
      },
      {
        "prop": "shipId",
        "label": "所属船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶唯一编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vendor",
        "label": "终端厂商",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceModel",
        "label": "设备型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "commMode",
        "label": "通信方式",
        "required": false,
        "dict": "pos_comm_mode",
        "type": "select"
      },
      {
        "prop": "cardNo",
        "label": "SIM/北斗卡号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "installDate",
        "label": "安装日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "installPos",
        "label": "安装位置",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reportInterval",
        "label": "上报间隔(s)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lastHeartbeat",
        "label": "最后心跳时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "runStatus",
        "label": "运行状态",
        "required": false,
        "dict": "pos_run_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "shp_realtime_status",
    "cn": "船舶实时状态",
    "group": "基础数据管理",
    "api": "shp/realtime-status",
    "columns": [
      {
        "prop": "shipName",
        "label": "船名",
        "width": 150
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "dict": "vessel_area"
      },
      {
        "prop": "navStatus",
        "label": "航行状态",
        "dict": "ship_nav_status"
      },
      {
        "prop": "workStatus",
        "label": "作业状态",
        "dict": "vessel_work_status"
      },
      {
        "prop": "speed",
        "label": "航速(kn)"
      },
      {
        "prop": "course",
        "label": "航向(°)",
        "width": 100
      },
      {
        "prop": "lon",
        "label": "经度",
        "width": 110
      },
      {
        "prop": "lat",
        "label": "纬度",
        "width": 110
      },
      {
        "prop": "dataSource",
        "label": "数据来源",
        "dict": "pos_source"
      },
      {
        "prop": "collectAt",
        "label": "采集时间",
        "width": 160
      }
    ],
    "filters": [
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "navStatus",
        "label": "航行状态",
        "mode": "eq",
        "dict": "ship_nav_status",
        "type": "select"
      },
      {
        "prop": "workStatus",
        "label": "作业状态",
        "mode": "eq",
        "dict": "vessel_work_status",
        "type": "select"
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "mode": "eq",
        "dict": "vessel_area",
        "type": "select"
      },
      {
        "prop": "dataSource",
        "label": "数据来源",
        "mode": "eq",
        "dict": "pos_source",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶唯一编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "terminalNo",
        "label": "定位终端编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "collectAt",
        "label": "采集时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "lon",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "坐标串(经度,纬度)",
        "required": false,
        "type": "input"
      },
      {
        "prop": "speed",
        "label": "航速(kn)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "course",
        "label": "航向(°)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "heading",
        "label": "船艏向(°)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "navStatus",
        "label": "航行状态",
        "required": false,
        "dict": "ship_nav_status",
        "type": "select"
      },
      {
        "prop": "workStatus",
        "label": "作业状态",
        "required": false,
        "dict": "vessel_work_status",
        "type": "select"
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "required": false,
        "dict": "vessel_area",
        "type": "select"
      },
      {
        "prop": "currentTaskId",
        "label": "当前任务ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "currentTask",
        "label": "当前任务",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataSource",
        "label": "数据来源",
        "required": false,
        "dict": "pos_source",
        "type": "select"
      }
    ]
  },
  {
    "key": "shp_track",
    "cn": "船舶轨迹",
    "group": "基础数据管理",
    "api": "shp/track",
    "columns": [
      {
        "prop": "shipName",
        "label": "船名",
        "width": 150
      },
      {
        "prop": "collectAt",
        "label": "采集时间",
        "width": 160
      },
      {
        "prop": "lon",
        "label": "经度",
        "width": 110
      },
      {
        "prop": "lat",
        "label": "纬度",
        "width": 110
      },
      {
        "prop": "speed",
        "label": "航速(kn)"
      },
      {
        "prop": "course",
        "label": "航向(°)",
        "width": 100
      },
      {
        "prop": "navStatus",
        "label": "航行状态",
        "dict": "ship_nav_status"
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "dict": "vessel_area"
      }
    ],
    "filters": [
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "navStatus",
        "label": "航行状态",
        "mode": "eq",
        "dict": "ship_nav_status",
        "type": "select"
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "mode": "eq",
        "dict": "vessel_area",
        "type": "select"
      },
      {
        "prop": "dataSource",
        "label": "数据来源",
        "mode": "eq",
        "dict": "pos_source",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶唯一编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "terminalNo",
        "label": "定位终端编号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "collectAt",
        "label": "采集时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "lon",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "geom",
        "label": "坐标串(经度,纬度)",
        "required": false,
        "type": "input"
      },
      {
        "prop": "speed",
        "label": "航速(kn)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "course",
        "label": "航向(°)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "heading",
        "label": "船艏向(°)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "navStatus",
        "label": "航行状态",
        "required": false,
        "dict": "ship_nav_status",
        "type": "select"
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "required": false,
        "dict": "vessel_area",
        "type": "select"
      },
      {
        "prop": "dataSource",
        "label": "数据来源",
        "required": false,
        "dict": "pos_source",
        "type": "select"
      }
    ]
  },
  {
    "key": "shp_geofence",
    "cn": "电子围栏",
    "group": "基础数据管理",
    "api": "shp/geofence",
    "columns": [
      {
        "prop": "fenceNo",
        "label": "围栏编号"
      },
      {
        "prop": "name",
        "label": "围栏名称",
        "width": 150
      },
      {
        "prop": "fenceType",
        "label": "围栏类型",
        "dict": "fence_type"
      },
      {
        "prop": "shape",
        "label": "区域形状",
        "dict": "fence_shape"
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "dict": "vessel_area"
      },
      {
        "prop": "areaSqkm",
        "label": "区域面积(km²)"
      },
      {
        "prop": "alertLevel",
        "label": "告警等级",
        "dict": "alarm_level"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "fence_status"
      }
    ],
    "filters": [
      {
        "prop": "name",
        "label": "围栏名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "fenceType",
        "label": "围栏类型",
        "mode": "eq",
        "dict": "fence_type",
        "type": "select"
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "mode": "eq",
        "dict": "vessel_area",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "fence_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "fenceNo",
        "label": "围栏编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "name",
        "label": "围栏名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "fenceType",
        "label": "围栏类型",
        "required": false,
        "dict": "fence_type",
        "type": "select"
      },
      {
        "prop": "shape",
        "label": "区域形状",
        "required": false,
        "dict": "fence_shape",
        "type": "select"
      },
      {
        "prop": "ruleMode",
        "label": "管控规则",
        "required": false,
        "dict": "fence_rule",
        "type": "select"
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "required": false,
        "dict": "vessel_area",
        "type": "select"
      },
      {
        "prop": "points",
        "label": "区域顶点(JSON)",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "centerLng",
        "label": "中心经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "centerLat",
        "label": "中心纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "corridorM",
        "label": "走廊半宽(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "areaSqkm",
        "label": "区域面积(km²)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "alertLevel",
        "label": "告警等级",
        "required": false,
        "dict": "alarm_level",
        "type": "select"
      },
      {
        "prop": "validFrom",
        "label": "生效日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "validTo",
        "label": "失效日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "fence_status",
        "type": "select"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "shp_geofence_alarm",
    "cn": "围栏告警",
    "group": "基础数据管理",
    "api": "shp/geofence-alarm",
    "columns": [
      {
        "prop": "alarmNo",
        "label": "告警编号"
      },
      {
        "prop": "fenceName",
        "label": "围栏名称",
        "width": 140
      },
      {
        "prop": "alarmType",
        "label": "告警类型",
        "dict": "alarm_type"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 130
      },
      {
        "prop": "alarmTime",
        "label": "告警时间",
        "width": 160
      },
      {
        "prop": "distanceM",
        "label": "偏离/越界距离(m)"
      },
      {
        "prop": "alarmLevel",
        "label": "告警等级",
        "dict": "alarm_level"
      },
      {
        "prop": "status",
        "label": "处置状态",
        "dict": "alarm_handle_status"
      }
    ],
    "filters": [
      {
        "prop": "fenceName",
        "label": "围栏名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "alarmType",
        "label": "告警类型",
        "mode": "eq",
        "dict": "alarm_type",
        "type": "select"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "status",
        "label": "处置状态",
        "mode": "eq",
        "dict": "alarm_handle_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "alarmNo",
        "label": "告警编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "fenceId",
        "label": "围栏ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "fenceName",
        "label": "围栏名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "fenceType",
        "label": "围栏类型",
        "required": false,
        "dict": "fence_type",
        "type": "select"
      },
      {
        "prop": "alarmType",
        "label": "告警类型",
        "required": false,
        "dict": "alarm_type",
        "type": "select"
      },
      {
        "prop": "alarmLevel",
        "label": "告警等级",
        "required": false,
        "dict": "alarm_level",
        "type": "select"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "alarmTime",
        "label": "告警时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "lon",
        "label": "经度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lat",
        "label": "纬度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "distanceM",
        "label": "偏离/越界距离(m)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "speed",
        "label": "航速(kn)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "workArea",
        "label": "作业区域",
        "required": false,
        "dict": "vessel_area",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "处置状态",
        "required": false,
        "dict": "alarm_handle_status",
        "type": "select"
      },
      {
        "prop": "handler",
        "label": "处置人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "handleTime",
        "label": "处置时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "handleRemark",
        "label": "处置说明",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_device",
    "cn": "船舶设备档案",
    "group": "船舶智能机务管理",
    "api": "mro/device",
    "columns": [
      {
        "prop": "deviceNo",
        "label": "设备编号"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "deviceSystem",
        "label": "设备系统",
        "dict": "mro_device_system"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "width": 150
      },
      {
        "prop": "modelSpec",
        "label": "型号规格"
      },
      {
        "prop": "useDate",
        "label": "投用日期"
      },
      {
        "prop": "totalRuntime",
        "label": "累计运行时长(h)"
      },
      {
        "prop": "status",
        "label": "当前状态",
        "dict": "mro_device_status"
      }
    ],
    "filters": [
      {
        "prop": "deviceNo",
        "label": "设备编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "deviceSystem",
        "label": "设备系统",
        "mode": "eq",
        "dict": "mro_device_system",
        "type": "select"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "status",
        "label": "当前状态",
        "mode": "eq",
        "dict": "mro_device_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "deviceNo",
        "label": "设备编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "所属船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceSystem",
        "label": "设备系统",
        "required": true,
        "dict": "mro_device_system",
        "type": "select"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "modelSpec",
        "label": "型号规格",
        "required": false,
        "type": "input"
      },
      {
        "prop": "manufacturer",
        "label": "生产厂家",
        "required": false,
        "type": "input"
      },
      {
        "prop": "factoryDate",
        "label": "出厂日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "useDate",
        "label": "投用日期",
        "required": true,
        "type": "date"
      },
      {
        "prop": "ratedParam",
        "label": "额定参数",
        "required": false,
        "type": "input"
      },
      {
        "prop": "designLife",
        "label": "设计寿命",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lifeUnit",
        "label": "寿命单位",
        "required": false,
        "dict": "mro_life_unit",
        "type": "select"
      },
      {
        "prop": "totalRuntime",
        "label": "累计运行时长(h)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "maintainCycle",
        "label": "厂家建议维保周期",
        "required": false,
        "type": "number"
      },
      {
        "prop": "cycleUnit",
        "label": "周期单位",
        "required": false,
        "dict": "mro_life_unit",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "当前状态",
        "required": true,
        "dict": "mro_device_status",
        "type": "select"
      },
      {
        "prop": "docNo",
        "label": "技术资料",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_hazard_kb",
    "cn": "安全隐患知识库",
    "group": "船舶智能机务管理",
    "api": "mro/hazard-kb",
    "columns": [
      {
        "prop": "hazardCode",
        "label": "隐患编码"
      },
      {
        "prop": "hazardCategory",
        "label": "隐患分类",
        "dict": "mro_hazard_category"
      },
      {
        "prop": "hazardName",
        "label": "隐患名称",
        "width": 180
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "dict": "mro_risk_level"
      },
      {
        "prop": "applicableShipType",
        "label": "适用船型",
        "width": 180
      },
      {
        "prop": "version",
        "label": "版本号"
      },
      {
        "prop": "useCount",
        "label": "引用次数"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mro_hazard_status"
      }
    ],
    "filters": [
      {
        "prop": "hazardCode",
        "label": "隐患编码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "hazardName",
        "label": "隐患名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "hazardCategory",
        "label": "隐患分类",
        "mode": "eq",
        "dict": "mro_hazard_category",
        "type": "select"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "mode": "eq",
        "dict": "mro_risk_level",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mro_hazard_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "hazardCode",
        "label": "隐患编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "hazardCategory",
        "label": "隐患分类",
        "required": true,
        "dict": "mro_hazard_category",
        "type": "select"
      },
      {
        "prop": "hazardName",
        "label": "隐患名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "hazardDesc",
        "label": "隐患描述",
        "required": true,
        "type": "textarea"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "required": true,
        "dict": "mro_risk_level",
        "type": "select"
      },
      {
        "prop": "judgeCriteria",
        "label": "判定标准",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "prevention",
        "label": "防范措施",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "rectifyRequirement",
        "label": "整改要求",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "typicalCase",
        "label": "典型案例",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "applicableShipType",
        "label": "适用船型",
        "required": false,
        "type": "input"
      },
      {
        "prop": "version",
        "label": "版本号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "useCount",
        "label": "引用次数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mro_hazard_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_check_tpl",
    "cn": "安全检查模板",
    "group": "船舶智能机务管理",
    "api": "mro/check-tpl",
    "columns": [
      {
        "prop": "tplNo",
        "label": "模板编号"
      },
      {
        "prop": "tplName",
        "label": "模板名称",
        "width": 180
      },
      {
        "prop": "checkType",
        "label": "检查类型",
        "dict": "mro_check_type"
      },
      {
        "prop": "vesselType",
        "label": "适用船型",
        "dict": "vessel_type"
      },
      {
        "prop": "itemCount",
        "label": "检查项数"
      },
      {
        "prop": "version",
        "label": "版本号"
      },
      {
        "prop": "effectiveDate",
        "label": "生效日期"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mro_tpl_status"
      }
    ],
    "filters": [
      {
        "prop": "tplName",
        "label": "模板名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "checkType",
        "label": "检查类型",
        "mode": "eq",
        "dict": "mro_check_type",
        "type": "select"
      },
      {
        "prop": "vesselType",
        "label": "适用船型",
        "mode": "eq",
        "dict": "vessel_type",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mro_tpl_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "tplNo",
        "label": "模板编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "tplName",
        "label": "模板名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "checkType",
        "label": "检查类型",
        "required": true,
        "dict": "mro_check_type",
        "type": "select"
      },
      {
        "prop": "vesselType",
        "label": "适用船型",
        "required": true,
        "dict": "vessel_type",
        "type": "select"
      },
      {
        "prop": "itemCount",
        "label": "检查项数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "standardRef",
        "label": "标准依据",
        "required": false,
        "type": "input"
      },
      {
        "prop": "version",
        "label": "版本号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "effectiveDate",
        "label": "生效日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mro_tpl_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_safety_check",
    "cn": "安全检查单",
    "group": "船舶智能机务管理",
    "api": "mro/safety-check",
    "columns": [
      {
        "prop": "checkNo",
        "label": "检查单号",
        "width": 180
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "checkType",
        "label": "检查类型",
        "dict": "mro_check_type"
      },
      {
        "prop": "checkDate",
        "label": "检查日期"
      },
      {
        "prop": "conclusion",
        "label": "检查结论",
        "dict": "mro_check_conclusion"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mro_check_status"
      },
      {
        "prop": "totalItems",
        "label": "检查项数"
      },
      {
        "prop": "issueCount",
        "label": "问题数"
      }
    ],
    "filters": [
      {
        "prop": "checkNo",
        "label": "检查单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "checkType",
        "label": "检查类型",
        "mode": "eq",
        "dict": "mro_check_type",
        "type": "select"
      },
      {
        "prop": "checkDate",
        "label": "检查日期",
        "mode": "eq",
        "type": "date"
      },
      {
        "prop": "conclusion",
        "label": "检查结论",
        "mode": "eq",
        "dict": "mro_check_conclusion",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mro_check_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "checkNo",
        "label": "检查单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "受检船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselType",
        "label": "船型",
        "required": false,
        "dict": "vessel_type",
        "type": "select"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "checkType",
        "label": "检查类型",
        "required": true,
        "dict": "mro_check_type",
        "type": "select"
      },
      {
        "prop": "checkDate",
        "label": "检查日期",
        "required": true,
        "type": "date"
      },
      {
        "prop": "checkOrg",
        "label": "检查机构",
        "required": true,
        "type": "input"
      },
      {
        "prop": "checkers",
        "label": "检查人员",
        "required": true,
        "type": "input"
      },
      {
        "prop": "standardRef",
        "label": "标准依据",
        "required": false,
        "type": "input"
      },
      {
        "prop": "totalItems",
        "label": "检查项数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "passItems",
        "label": "合格项数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "issueCount",
        "label": "问题数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "highRiskCount",
        "label": "高风险问题数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "conclusion",
        "label": "检查结论",
        "required": true,
        "dict": "mro_check_conclusion",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mro_check_status",
        "type": "select"
      },
      {
        "prop": "overdueDays",
        "label": "逾期天数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "duplicateFlag",
        "label": "重复检查",
        "required": false,
        "dict": "mro_yes_no",
        "type": "select"
      },
      {
        "prop": "closeDate",
        "label": "闭环日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "attachment",
        "label": "附件",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_safety_check_item",
    "cn": "安全检查项",
    "group": "船舶智能机务管理",
    "api": "mro/safety-check-item",
    "columns": [
      {
        "prop": "checkNo",
        "label": "检查单号",
        "width": 170
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 130
      },
      {
        "prop": "itemName",
        "label": "检查项名称",
        "width": 190
      },
      {
        "prop": "checkResult",
        "label": "检查结果",
        "dict": "mro_check_result"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "dict": "mro_risk_level"
      },
      {
        "prop": "rectifyDeadline",
        "label": "整改期限"
      },
      {
        "prop": "rectifyOwner",
        "label": "整改责任人"
      },
      {
        "prop": "recheckResult",
        "label": "复查结果",
        "dict": "mro_recheck_result"
      },
      {
        "prop": "itemStatus",
        "label": "检查项状态",
        "dict": "mro_item_status"
      }
    ],
    "filters": [
      {
        "prop": "checkNo",
        "label": "检查单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "checkResult",
        "label": "检查结果",
        "mode": "eq",
        "dict": "mro_check_result",
        "type": "select"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "mode": "eq",
        "dict": "mro_risk_level",
        "type": "select"
      },
      {
        "prop": "itemStatus",
        "label": "检查项状态",
        "mode": "eq",
        "dict": "mro_item_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "checkId",
        "label": "检查单ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "checkNo",
        "label": "检查单号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "itemName",
        "label": "检查项名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "hazardId",
        "label": "关联隐患ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "hazardName",
        "label": "关联隐患",
        "required": false,
        "type": "input"
      },
      {
        "prop": "checkResult",
        "label": "检查结果",
        "required": true,
        "dict": "mro_check_result",
        "type": "select"
      },
      {
        "prop": "issueDesc",
        "label": "问题描述",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "required": false,
        "dict": "mro_risk_level",
        "type": "select"
      },
      {
        "prop": "rectifyDeadline",
        "label": "整改期限",
        "required": false,
        "type": "date"
      },
      {
        "prop": "rectifyOwner",
        "label": "整改责任人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "overdueFlag",
        "label": "是否逾期",
        "required": false,
        "dict": "mro_yes_no",
        "type": "select"
      },
      {
        "prop": "rectifyResult",
        "label": "整改结果",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "rectifyDate",
        "label": "整改完成日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "recheckResult",
        "label": "复查结果",
        "required": false,
        "dict": "mro_recheck_result",
        "type": "select"
      },
      {
        "prop": "rechecker",
        "label": "复查人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "recheckAt",
        "label": "复查时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "itemStatus",
        "label": "检查项状态",
        "required": false,
        "dict": "mro_item_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_maint_item",
    "cn": "维保项目配置",
    "group": "船舶智能机务管理",
    "api": "mro/maint-item",
    "columns": [
      {
        "prop": "itemNo",
        "label": "项目编号"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "width": 150
      },
      {
        "prop": "itemName",
        "label": "项目名称",
        "width": 180
      },
      {
        "prop": "maintType",
        "label": "维保类型",
        "dict": "mro_maint_type"
      },
      {
        "prop": "cycleType",
        "label": "周期类型",
        "dict": "mro_cycle_type"
      },
      {
        "prop": "cycleValue",
        "label": "周期值"
      },
      {
        "prop": "vendorCycle",
        "label": "厂家建议周期"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mro_tpl_status"
      }
    ],
    "filters": [
      {
        "prop": "itemNo",
        "label": "项目编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "maintType",
        "label": "维保类型",
        "mode": "eq",
        "dict": "mro_maint_type",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mro_tpl_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "itemNo",
        "label": "项目编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceId",
        "label": "设备ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "itemName",
        "label": "项目名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "maintType",
        "label": "维保类型",
        "required": true,
        "dict": "mro_maint_type",
        "type": "select"
      },
      {
        "prop": "cycleType",
        "label": "周期类型",
        "required": true,
        "dict": "mro_cycle_type",
        "type": "select"
      },
      {
        "prop": "cycleValue",
        "label": "周期值",
        "required": true,
        "type": "number"
      },
      {
        "prop": "vendorCycle",
        "label": "厂家建议周期",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lastDate",
        "label": "上次执行日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "lastRuntime",
        "label": "上次执行运行时长(h)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dutyTeam",
        "label": "责任班组",
        "required": false,
        "type": "input"
      },
      {
        "prop": "stdHours",
        "label": "标准工时(h)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "estCost",
        "label": "预估费用(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "spareName",
        "label": "所需备件",
        "required": false,
        "type": "input"
      },
      {
        "prop": "adviseCycle",
        "label": "建议周期",
        "required": false,
        "type": "number"
      },
      {
        "prop": "adviseReason",
        "label": "调整依据",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "mro_tpl_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_maint_plan",
    "cn": "维保保养计划",
    "group": "船舶智能机务管理",
    "api": "mro/maint-plan",
    "columns": [
      {
        "prop": "planNo",
        "label": "计划号",
        "width": 170
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "width": 140
      },
      {
        "prop": "maintType",
        "label": "维保类型",
        "dict": "mro_maint_type"
      },
      {
        "prop": "itemName",
        "label": "维保项目",
        "width": 180
      },
      {
        "prop": "plannedDate",
        "label": "计划日期"
      },
      {
        "prop": "basis",
        "label": "生成依据",
        "dict": "mro_maint_basis"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mro_maint_status"
      },
      {
        "prop": "actualDate",
        "label": "实际完成日期"
      }
    ],
    "filters": [
      {
        "prop": "planNo",
        "label": "计划号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "maintType",
        "label": "维保类型",
        "mode": "eq",
        "dict": "mro_maint_type",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mro_maint_status",
        "type": "select"
      },
      {
        "prop": "plannedDate",
        "label": "计划日期",
        "mode": "eq",
        "type": "date"
      }
    ],
    "form": [
      {
        "prop": "planNo",
        "label": "计划号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceId",
        "label": "设备ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceSystem",
        "label": "设备系统",
        "required": false,
        "dict": "mro_device_system",
        "type": "select"
      },
      {
        "prop": "maintType",
        "label": "维保类型",
        "required": true,
        "dict": "mro_maint_type",
        "type": "select"
      },
      {
        "prop": "itemName",
        "label": "维保项目",
        "required": true,
        "type": "input"
      },
      {
        "prop": "plannedDate",
        "label": "计划日期",
        "required": true,
        "type": "date"
      },
      {
        "prop": "cycleDays",
        "label": "周期天数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "basis",
        "label": "生成依据",
        "required": true,
        "dict": "mro_maint_basis",
        "type": "select"
      },
      {
        "prop": "source",
        "label": "来源",
        "required": true,
        "dict": "mro_maint_source",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mro_maint_status",
        "type": "select"
      },
      {
        "prop": "remindDate",
        "label": "提醒时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "execUser",
        "label": "执行人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "actualDate",
        "label": "实际完成日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "workContent",
        "label": "工作内容",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "cost",
        "label": "费用(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reqNo",
        "label": "关联领用单",
        "required": false,
        "type": "input"
      },
      {
        "prop": "approveStatus",
        "label": "审批状态",
        "required": false,
        "dict": "mro_approve_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_energy",
    "cn": "船舶能耗记录",
    "group": "船舶智能机务管理",
    "api": "mro/energy",
    "columns": [
      {
        "prop": "recordNo",
        "label": "记录编号"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "statDate",
        "label": "统计日期"
      },
      {
        "prop": "voyageNo",
        "label": "航次"
      },
      {
        "prop": "workType",
        "label": "作业类型",
        "dict": "mro_work_type"
      },
      {
        "prop": "fuelQty",
        "label": "燃油消耗(L)"
      },
      {
        "prop": "powerQty",
        "label": "电耗(kWh)"
      },
      {
        "prop": "voyageDistance",
        "label": "航行里程(nm)"
      },
      {
        "prop": "workVolume",
        "label": "作业量(m³)"
      },
      {
        "prop": "navigateUnit",
        "label": "航行单耗(L/n mile)"
      }
    ],
    "filters": [
      {
        "prop": "recordNo",
        "label": "记录编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "workType",
        "label": "作业类型",
        "mode": "eq",
        "dict": "mro_work_type",
        "type": "select"
      },
      {
        "prop": "statDate",
        "label": "统计日期",
        "mode": "eq",
        "type": "date"
      },
      {
        "prop": "dataSource",
        "label": "数据来源",
        "mode": "eq",
        "dict": "mro_energy_source",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "recordNo",
        "label": "记录编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "statDate",
        "label": "统计日期",
        "required": true,
        "type": "date"
      },
      {
        "prop": "voyageNo",
        "label": "航次",
        "required": false,
        "type": "input"
      },
      {
        "prop": "workType",
        "label": "作业类型",
        "required": true,
        "dict": "mro_work_type",
        "type": "select"
      },
      {
        "prop": "fuelType",
        "label": "燃油类型",
        "required": false,
        "dict": "mro_fuel_type",
        "type": "select"
      },
      {
        "prop": "fuelQty",
        "label": "燃油消耗(L)",
        "required": true,
        "type": "number"
      },
      {
        "prop": "powerQty",
        "label": "电耗(kWh)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "fuelPrice",
        "label": "燃油单价(元/L)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "powerPrice",
        "label": "电价(元/kWh)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "voyageDistance",
        "label": "航行里程(nm)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "workHours",
        "label": "作业时长(h)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "workVolume",
        "label": "作业量(m³)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "energyTotal",
        "label": "综合能耗(kgce)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "navigateUnit",
        "label": "航行单耗(L/n mile)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "volumeUnit",
        "label": "方量单耗(L/m³)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "dataSource",
        "label": "数据来源",
        "required": true,
        "dict": "mro_energy_source",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "mro_data_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_energy_benchmark",
    "cn": "能耗标杆",
    "group": "船舶智能机务管理",
    "api": "mro/energy-benchmark",
    "columns": [
      {
        "prop": "benchmarkNo",
        "label": "标杆编号"
      },
      {
        "prop": "shipType",
        "label": "船型",
        "dict": "vessel_type"
      },
      {
        "prop": "workType",
        "label": "作业类型",
        "dict": "mro_work_type"
      },
      {
        "prop": "period",
        "label": "周期",
        "dict": "mro_period"
      },
      {
        "prop": "statYear",
        "label": "年度"
      },
      {
        "prop": "benchmarkValue",
        "label": "标杆值"
      },
      {
        "prop": "unit",
        "label": "计量单位"
      },
      {
        "prop": "source",
        "label": "标杆来源",
        "dict": "mro_benchmark_source"
      },
      {
        "prop": "effectiveDate",
        "label": "生效时间"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mro_tpl_status"
      }
    ],
    "filters": [
      {
        "prop": "benchmarkNo",
        "label": "标杆编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipType",
        "label": "船型",
        "mode": "eq",
        "dict": "vessel_type",
        "type": "select"
      },
      {
        "prop": "workType",
        "label": "作业类型",
        "mode": "eq",
        "dict": "mro_work_type",
        "type": "select"
      },
      {
        "prop": "source",
        "label": "标杆来源",
        "mode": "eq",
        "dict": "mro_benchmark_source",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "benchmarkNo",
        "label": "标杆编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipType",
        "label": "船型",
        "required": true,
        "dict": "vessel_type",
        "type": "select"
      },
      {
        "prop": "workType",
        "label": "作业类型",
        "required": false,
        "dict": "mro_work_type",
        "type": "select"
      },
      {
        "prop": "period",
        "label": "周期",
        "required": true,
        "dict": "mro_period",
        "type": "select"
      },
      {
        "prop": "statYear",
        "label": "年度",
        "required": false,
        "type": "number"
      },
      {
        "prop": "benchmarkValue",
        "label": "标杆值",
        "required": true,
        "type": "number"
      },
      {
        "prop": "unit",
        "label": "计量单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "source",
        "label": "标杆来源",
        "required": true,
        "dict": "mro_benchmark_source",
        "type": "select"
      },
      {
        "prop": "effectiveDate",
        "label": "生效时间",
        "required": true,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "mro_tpl_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_dredge_efficiency",
    "cn": "挖泥作业统计",
    "group": "船舶智能机务管理",
    "api": "mro/dredge-efficiency",
    "columns": [
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "statDate",
        "label": "统计日期"
      },
      {
        "prop": "shift",
        "label": "班次",
        "dict": "mro_shift"
      },
      {
        "prop": "volume",
        "label": "有效挖方量(m³)"
      },
      {
        "prop": "timeUtil",
        "label": "时间利用率(%)"
      },
      {
        "prop": "productivity",
        "label": "生产效率(m³/h)"
      },
      {
        "prop": "efficiencyLevel",
        "label": "效率等级",
        "dict": "mro_eff_level"
      }
    ],
    "filters": [
      {
        "prop": "statNo",
        "label": "统计编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "statDate",
        "label": "统计日期",
        "mode": "eq",
        "type": "date"
      },
      {
        "prop": "shift",
        "label": "班次",
        "mode": "eq",
        "dict": "mro_shift",
        "type": "select"
      },
      {
        "prop": "efficiencyLevel",
        "label": "效率等级",
        "mode": "eq",
        "dict": "mro_eff_level",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "statNo",
        "label": "统计编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "taskName",
        "label": "关联养护任务",
        "required": false,
        "type": "input"
      },
      {
        "prop": "statDate",
        "label": "统计日期",
        "required": true,
        "type": "date"
      },
      {
        "prop": "shift",
        "label": "班次",
        "required": true,
        "dict": "mro_shift",
        "type": "select"
      },
      {
        "prop": "workHours",
        "label": "施工时长(h)",
        "required": true,
        "type": "number"
      },
      {
        "prop": "runningHours",
        "label": "运转时间(h)",
        "required": true,
        "type": "number"
      },
      {
        "prop": "standbyHours",
        "label": "停工等待时间(h)",
        "required": true,
        "type": "number"
      },
      {
        "prop": "volume",
        "label": "有效挖方量(m³)",
        "required": true,
        "type": "number"
      },
      {
        "prop": "fuelQty",
        "label": "燃油消耗(L)",
        "required": true,
        "type": "number"
      },
      {
        "prop": "powerQty",
        "label": "电力消耗(kWh)",
        "required": true,
        "type": "number"
      },
      {
        "prop": "fuelPrice",
        "label": "燃油单价(元/L)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "powerPrice",
        "label": "电价(元/kWh)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "timeUtil",
        "label": "时间利用率(%)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "stopRate",
        "label": "停工率(%)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "hourProductivity",
        "label": "小时生产率(m³/h)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "productivity",
        "label": "生产效率(m³/h)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipProductivity",
        "label": "船产率(m³/天)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitEnergy",
        "label": "单位能耗(kgce/m³)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "cost",
        "label": "成本(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "efficiencyLevel",
        "label": "效率等级",
        "required": false,
        "dict": "mro_eff_level",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": false,
        "dict": "mro_data_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_tech_status_eval",
    "cn": "技术状态评估",
    "group": "船舶智能机务管理",
    "api": "mro/tech-status-eval",
    "columns": [
      {
        "prop": "evalNo",
        "label": "评估编号"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "evalDate",
        "label": "评估日期"
      },
      {
        "prop": "modelVersion",
        "label": "模型版本"
      },
      {
        "prop": "healthIndex",
        "label": "健康指数"
      },
      {
        "prop": "agingDegree",
        "label": "老化程度(%)"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "dict": "mro_eval_risk"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mro_eval_status"
      }
    ],
    "filters": [
      {
        "prop": "evalNo",
        "label": "评估编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "evalDate",
        "label": "评估日期",
        "mode": "eq",
        "type": "date"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "mode": "eq",
        "dict": "mro_eval_risk",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mro_eval_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "evalNo",
        "label": "评估编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "evalDate",
        "label": "评估日期",
        "required": true,
        "type": "date"
      },
      {
        "prop": "modelVersion",
        "label": "模型版本",
        "required": true,
        "type": "input"
      },
      {
        "prop": "mainScore",
        "label": "主机得分",
        "required": false,
        "type": "number"
      },
      {
        "prop": "auxScore",
        "label": "辅机得分",
        "required": false,
        "type": "number"
      },
      {
        "prop": "navScore",
        "label": "导航得分",
        "required": false,
        "type": "number"
      },
      {
        "prop": "aidScore",
        "label": "助航得分",
        "required": false,
        "type": "number"
      },
      {
        "prop": "hullScore",
        "label": "船体得分",
        "required": false,
        "type": "number"
      },
      {
        "prop": "healthIndex",
        "label": "健康指数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "agingDegree",
        "label": "老化程度(%)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "required": true,
        "dict": "mro_eval_risk",
        "type": "select"
      },
      {
        "prop": "evalConclusion",
        "label": "评估结论",
        "required": true,
        "type": "textarea"
      },
      {
        "prop": "maintAdvice",
        "label": "维修建议",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mro_eval_status",
        "type": "select"
      },
      {
        "prop": "evalUser",
        "label": "评估人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "confirmUser",
        "label": "确认人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reportFile",
        "label": "报告文件",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_spare_part_forecast",
    "cn": "备件消耗预测",
    "group": "船舶智能机务管理",
    "api": "mro/spare-part-forecast",
    "columns": [
      {
        "prop": "forecastNo",
        "label": "预测编号"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "partName",
        "label": "备件名称",
        "width": 160
      },
      {
        "prop": "partType",
        "label": "备件类型",
        "dict": "mro_part_type"
      },
      {
        "prop": "forecastPeriod",
        "label": "预测周期",
        "dict": "mro_forecast_period"
      },
      {
        "prop": "forecastQty",
        "label": "预测需求量"
      },
      {
        "prop": "suggestQty",
        "label": "建议采购量"
      },
      {
        "prop": "confidence",
        "label": "置信度",
        "dict": "mro_confidence"
      },
      {
        "prop": "confirmStatus",
        "label": "确认状态",
        "dict": "mro_confirm_status"
      }
    ],
    "filters": [
      {
        "prop": "forecastNo",
        "label": "预测编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "partName",
        "label": "备件名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "partType",
        "label": "备件类型",
        "mode": "eq",
        "dict": "mro_part_type",
        "type": "select"
      },
      {
        "prop": "confidence",
        "label": "置信度",
        "mode": "eq",
        "dict": "mro_confidence",
        "type": "select"
      },
      {
        "prop": "confirmStatus",
        "label": "确认状态",
        "mode": "eq",
        "dict": "mro_confirm_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "forecastNo",
        "label": "预测编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "partName",
        "label": "备件名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "partSpec",
        "label": "规格",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceSystem",
        "label": "所属设备",
        "required": false,
        "dict": "mro_device_system",
        "type": "select"
      },
      {
        "prop": "partType",
        "label": "备件类型",
        "required": true,
        "dict": "mro_part_type",
        "type": "select"
      },
      {
        "prop": "forecastPeriod",
        "label": "预测周期",
        "required": true,
        "dict": "mro_forecast_period",
        "type": "select"
      },
      {
        "prop": "historyQty",
        "label": "历史消耗量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "forecastQty",
        "label": "预测需求量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "qtyUnit",
        "label": "单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "replaceNode",
        "label": "更换节点",
        "required": false,
        "type": "date"
      },
      {
        "prop": "confidence",
        "label": "置信度",
        "required": true,
        "dict": "mro_confidence",
        "type": "select"
      },
      {
        "prop": "stockQty",
        "label": "当前库存",
        "required": false,
        "type": "number"
      },
      {
        "prop": "suggestQty",
        "label": "建议采购量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "modelVersion",
        "label": "模型版本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "genTime",
        "label": "生成时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "confirmStatus",
        "label": "确认状态",
        "required": false,
        "dict": "mro_confirm_status",
        "type": "select"
      },
      {
        "prop": "ignoreReason",
        "label": "忽略原因",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_repair_forecast",
    "cn": "维修技改建议",
    "group": "船舶智能机务管理",
    "api": "mro/repair-forecast",
    "columns": [
      {
        "prop": "adviceNo",
        "label": "建议编号"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "deviceSystem",
        "label": "设备系统",
        "dict": "mro_device_system"
      },
      {
        "prop": "forecastType",
        "label": "预测类型",
        "dict": "mro_forecast_type"
      },
      {
        "prop": "necessity",
        "label": "必要性",
        "dict": "mro_necessity"
      },
      {
        "prop": "bestTiming",
        "label": "最佳实施时机"
      },
      {
        "prop": "budgetValue",
        "label": "预算建议(万元)"
      },
      {
        "prop": "auditStatus",
        "label": "审核状态",
        "dict": "mro_advice_status"
      }
    ],
    "filters": [
      {
        "prop": "adviceNo",
        "label": "建议编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "forecastType",
        "label": "预测类型",
        "mode": "eq",
        "dict": "mro_forecast_type",
        "type": "select"
      },
      {
        "prop": "necessity",
        "label": "必要性",
        "mode": "eq",
        "dict": "mro_necessity",
        "type": "select"
      },
      {
        "prop": "auditStatus",
        "label": "审核状态",
        "mode": "eq",
        "dict": "mro_advice_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "adviceNo",
        "label": "建议编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceSystem",
        "label": "设备系统",
        "required": true,
        "dict": "mro_device_system",
        "type": "select"
      },
      {
        "prop": "forecastType",
        "label": "预测类型",
        "required": true,
        "dict": "mro_forecast_type",
        "type": "select"
      },
      {
        "prop": "necessity",
        "label": "必要性",
        "required": true,
        "dict": "mro_necessity",
        "type": "select"
      },
      {
        "prop": "bestTiming",
        "label": "最佳实施时机",
        "required": false,
        "type": "input"
      },
      {
        "prop": "content",
        "label": "技改内容",
        "required": true,
        "type": "textarea"
      },
      {
        "prop": "budgetValue",
        "label": "预算建议(万元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "budgetNote",
        "label": "预算依据",
        "required": false,
        "type": "input"
      },
      {
        "prop": "planDesc",
        "label": "实施计划",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "basisDesc",
        "label": "依据说明",
        "required": true,
        "type": "textarea"
      },
      {
        "prop": "modelVersion",
        "label": "模型版本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "genTime",
        "label": "生成时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "auditStatus",
        "label": "审核状态",
        "required": false,
        "dict": "mro_advice_status",
        "type": "select"
      },
      {
        "prop": "auditUser",
        "label": "审核人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "auditTime",
        "label": "审核时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "rejectReason",
        "label": "否决原因",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_lifecycle",
    "cn": "机务全生命周期",
    "group": "船舶智能机务管理",
    "api": "mro/lifecycle",
    "columns": [
      {
        "prop": "eventNo",
        "label": "事件编号"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "stage",
        "label": "阶段",
        "dict": "mro_life_stage"
      },
      {
        "prop": "eventDate",
        "label": "事件日期"
      },
      {
        "prop": "eventType",
        "label": "事件类型",
        "width": 160
      },
      {
        "prop": "cost",
        "label": "费用(元)"
      },
      {
        "prop": "operator",
        "label": "经办人"
      },
      {
        "prop": "relatedBiz",
        "label": "关联业务",
        "width": 170
      },
      {
        "prop": "dataSource",
        "label": "数据来源",
        "dict": "mro_life_source"
      }
    ],
    "filters": [
      {
        "prop": "eventNo",
        "label": "事件编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "stage",
        "label": "阶段",
        "mode": "eq",
        "dict": "mro_life_stage",
        "type": "select"
      },
      {
        "prop": "eventType",
        "label": "事件类型",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "eventDate",
        "label": "事件日期",
        "mode": "eq",
        "type": "date"
      }
    ],
    "form": [
      {
        "prop": "eventNo",
        "label": "事件编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "stage",
        "label": "阶段",
        "required": true,
        "dict": "mro_life_stage",
        "type": "select"
      },
      {
        "prop": "eventDate",
        "label": "事件日期",
        "required": true,
        "type": "date"
      },
      {
        "prop": "eventType",
        "label": "事件类型",
        "required": true,
        "type": "input"
      },
      {
        "prop": "eventDesc",
        "label": "事件描述",
        "required": true,
        "type": "textarea"
      },
      {
        "prop": "cost",
        "label": "费用(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "docNo",
        "label": "技术资料",
        "required": false,
        "type": "input"
      },
      {
        "prop": "operator",
        "label": "经办人",
        "required": true,
        "type": "input"
      },
      {
        "prop": "relatedBiz",
        "label": "关联业务",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataSource",
        "label": "数据来源",
        "required": false,
        "dict": "mro_life_source",
        "type": "select"
      },
      {
        "prop": "sourceFlag",
        "label": "补录标记",
        "required": false,
        "dict": "mro_yes_no",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mro_fault",
    "cn": "故障记录",
    "group": "船舶智能机务管理",
    "api": "mro/fault",
    "columns": [
      {
        "prop": "faultNo",
        "label": "故障编号",
        "width": 180
      },
      {
        "prop": "shipName",
        "label": "船名",
        "width": 140
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "width": 140
      },
      {
        "prop": "discoverTime",
        "label": "发现时间",
        "width": 170
      },
      {
        "prop": "faultLevel",
        "label": "故障等级",
        "dict": "mro_fault_level"
      },
      {
        "prop": "stopFlag",
        "label": "是否停机",
        "dict": "mro_yes_no"
      },
      {
        "prop": "stopHours",
        "label": "停机时长(h)"
      },
      {
        "prop": "faultCost",
        "label": "维修费用(元)"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mro_fault_status"
      },
      {
        "prop": "registerUser",
        "label": "登记人"
      }
    ],
    "filters": [
      {
        "prop": "faultNo",
        "label": "故障编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "faultLevel",
        "label": "故障等级",
        "mode": "eq",
        "dict": "mro_fault_level",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mro_fault_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "faultNo",
        "label": "故障编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "shipId",
        "label": "船舶ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "shipName",
        "label": "船名",
        "required": false,
        "type": "input"
      },
      {
        "prop": "vesselNo",
        "label": "船舶编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unitName",
        "label": "管理单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "deviceId",
        "label": "设备ID",
        "required": false,
        "type": "number"
      },
      {
        "prop": "deviceName",
        "label": "设备名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "discoverTime",
        "label": "发现时间",
        "required": true,
        "type": "date"
      },
      {
        "prop": "faultDesc",
        "label": "故障现象",
        "required": true,
        "type": "textarea"
      },
      {
        "prop": "faultLevel",
        "label": "故障等级",
        "required": true,
        "dict": "mro_fault_level",
        "type": "select"
      },
      {
        "prop": "stopFlag",
        "label": "是否停机",
        "required": true,
        "dict": "mro_yes_no",
        "type": "select"
      },
      {
        "prop": "stopHours",
        "label": "停机时长(h)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "handleWay",
        "label": "处理方式",
        "required": false,
        "type": "input"
      },
      {
        "prop": "fixTime",
        "label": "修复时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "faultCost",
        "label": "维修费用(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "relatedPlanNo",
        "label": "关联维保计划",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mro_fault_status",
        "type": "select"
      },
      {
        "prop": "registerUser",
        "label": "登记人",
        "required": true,
        "type": "input"
      },
      {
        "prop": "repeatFlag",
        "label": "重复故障",
        "required": false,
        "dict": "mro_yes_no",
        "type": "select"
      },
      {
        "prop": "attachment",
        "label": "附件",
        "required": false,
        "type": "input"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_category",
    "cn": "物资分类",
    "group": "养护物资管理",
    "api": "mat/category",
    "columns": [
      {
        "prop": "categoryCode",
        "label": "分类编码"
      },
      {
        "prop": "categoryName",
        "label": "分类名称",
        "width": 150
      },
      {
        "prop": "parentCode",
        "label": "上级分类编码"
      },
      {
        "prop": "level",
        "label": "层级"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mat_common_status"
      },
      {
        "prop": "sortNo",
        "label": "排序"
      }
    ],
    "filters": [
      {
        "prop": "categoryCode",
        "label": "分类编码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "categoryName",
        "label": "分类名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "level",
        "label": "层级",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mat_common_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "categoryCode",
        "label": "分类编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "categoryName",
        "label": "分类名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "parentCode",
        "label": "上级分类编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "level",
        "label": "层级",
        "required": true,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mat_common_status",
        "type": "select"
      },
      {
        "prop": "sortNo",
        "label": "排序",
        "required": false,
        "type": "number"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_material",
    "cn": "物资品规档案",
    "group": "养护物资管理",
    "api": "mat/material",
    "columns": [
      {
        "prop": "materialCode",
        "label": "物资编码"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "specModel",
        "label": "规格型号"
      },
      {
        "prop": "unit",
        "label": "计量单位",
        "dict": "mat_unit"
      },
      {
        "prop": "cat1",
        "label": "一级分类",
        "dict": "mat_cat1"
      },
      {
        "prop": "qtyAvailable",
        "label": "可用量"
      },
      {
        "prop": "bookAmount",
        "label": "账面金额(元)"
      },
      {
        "prop": "alertFlag",
        "label": "预警标识",
        "dict": "mat_alert_flag"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mat_material_status"
      }
    ],
    "filters": [
      {
        "prop": "materialCode",
        "label": "物资编码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "cat1",
        "label": "一级分类",
        "mode": "eq",
        "dict": "mat_cat1",
        "type": "select"
      },
      {
        "prop": "manageGranularity",
        "label": "管理粒度",
        "mode": "eq",
        "dict": "mat_granularity",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mat_material_status",
        "type": "select"
      },
      {
        "prop": "alertFlag",
        "label": "预警标识",
        "mode": "eq",
        "dict": "mat_alert_flag",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": true,
        "type": "input"
      },
      {
        "prop": "specModel",
        "label": "规格型号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "unit",
        "label": "计量单位",
        "required": true,
        "dict": "mat_unit",
        "type": "select"
      },
      {
        "prop": "cat1",
        "label": "一级分类",
        "required": true,
        "dict": "mat_cat1",
        "type": "select"
      },
      {
        "prop": "cat2",
        "label": "二级分类",
        "required": true,
        "type": "input"
      },
      {
        "prop": "manageGranularity",
        "label": "管理粒度",
        "required": true,
        "dict": "mat_granularity",
        "type": "select"
      },
      {
        "prop": "expiryManage",
        "label": "有效期管理",
        "required": true,
        "dict": "mat_yes_no",
        "type": "select"
      },
      {
        "prop": "abcClass",
        "label": "ABC分类",
        "required": false,
        "dict": "mat_abc",
        "type": "select"
      },
      {
        "prop": "safetyStock",
        "label": "安全库存",
        "required": true,
        "type": "number"
      },
      {
        "prop": "refPrice",
        "label": "参考单价(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "warehouse",
        "label": "默认仓库",
        "required": true,
        "type": "input"
      },
      {
        "prop": "location",
        "label": "默认库位",
        "required": true,
        "type": "input"
      },
      {
        "prop": "defaultSupplier",
        "label": "默认供应商",
        "required": false,
        "type": "input"
      },
      {
        "prop": "manufacturer",
        "label": "生产厂家",
        "required": false,
        "type": "input"
      },
      {
        "prop": "qtyOnHand",
        "label": "现存量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "qtyLocked",
        "label": "锁定量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "qtyAvailable",
        "label": "可用量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bookPrice",
        "label": "账面单价(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bookAmount",
        "label": "账面金额(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lastInDate",
        "label": "最近入库日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "lastOutDate",
        "label": "最近领用日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "alertFlag",
        "label": "预警标识",
        "required": false,
        "dict": "mat_alert_flag",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mat_material_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_batch",
    "cn": "物资批次",
    "group": "养护物资管理",
    "api": "mat/batch",
    "columns": [
      {
        "prop": "batchNo",
        "label": "批次码"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "produceDate",
        "label": "生产日期"
      },
      {
        "prop": "expiryDate",
        "label": "有效期至",
        "width": 120
      },
      {
        "prop": "qtyIn",
        "label": "入库数量"
      },
      {
        "prop": "qtyLeft",
        "label": "批次余量"
      },
      {
        "prop": "warehouse",
        "label": "存放仓库"
      },
      {
        "prop": "status",
        "label": "批次状态",
        "dict": "mat_batch_status"
      }
    ],
    "filters": [
      {
        "prop": "batchNo",
        "label": "批次码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "warehouse",
        "label": "存放仓库",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "status",
        "label": "批次状态",
        "mode": "eq",
        "dict": "mat_batch_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "batchNo",
        "label": "批次码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "specModel",
        "label": "规格型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "manufacturer",
        "label": "生产厂家",
        "required": false,
        "type": "input"
      },
      {
        "prop": "produceDate",
        "label": "生产日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "expiryDate",
        "label": "有效期至",
        "required": false,
        "type": "date"
      },
      {
        "prop": "qtyIn",
        "label": "入库数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "qtyLeft",
        "label": "批次余量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "warehouse",
        "label": "存放仓库",
        "required": false,
        "type": "input"
      },
      {
        "prop": "location",
        "label": "库位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "inboundNo",
        "label": "来源入库单",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "批次状态",
        "required": true,
        "dict": "mat_batch_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "mat_instance",
    "cn": "物资实例身份码",
    "group": "养护物资管理",
    "api": "mat/instance",
    "columns": [
      {
        "prop": "instanceCode",
        "label": "身份码"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "specModel",
        "label": "规格型号"
      },
      {
        "prop": "status",
        "label": "实例状态",
        "dict": "mat_instance_status"
      },
      {
        "prop": "holder",
        "label": "当前持有人",
        "width": 120
      },
      {
        "prop": "warehouse",
        "label": "存放仓库"
      },
      {
        "prop": "location",
        "label": "库位"
      },
      {
        "prop": "grantDate",
        "label": "发放日期"
      }
    ],
    "filters": [
      {
        "prop": "instanceCode",
        "label": "身份码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "status",
        "label": "实例状态",
        "mode": "eq",
        "dict": "mat_instance_status",
        "type": "select"
      },
      {
        "prop": "holder",
        "label": "当前持有人",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "instanceCode",
        "label": "身份码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "specModel",
        "label": "规格型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "batchNo",
        "label": "入库批次",
        "required": false,
        "type": "input"
      },
      {
        "prop": "warehouse",
        "label": "存放仓库",
        "required": false,
        "type": "input"
      },
      {
        "prop": "location",
        "label": "库位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "实例状态",
        "required": true,
        "dict": "mat_instance_status",
        "type": "select"
      },
      {
        "prop": "holder",
        "label": "当前持有人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "holderOrg",
        "label": "持有人单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "grantDate",
        "label": "发放日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "returnDate",
        "label": "归还日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "writeoffNo",
        "label": "核销单号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "labelPrinted",
        "label": "标签已打印",
        "required": false,
        "dict": "mat_yes_no",
        "type": "select"
      }
    ]
  },
  {
    "key": "mat_stock",
    "cn": "库存台账",
    "group": "养护物资管理",
    "api": "mat/stock",
    "columns": [
      {
        "prop": "materialCode",
        "label": "物资编码"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "warehouse",
        "label": "仓库"
      },
      {
        "prop": "location",
        "label": "库位"
      },
      {
        "prop": "qtyOnHand",
        "label": "现存量"
      },
      {
        "prop": "qtyAvailable",
        "label": "可用量"
      },
      {
        "prop": "bookAmount",
        "label": "账面金额(元)"
      },
      {
        "prop": "stockAgeDays",
        "label": "库龄(天)"
      }
    ],
    "filters": [
      {
        "prop": "materialCode",
        "label": "物资编码",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "warehouse",
        "label": "仓库",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "batchNo",
        "label": "批次码",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "warehouse",
        "label": "仓库",
        "required": true,
        "type": "input"
      },
      {
        "prop": "location",
        "label": "库位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "batchNo",
        "label": "批次码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "qtyOnHand",
        "label": "现存量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "qtyLocked",
        "label": "锁定量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "qtyAvailable",
        "label": "可用量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bookPrice",
        "label": "账面单价(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bookAmount",
        "label": "账面金额(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "stockAgeDays",
        "label": "库龄(天)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lastInAt",
        "label": "最近入库时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "lastOutAt",
        "label": "最近出库时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "mat_stock_flow",
    "cn": "库存流水",
    "group": "养护物资管理",
    "api": "mat/stock-flow",
    "columns": [
      {
        "prop": "flowNo",
        "label": "流水号"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "changeType",
        "label": "变动类型",
        "dict": "mat_flow_type"
      },
      {
        "prop": "changeQty",
        "label": "变动数量"
      },
      {
        "prop": "qtyAfter",
        "label": "变动后数量"
      },
      {
        "prop": "billNo",
        "label": "关联单据号",
        "width": 140
      },
      {
        "prop": "operator",
        "label": "操作人"
      },
      {
        "prop": "opAt",
        "label": "操作时间",
        "width": 170
      }
    ],
    "filters": [
      {
        "prop": "flowNo",
        "label": "流水号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "changeType",
        "label": "变动类型",
        "mode": "eq",
        "dict": "mat_flow_type",
        "type": "select"
      },
      {
        "prop": "billNo",
        "label": "关联单据号",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "flowNo",
        "label": "流水号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "batchNo",
        "label": "批次码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "instanceCode",
        "label": "身份码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "changeType",
        "label": "变动类型",
        "required": true,
        "dict": "mat_flow_type",
        "type": "select"
      },
      {
        "prop": "changeQty",
        "label": "变动数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "qtyBefore",
        "label": "变动前数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "qtyAfter",
        "label": "变动后数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "billNo",
        "label": "关联单据号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "warehouse",
        "label": "仓库",
        "required": false,
        "type": "input"
      },
      {
        "prop": "operator",
        "label": "操作人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "opAt",
        "label": "操作时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_inbound",
    "cn": "物资入库单",
    "group": "养护物资管理",
    "api": "mat/inbound",
    "columns": [
      {
        "prop": "inboundNo",
        "label": "入库单号"
      },
      {
        "prop": "inboundType",
        "label": "入库类型",
        "dict": "mat_inbound_type"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "qty",
        "label": "入库数量"
      },
      {
        "prop": "unitPrice",
        "label": "入库单价(元)"
      },
      {
        "prop": "amount",
        "label": "入库金额(元)"
      },
      {
        "prop": "inboundAt",
        "label": "入库时间",
        "width": 170
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mat_inbound_status"
      }
    ],
    "filters": [
      {
        "prop": "inboundNo",
        "label": "入库单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "warehouse",
        "label": "仓库",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "inboundType",
        "label": "入库类型",
        "mode": "eq",
        "dict": "mat_inbound_type",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mat_inbound_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "inboundNo",
        "label": "入库单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "inboundType",
        "label": "入库类型",
        "required": true,
        "dict": "mat_inbound_type",
        "type": "select"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "specModel",
        "label": "规格型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "batchNo",
        "label": "批次码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "qty",
        "label": "入库数量",
        "required": true,
        "type": "number"
      },
      {
        "prop": "unit",
        "label": "计量单位",
        "required": false,
        "dict": "mat_unit",
        "type": "select"
      },
      {
        "prop": "unitPrice",
        "label": "入库单价(元)",
        "required": true,
        "type": "number"
      },
      {
        "prop": "amount",
        "label": "入库金额(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "manufacturer",
        "label": "生产厂家",
        "required": false,
        "type": "input"
      },
      {
        "prop": "produceDate",
        "label": "生产日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "expiryDate",
        "label": "有效期至",
        "required": false,
        "type": "date"
      },
      {
        "prop": "warehouse",
        "label": "仓库",
        "required": true,
        "type": "input"
      },
      {
        "prop": "location",
        "label": "库位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "purchaseNo",
        "label": "采购单号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "supplier",
        "label": "供应商",
        "required": false,
        "type": "input"
      },
      {
        "prop": "inboundAt",
        "label": "入库时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "operator",
        "label": "经办人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mat_inbound_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_purchase_apply",
    "cn": "采购申请单",
    "group": "养护物资管理",
    "api": "mat/purchase-apply",
    "columns": [
      {
        "prop": "applyNo",
        "label": "申请单号"
      },
      {
        "prop": "applyOrg",
        "label": "申请单位"
      },
      {
        "prop": "reasonType",
        "label": "事由类型",
        "dict": "mat_reason_type"
      },
      {
        "prop": "expectDate",
        "label": "需求到货日期",
        "width": 130
      },
      {
        "prop": "totalAmount",
        "label": "预计金额(元)"
      },
      {
        "prop": "arriveRate",
        "label": "到货率(%)"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mat_purchase_status"
      },
      {
        "prop": "applyDate",
        "label": "申请日期"
      }
    ],
    "filters": [
      {
        "prop": "applyNo",
        "label": "申请单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "applyOrg",
        "label": "申请单位",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "reasonType",
        "label": "事由类型",
        "mode": "eq",
        "dict": "mat_reason_type",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mat_purchase_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "applyNo",
        "label": "申请单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "applyOrg",
        "label": "申请单位",
        "required": true,
        "type": "input"
      },
      {
        "prop": "applicant",
        "label": "申请人",
        "required": true,
        "type": "input"
      },
      {
        "prop": "reasonType",
        "label": "事由类型",
        "required": true,
        "dict": "mat_reason_type",
        "type": "select"
      },
      {
        "prop": "reason",
        "label": "申请事由",
        "required": true,
        "type": "textarea"
      },
      {
        "prop": "planTaskNo",
        "label": "关联养护计划/工单",
        "required": false,
        "type": "input"
      },
      {
        "prop": "expectDate",
        "label": "需求到货日期",
        "required": true,
        "type": "date"
      },
      {
        "prop": "itemCount",
        "label": "明细行数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "totalAmount",
        "label": "预计金额(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "approvedAmount",
        "label": "批准金额(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "supplierSuggest",
        "label": "建议供应商",
        "required": false,
        "type": "input"
      },
      {
        "prop": "arriveRate",
        "label": "到货率(%)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mat_purchase_status",
        "type": "select"
      },
      {
        "prop": "applyDate",
        "label": "申请日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "finishDate",
        "label": "完成日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_purchase_apply_item",
    "cn": "采购申请明细",
    "group": "养护物资管理",
    "api": "mat/purchase-apply-item",
    "columns": [
      {
        "prop": "applyNo",
        "label": "申请单号"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "specModel",
        "label": "规格型号"
      },
      {
        "prop": "applyQty",
        "label": "申请数量"
      },
      {
        "prop": "refPrice",
        "label": "参考单价(元)"
      },
      {
        "prop": "amount",
        "label": "预计金额(元)"
      },
      {
        "prop": "arriveQty",
        "label": "累计到货数量"
      }
    ],
    "filters": [
      {
        "prop": "applyNo",
        "label": "申请单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "applyNo",
        "label": "申请单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "specModel",
        "label": "规格型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unit",
        "label": "计量单位",
        "required": false,
        "dict": "mat_unit",
        "type": "select"
      },
      {
        "prop": "applyQty",
        "label": "申请数量",
        "required": true,
        "type": "number"
      },
      {
        "prop": "refPrice",
        "label": "参考单价(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "amount",
        "label": "预计金额(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "arriveQty",
        "label": "累计到货数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "purpose",
        "label": "用途说明",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_requisition",
    "cn": "领用申请单",
    "group": "养护物资管理",
    "api": "mat/requisition",
    "columns": [
      {
        "prop": "reqNo",
        "label": "领用单号"
      },
      {
        "prop": "reqOrg",
        "label": "领用单位"
      },
      {
        "prop": "requisitioner",
        "label": "领用人"
      },
      {
        "prop": "useType",
        "label": "用途类型",
        "dict": "mat_use_type"
      },
      {
        "prop": "itemCount",
        "label": "明细行数"
      },
      {
        "prop": "totalQty",
        "label": "申请总量"
      },
      {
        "prop": "issuedQty",
        "label": "已出库量"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mat_req_status"
      },
      {
        "prop": "applyDate",
        "label": "申请日期"
      }
    ],
    "filters": [
      {
        "prop": "reqNo",
        "label": "领用单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "reqOrg",
        "label": "领用单位",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "requisitioner",
        "label": "领用人",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "useType",
        "label": "用途类型",
        "mode": "eq",
        "dict": "mat_use_type",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mat_req_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "reqNo",
        "label": "领用单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "reqOrg",
        "label": "领用单位",
        "required": true,
        "type": "input"
      },
      {
        "prop": "requisitioner",
        "label": "领用人",
        "required": true,
        "type": "input"
      },
      {
        "prop": "realUser",
        "label": "实际使用人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "useType",
        "label": "用途类型",
        "required": true,
        "dict": "mat_use_type",
        "type": "select"
      },
      {
        "prop": "useDesc",
        "label": "用途说明",
        "required": true,
        "type": "textarea"
      },
      {
        "prop": "planTaskNo",
        "label": "关联养护任务/工单",
        "required": false,
        "type": "input"
      },
      {
        "prop": "itemCount",
        "label": "明细行数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "totalQty",
        "label": "申请总量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "approvedQty",
        "label": "批准总量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "issuedQty",
        "label": "已出库量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "expectDate",
        "label": "期望领用日期",
        "required": true,
        "type": "date"
      },
      {
        "prop": "emergencyFlag",
        "label": "应急领用",
        "required": false,
        "dict": "mat_yes_no",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mat_req_status",
        "type": "select"
      },
      {
        "prop": "applyDate",
        "label": "申请日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "finishDate",
        "label": "完成日期",
        "required": false,
        "type": "date"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_requisition_item",
    "cn": "领用申请明细",
    "group": "养护物资管理",
    "api": "mat/requisition-item",
    "columns": [
      {
        "prop": "reqNo",
        "label": "领用单号"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "specModel",
        "label": "规格型号"
      },
      {
        "prop": "applyQty",
        "label": "申请数量"
      },
      {
        "prop": "approvedQty",
        "label": "核准数量"
      },
      {
        "prop": "issuedQty",
        "label": "实发数量"
      }
    ],
    "filters": [
      {
        "prop": "reqNo",
        "label": "领用单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      }
    ],
    "form": [
      {
        "prop": "reqNo",
        "label": "领用单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "specModel",
        "label": "规格型号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "unit",
        "label": "计量单位",
        "required": false,
        "dict": "mat_unit",
        "type": "select"
      },
      {
        "prop": "applyQty",
        "label": "申请数量",
        "required": true,
        "type": "number"
      },
      {
        "prop": "approvedQty",
        "label": "核准数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "issuedQty",
        "label": "实发数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "useLocation",
        "label": "使用位置",
        "required": false,
        "type": "input"
      },
      {
        "prop": "expectUseDate",
        "label": "预计使用时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "mat_requisition_audit",
    "cn": "领用审核留痕",
    "group": "养护物资管理",
    "api": "mat/requisition-audit",
    "columns": [
      {
        "prop": "reqNo",
        "label": "领用单号"
      },
      {
        "prop": "nodeName",
        "label": "审批节点",
        "dict": "mat_audit_node"
      },
      {
        "prop": "auditor",
        "label": "操作人"
      },
      {
        "prop": "postName",
        "label": "岗位"
      },
      {
        "prop": "auditResult",
        "label": "审核结果",
        "dict": "mat_audit_result"
      },
      {
        "prop": "beforeQty",
        "label": "修改前数量"
      },
      {
        "prop": "afterQty",
        "label": "修改后数量"
      },
      {
        "prop": "costHours",
        "label": "节点耗时(h)"
      },
      {
        "prop": "auditAt",
        "label": "操作时间",
        "width": 170
      }
    ],
    "filters": [
      {
        "prop": "reqNo",
        "label": "领用单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "nodeName",
        "label": "审批节点",
        "mode": "eq",
        "dict": "mat_audit_node",
        "type": "select"
      },
      {
        "prop": "auditResult",
        "label": "审核结果",
        "mode": "eq",
        "dict": "mat_audit_result",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "reqNo",
        "label": "领用单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "nodeName",
        "label": "审批节点",
        "required": true,
        "dict": "mat_audit_node",
        "type": "select"
      },
      {
        "prop": "auditor",
        "label": "操作人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "postName",
        "label": "岗位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "auditResult",
        "label": "审核结果",
        "required": false,
        "dict": "mat_audit_result",
        "type": "select"
      },
      {
        "prop": "auditOpinion",
        "label": "审核意见",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "beforeQty",
        "label": "修改前数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "afterQty",
        "label": "修改后数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "costHours",
        "label": "节点耗时(h)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "auditAt",
        "label": "操作时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "mat_outbound",
    "cn": "物资出库单",
    "group": "养护物资管理",
    "api": "mat/outbound",
    "columns": [
      {
        "prop": "outboundNo",
        "label": "出库单号"
      },
      {
        "prop": "reqNo",
        "label": "关联领用单",
        "width": 140
      },
      {
        "prop": "outboundType",
        "label": "出库类型",
        "dict": "mat_outbound_type"
      },
      {
        "prop": "warehouse",
        "label": "出库仓库"
      },
      {
        "prop": "requisitioner",
        "label": "领用人"
      },
      {
        "prop": "totalQty",
        "label": "出库总量"
      },
      {
        "prop": "totalAmount",
        "label": "出库金额(元)"
      },
      {
        "prop": "issuedAt",
        "label": "出库时间",
        "width": 170
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mat_outbound_status"
      }
    ],
    "filters": [
      {
        "prop": "outboundNo",
        "label": "出库单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "reqNo",
        "label": "关联领用单",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "warehouse",
        "label": "出库仓库",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mat_outbound_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "outboundNo",
        "label": "出库单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "reqNo",
        "label": "关联领用单",
        "required": false,
        "type": "input"
      },
      {
        "prop": "outboundType",
        "label": "出库类型",
        "required": true,
        "dict": "mat_outbound_type",
        "type": "select"
      },
      {
        "prop": "warehouse",
        "label": "出库仓库",
        "required": true,
        "type": "input"
      },
      {
        "prop": "requisitioner",
        "label": "领用人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reqOrg",
        "label": "领用单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "itemCount",
        "label": "明细行数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "totalQty",
        "label": "出库总量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "totalAmount",
        "label": "出库金额(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "emergencyFlag",
        "label": "应急标记",
        "required": false,
        "dict": "mat_yes_no",
        "type": "select"
      },
      {
        "prop": "signStatus",
        "label": "签收状态",
        "required": false,
        "dict": "mat_sign_status",
        "type": "select"
      },
      {
        "prop": "signer",
        "label": "签收人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "signAt",
        "label": "签收时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "issuedAt",
        "label": "出库时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "operator",
        "label": "出库人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mat_outbound_status",
        "type": "select"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_consume_writeoff",
    "cn": "消耗核销单",
    "group": "养护物资管理",
    "api": "mat/consume-writeoff",
    "columns": [
      {
        "prop": "writeoffNo",
        "label": "核销单号"
      },
      {
        "prop": "writeoffType",
        "label": "核销类型",
        "dict": "mat_writeoff_type"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "qty",
        "label": "核销数量"
      },
      {
        "prop": "amount",
        "label": "核销金额(元)"
      },
      {
        "prop": "confirmBy",
        "label": "确认人"
      },
      {
        "prop": "confirmAt",
        "label": "确认时间",
        "width": 170
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mat_writeoff_status"
      }
    ],
    "filters": [
      {
        "prop": "writeoffNo",
        "label": "核销单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "writeoffType",
        "label": "核销类型",
        "mode": "eq",
        "dict": "mat_writeoff_type",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mat_writeoff_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "writeoffNo",
        "label": "核销单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "writeoffType",
        "label": "核销类型",
        "required": true,
        "dict": "mat_writeoff_type",
        "type": "select"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "batchNo",
        "label": "批次码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "instanceCode",
        "label": "身份码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "qty",
        "label": "核销数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "amount",
        "label": "核销金额(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "reason",
        "label": "核销原因",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "evidence",
        "label": "证据材料",
        "required": false,
        "type": "input"
      },
      {
        "prop": "reqNo",
        "label": "关联领用单",
        "required": false,
        "type": "input"
      },
      {
        "prop": "outboundNo",
        "label": "关联出库单",
        "required": false,
        "type": "input"
      },
      {
        "prop": "applyBy",
        "label": "提交人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "auditBy",
        "label": "审核人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "confirmBy",
        "label": "确认人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "confirmAt",
        "label": "确认时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "redFlag",
        "label": "是否红冲",
        "required": false,
        "dict": "mat_yes_no",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mat_writeoff_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "mat_inventory_check",
    "cn": "库存盘点单",
    "group": "养护物资管理",
    "api": "mat/inventory-check",
    "columns": [
      {
        "prop": "checkNo",
        "label": "盘点单号"
      },
      {
        "prop": "warehouse",
        "label": "盘点仓库"
      },
      {
        "prop": "checkDate",
        "label": "盘点日期"
      },
      {
        "prop": "checkType",
        "label": "盘点类型",
        "dict": "mat_check_type"
      },
      {
        "prop": "itemCount",
        "label": "品规数"
      },
      {
        "prop": "diffTotal",
        "label": "差异总数量"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mat_check_status"
      },
      {
        "prop": "confirmAt",
        "label": "确认时间",
        "width": 170
      }
    ],
    "filters": [
      {
        "prop": "checkNo",
        "label": "盘点单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "warehouse",
        "label": "盘点仓库",
        "mode": "eq",
        "type": "input"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mat_check_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "checkNo",
        "label": "盘点单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "warehouse",
        "label": "盘点仓库",
        "required": true,
        "type": "input"
      },
      {
        "prop": "checkDate",
        "label": "盘点日期",
        "required": true,
        "type": "date"
      },
      {
        "prop": "checkType",
        "label": "盘点类型",
        "required": false,
        "dict": "mat_check_type",
        "type": "select"
      },
      {
        "prop": "checker",
        "label": "盘点人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "itemCount",
        "label": "品规数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "bookTotal",
        "label": "账面总数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "actualTotal",
        "label": "实盘总数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "diffTotal",
        "label": "差异总数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mat_check_status",
        "type": "select"
      },
      {
        "prop": "confirmAt",
        "label": "确认时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "remark",
        "label": "备注",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_inventory_check_item",
    "cn": "盘点明细",
    "group": "养护物资管理",
    "api": "mat/inventory-check-item",
    "columns": [
      {
        "prop": "checkNo",
        "label": "盘点单号"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "batchNo",
        "label": "批次码"
      },
      {
        "prop": "bookQty",
        "label": "账面数量"
      },
      {
        "prop": "actualQty",
        "label": "实盘数量"
      },
      {
        "prop": "diffQty",
        "label": "差异数量"
      },
      {
        "prop": "diffType",
        "label": "差异原因",
        "dict": "mat_diff_type"
      }
    ],
    "filters": [
      {
        "prop": "checkNo",
        "label": "盘点单号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "diffType",
        "label": "差异原因",
        "mode": "eq",
        "dict": "mat_diff_type",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "checkNo",
        "label": "盘点单号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "batchNo",
        "label": "批次码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "bookQty",
        "label": "账面数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "actualQty",
        "label": "实盘数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "diffQty",
        "label": "差异数量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "diffType",
        "label": "差异原因",
        "required": false,
        "dict": "mat_diff_type",
        "type": "select"
      },
      {
        "prop": "diffReason",
        "label": "差异说明",
        "required": false,
        "type": "input"
      }
    ]
  },
  {
    "key": "mat_demand_forecast",
    "cn": "物资需求预测",
    "group": "养护物资管理",
    "api": "mat/demand-forecast",
    "columns": [
      {
        "prop": "forecastNo",
        "label": "预测编号"
      },
      {
        "prop": "forecastPeriod",
        "label": "预测周期",
        "dict": "mat_forecast_period"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "historyAvg",
        "label": "历史月均消耗"
      },
      {
        "prop": "forecastQty",
        "label": "预测需求量"
      },
      {
        "prop": "suggestQty",
        "label": "建议采购量"
      },
      {
        "prop": "manualQty",
        "label": "人工调整值"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mat_forecast_status"
      }
    ],
    "filters": [
      {
        "prop": "forecastNo",
        "label": "预测编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "forecastPeriod",
        "label": "预测周期",
        "mode": "eq",
        "dict": "mat_forecast_period",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mat_forecast_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "forecastNo",
        "label": "预测编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "forecastPeriod",
        "label": "预测周期",
        "required": true,
        "dict": "mat_forecast_period",
        "type": "select"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "cat1",
        "label": "一级分类",
        "required": false,
        "dict": "mat_cat1",
        "type": "select"
      },
      {
        "prop": "historyAvg",
        "label": "历史月均消耗",
        "required": false,
        "type": "number"
      },
      {
        "prop": "seasonFactor",
        "label": "季节因子",
        "required": false,
        "type": "number"
      },
      {
        "prop": "planQty",
        "label": "计划驱动量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "forecastQty",
        "label": "预测需求量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lowerQty",
        "label": "预测下限",
        "required": false,
        "type": "number"
      },
      {
        "prop": "upperQty",
        "label": "预测上限",
        "required": false,
        "type": "number"
      },
      {
        "prop": "safetyStock",
        "label": "安全库存",
        "required": false,
        "type": "number"
      },
      {
        "prop": "availableQty",
        "label": "可用量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "onwayQty",
        "label": "在途采购量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "suggestQty",
        "label": "建议采购量",
        "required": false,
        "type": "number"
      },
      {
        "prop": "manualQty",
        "label": "人工调整值",
        "required": false,
        "type": "number"
      },
      {
        "prop": "adjustReason",
        "label": "调整原因",
        "required": false,
        "type": "input"
      },
      {
        "prop": "modelVersion",
        "label": "模型版本",
        "required": false,
        "type": "input"
      },
      {
        "prop": "dataStatus",
        "label": "数据完备性",
        "required": false,
        "dict": "mat_data_status",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mat_forecast_status",
        "type": "select"
      },
      {
        "prop": "generatedAt",
        "label": "生成时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "mat_abnormal_usage",
    "cn": "异常领用线索",
    "group": "养护物资管理",
    "api": "mat/abnormal-usage",
    "columns": [
      {
        "prop": "clueNo",
        "label": "线索编号"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "userName",
        "label": "涉及人员",
        "width": 120
      },
      {
        "prop": "ruleType",
        "label": "触发规则",
        "dict": "mat_rule_type"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "dict": "mat_risk_level"
      },
      {
        "prop": "deviation",
        "label": "偏离倍数"
      },
      {
        "prop": "status",
        "label": "线索状态",
        "dict": "mat_clue_status"
      },
      {
        "prop": "identifyAt",
        "label": "识别时间",
        "width": 170
      }
    ],
    "filters": [
      {
        "prop": "clueNo",
        "label": "线索编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "userName",
        "label": "涉及人员",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "ruleType",
        "label": "触发规则",
        "mode": "eq",
        "dict": "mat_rule_type",
        "type": "select"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "mode": "eq",
        "dict": "mat_risk_level",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "线索状态",
        "mode": "eq",
        "dict": "mat_clue_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "clueNo",
        "label": "线索编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "reqNo",
        "label": "领用单号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "outboundNo",
        "label": "出库单号",
        "required": false,
        "type": "input"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "userName",
        "label": "涉及人员",
        "required": false,
        "type": "input"
      },
      {
        "prop": "orgName",
        "label": "所属单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "ruleType",
        "label": "触发规则",
        "required": true,
        "dict": "mat_rule_type",
        "type": "select"
      },
      {
        "prop": "riskLevel",
        "label": "风险等级",
        "required": false,
        "dict": "mat_risk_level",
        "type": "select"
      },
      {
        "prop": "baseValue",
        "label": "基准值",
        "required": false,
        "type": "number"
      },
      {
        "prop": "actualValue",
        "label": "实际值",
        "required": false,
        "type": "number"
      },
      {
        "prop": "deviation",
        "label": "偏离倍数",
        "required": false,
        "type": "number"
      },
      {
        "prop": "evidence",
        "label": "证据快照",
        "required": false,
        "type": "textarea"
      },
      {
        "prop": "status",
        "label": "线索状态",
        "required": true,
        "dict": "mat_clue_status",
        "type": "select"
      },
      {
        "prop": "identifyAt",
        "label": "识别时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "handler",
        "label": "核实人",
        "required": false,
        "type": "input"
      },
      {
        "prop": "verifyResult",
        "label": "核实结论",
        "required": false,
        "dict": "mat_verify_result",
        "type": "select"
      },
      {
        "prop": "handleWay",
        "label": "处置方式",
        "required": false,
        "dict": "mat_handle_way",
        "type": "select"
      },
      {
        "prop": "handleResult",
        "label": "处置结果",
        "required": false,
        "type": "input"
      },
      {
        "prop": "closeAt",
        "label": "关闭时间",
        "required": false,
        "type": "date"
      }
    ]
  },
  {
    "key": "mat_cost_stat",
    "cn": "物资成本统计",
    "group": "养护物资管理",
    "api": "mat/cost-stat",
    "columns": [
      {
        "prop": "period",
        "label": "统计周期"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "purchaseCost",
        "label": "采购成本(元)"
      },
      {
        "prop": "consumeCost",
        "label": "消耗成本(元)"
      },
      {
        "prop": "holdingCost",
        "label": "库存持有成本(元)"
      },
      {
        "prop": "scrapCost",
        "label": "废弃成本(元)"
      },
      {
        "prop": "lifeCycleCost",
        "label": "全生命周期成本(元)"
      },
      {
        "prop": "status",
        "label": "状态",
        "dict": "mat_cost_status"
      }
    ],
    "filters": [
      {
        "prop": "period",
        "label": "统计周期",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "cat1",
        "label": "一级分类",
        "mode": "eq",
        "dict": "mat_cat1",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "状态",
        "mode": "eq",
        "dict": "mat_cost_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "period",
        "label": "统计周期",
        "required": true,
        "type": "input"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "cat1",
        "label": "一级分类",
        "required": false,
        "dict": "mat_cat1",
        "type": "select"
      },
      {
        "prop": "orgName",
        "label": "领用单位",
        "required": false,
        "type": "input"
      },
      {
        "prop": "purchaseCost",
        "label": "采购成本(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "consumeCost",
        "label": "消耗成本(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "holdingCost",
        "label": "库存持有成本(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "scrapCost",
        "label": "废弃成本(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "lifeCycleCost",
        "label": "全生命周期成本(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "unitUseCost",
        "label": "单位使用成本(元)",
        "required": false,
        "type": "number"
      },
      {
        "prop": "snapshotAt",
        "label": "快照时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "status",
        "label": "状态",
        "required": true,
        "dict": "mat_cost_status",
        "type": "select"
      }
    ]
  },
  {
    "key": "mat_alert",
    "cn": "库存预警记录",
    "group": "养护物资管理",
    "api": "mat/alert",
    "columns": [
      {
        "prop": "alertNo",
        "label": "预警编号"
      },
      {
        "prop": "alertType",
        "label": "预警类型",
        "dict": "mat_alert_type"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "width": 150
      },
      {
        "prop": "warehouse",
        "label": "仓库"
      },
      {
        "prop": "level",
        "label": "预警级别",
        "dict": "mat_alert_level"
      },
      {
        "prop": "content",
        "label": "预警内容"
      },
      {
        "prop": "status",
        "label": "处理状态",
        "dict": "mat_alert_status"
      },
      {
        "prop": "firedAt",
        "label": "触发时间",
        "width": 170
      }
    ],
    "filters": [
      {
        "prop": "alertNo",
        "label": "预警编号",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "mode": "like",
        "type": "input"
      },
      {
        "prop": "alertType",
        "label": "预警类型",
        "mode": "eq",
        "dict": "mat_alert_type",
        "type": "select"
      },
      {
        "prop": "status",
        "label": "处理状态",
        "mode": "eq",
        "dict": "mat_alert_status",
        "type": "select"
      }
    ],
    "form": [
      {
        "prop": "alertNo",
        "label": "预警编号",
        "required": true,
        "type": "input"
      },
      {
        "prop": "alertType",
        "label": "预警类型",
        "required": true,
        "dict": "mat_alert_type",
        "type": "select"
      },
      {
        "prop": "materialCode",
        "label": "物资编码",
        "required": false,
        "type": "input"
      },
      {
        "prop": "materialName",
        "label": "物资名称",
        "required": false,
        "type": "input"
      },
      {
        "prop": "warehouse",
        "label": "仓库",
        "required": false,
        "type": "input"
      },
      {
        "prop": "level",
        "label": "预警级别",
        "required": false,
        "dict": "mat_alert_level",
        "type": "select"
      },
      {
        "prop": "content",
        "label": "预警内容",
        "required": false,
        "type": "input"
      },
      {
        "prop": "targetRole",
        "label": "接收角色",
        "required": false,
        "type": "input"
      },
      {
        "prop": "status",
        "label": "处理状态",
        "required": true,
        "dict": "mat_alert_status",
        "type": "select"
      },
      {
        "prop": "firedAt",
        "label": "触发时间",
        "required": false,
        "type": "date"
      },
      {
        "prop": "handledAt",
        "label": "处理时间",
        "required": false,
        "type": "date"
      }
    ]
  }
]

export const dicts = {
  "sys_status": [
    [
      "0",
      "正常"
    ],
    [
      "1",
      "停用"
    ]
  ],
  "common_status": [
    [
      "0",
      "正常"
    ],
    [
      "1",
      "停用"
    ]
  ],
  "project_status": [
    [
      "1",
      "未开工"
    ],
    [
      "2",
      "实施中"
    ],
    [
      "3",
      "已完工"
    ],
    [
      "4",
      "已验收"
    ]
  ],
  "yes_no": [
    [
      "Y",
      "是"
    ],
    [
      "N",
      "否"
    ]
  ],
  "channel_type": [
    [
      "干线航道",
      "干线航道"
    ],
    [
      "支线航道",
      "支线航道"
    ],
    [
      "专用航道",
      "专用航道"
    ]
  ],
  "channel_level": [
    [
      "I级",
      "I级"
    ],
    [
      "II级",
      "II级"
    ],
    [
      "III级",
      "III级"
    ],
    [
      "IV级",
      "IV级"
    ],
    [
      "V级",
      "V级"
    ],
    [
      "等外级",
      "等外级"
    ]
  ],
  "bank_side": [
    [
      "左岸",
      "左岸"
    ],
    [
      "右岸",
      "右岸"
    ],
    [
      "其他",
      "其他"
    ]
  ],
  "beacon_category": [
    [
      "视觉航标",
      "视觉航标"
    ],
    [
      "音响航标",
      "音响航标"
    ],
    [
      "无线电航标",
      "无线电航标"
    ]
  ],
  "beacon_type": [
    [
      "侧面标",
      "侧面标"
    ],
    [
      "方位标",
      "方位标"
    ],
    [
      "危险标",
      "危险标"
    ],
    [
      "安全水域标",
      "安全水域标"
    ],
    [
      "专用标",
      "专用标"
    ],
    [
      "桥涵标",
      "桥涵标"
    ],
    [
      "信号标",
      "信号标"
    ]
  ],
  "signal_type": [
    [
      "通行信号标",
      "通行信号标"
    ],
    [
      "鸣笛标",
      "鸣笛标"
    ],
    [
      "界限标",
      "界限标"
    ],
    [
      "水深信号标",
      "水深信号标"
    ],
    [
      "横流标",
      "横流标"
    ]
  ],
  "beacon_status": [
    [
      "0",
      "正常"
    ],
    [
      "1",
      "失常"
    ],
    [
      "2",
      "维护中"
    ],
    [
      "3",
      "已撤除"
    ]
  ],
  "beacon_class": [
    [
      "航行标志",
      "航行标志"
    ],
    [
      "信号标志",
      "信号标志"
    ],
    [
      "警示标志",
      "警示标志"
    ],
    [
      "专用标志",
      "专用标志"
    ],
    [
      "虚拟航标",
      "虚拟航标"
    ]
  ],
  "beacon_ownership": [
    [
      "自管",
      "自管"
    ],
    [
      "委托管理",
      "委托管理"
    ],
    [
      "属地管理",
      "属地管理"
    ]
  ],
  "beacon_structure": [
    [
      "柱形灯桩",
      "柱形灯桩"
    ],
    [
      "框架式灯桩",
      "框架式灯桩"
    ],
    [
      "浮标",
      "浮标"
    ],
    [
      "灯塔",
      "灯塔"
    ],
    [
      "灯船",
      "灯船"
    ]
  ],
  "light_quality": [
    [
      "莫尔斯光",
      "莫尔斯光"
    ],
    [
      "单闪光",
      "单闪光"
    ],
    [
      "定光",
      "定光"
    ],
    [
      "互闪光",
      "互闪光"
    ],
    [
      "明暗光",
      "明暗光"
    ]
  ],
  "vessel_type": [
    [
      "港航管理船",
      "港航管理船"
    ],
    [
      "工作保障艇",
      "工作保障艇"
    ],
    [
      "航标管理船",
      "航标管理船"
    ],
    [
      "船闸管理船",
      "船闸管理船"
    ],
    [
      "航道维护船",
      "航道维护船"
    ],
    [
      "疏浚船",
      "疏浚船"
    ],
    [
      "测量船",
      "测量船"
    ],
    [
      "应急抢险船",
      "应急抢险船"
    ],
    [
      "打捞船",
      "打捞船"
    ],
    [
      "趸船",
      "趸船"
    ],
    [
      "工程船",
      "工程船"
    ]
  ],
  "vessel_work_status": [
    [
      "在航作业",
      "在航作业"
    ],
    [
      "停泊待命",
      "停泊待命"
    ],
    [
      "维修保养",
      "维修保养"
    ],
    [
      "停航封存",
      "停航封存"
    ]
  ],
  "vessel_area": [
    [
      "琼州海峡",
      "琼州海峡"
    ],
    [
      "海口湾",
      "海口湾"
    ],
    [
      "洋浦港区",
      "洋浦港区"
    ],
    [
      "八所港区",
      "八所港区"
    ],
    [
      "三亚湾",
      "三亚湾"
    ],
    [
      "环岛沿海",
      "环岛沿海"
    ],
    [
      "内河航道",
      "内河航道"
    ]
  ],
  "vessel_cycle": [
    [
      "月度",
      "月度"
    ],
    [
      "季度",
      "季度"
    ],
    [
      "半年",
      "半年"
    ],
    [
      "年度",
      "年度"
    ]
  ],
  "vessel_energy": [
    [
      "一级",
      "一级"
    ],
    [
      "二级",
      "二级"
    ],
    [
      "三级",
      "三级"
    ]
  ],
  "vessel_cert_status": [
    [
      "有效",
      "有效"
    ],
    [
      "即将到期",
      "即将到期"
    ],
    [
      "已过期",
      "已过期"
    ]
  ],
  "ship_nav_status": [
    [
      "sailing",
      "航行中"
    ],
    [
      "working",
      "作业中"
    ],
    [
      "anchor",
      "锚泊"
    ],
    [
      "standby",
      "待命"
    ],
    [
      "offline",
      "离线"
    ]
  ],
  "pos_source": [
    [
      "AIS",
      "AIS"
    ],
    [
      "北斗",
      "北斗"
    ],
    [
      "定位终端",
      "定位终端"
    ],
    [
      "多模",
      "多模"
    ]
  ],
  "pos_terminal_type": [
    [
      "AIS终端",
      "AIS终端"
    ],
    [
      "北斗终端",
      "北斗终端"
    ],
    [
      "4G定位终端",
      "4G定位终端"
    ],
    [
      "多模终端",
      "多模终端"
    ]
  ],
  "pos_comm_mode": [
    [
      "4G",
      "4G"
    ],
    [
      "北斗短报文",
      "北斗短报文"
    ],
    [
      "卫星",
      "卫星"
    ],
    [
      "4G+北斗",
      "4G+北斗"
    ]
  ],
  "pos_run_status": [
    [
      "在线",
      "在线"
    ],
    [
      "离线",
      "离线"
    ],
    [
      "故障",
      "故障"
    ],
    [
      "停用",
      "停用"
    ]
  ],
  "fence_type": [
    [
      "custom",
      "自定义电子围栏"
    ],
    [
      "forbidden",
      "作业禁区"
    ],
    [
      "safety",
      "安全作业区"
    ]
  ],
  "fence_shape": [
    [
      "polygon",
      "多边形区域"
    ],
    [
      "route",
      "航线走廊"
    ]
  ],
  "fence_rule": [
    [
      "intrude",
      "禁止进入"
    ],
    [
      "keepin",
      "保持在区内"
    ]
  ],
  "fence_status": [
    [
      "enabled",
      "启用"
    ],
    [
      "disabled",
      "停用"
    ]
  ],
  "alarm_level": [
    [
      "normal",
      "一般"
    ],
    [
      "warn",
      "较重"
    ],
    [
      "serious",
      "严重"
    ]
  ],
  "alarm_type": [
    [
      "intrude",
      "非法进入"
    ],
    [
      "breach",
      "越界驶出"
    ],
    [
      "deviate",
      "偏离航线"
    ]
  ],
  "alarm_handle_status": [
    [
      "pending",
      "未处置"
    ],
    [
      "handled",
      "已处置"
    ],
    [
      "ignored",
      "已忽略"
    ]
  ],
  "anchorage_type": [
    [
      "小型船系泊区",
      "小型船系泊区"
    ],
    [
      "小型船锚地",
      "小型船锚地"
    ],
    [
      "无限制的锚地",
      "无限制的锚地"
    ],
    [
      "待闸锚地",
      "待闸锚地"
    ],
    [
      "避风锚地",
      "避风锚地"
    ],
    [
      "危险品锚地",
      "危险品锚地"
    ]
  ],
  "regulation_type": [
    [
      "护岸",
      "护岸"
    ],
    [
      "丁坝",
      "丁坝"
    ],
    [
      "顺坝",
      "顺坝"
    ],
    [
      "锁坝",
      "锁坝"
    ],
    [
      "护滩",
      "护滩"
    ]
  ],
  "service_area_type": [
    [
      "水供给站",
      "水供给站"
    ],
    [
      "电",
      "电"
    ],
    [
      "其他",
      "其他"
    ],
    [
      "水供给站,电",
      "水供给站,电"
    ],
    [
      "电,其他",
      "电,其他"
    ]
  ],
  "lock_type": [
    [
      "单线船闸",
      "单线船闸"
    ],
    [
      "双线船闸",
      "双线船闸"
    ],
    [
      "三线船闸",
      "三线船闸"
    ]
  ],
  "terminal_status": [
    [
      "0",
      "在线"
    ],
    [
      "1",
      "离线"
    ],
    [
      "2",
      "未绑定"
    ]
  ],
  "handle_status": [
    [
      "0",
      "待处理"
    ],
    [
      "1",
      "处理中"
    ],
    [
      "2",
      "已处理"
    ]
  ],
  "work_order_category": [
    [
      "航标失常",
      "航标失常"
    ],
    [
      "终端故障",
      "终端故障"
    ],
    [
      "移位报警",
      "移位报警"
    ],
    [
      "电压告警",
      "电压告警"
    ]
  ],
  "work_order_status": [
    [
      "0",
      "待派发"
    ],
    [
      "1",
      "处理中"
    ],
    [
      "2",
      "已完成"
    ],
    [
      "3",
      "已关闭"
    ]
  ],
  "lib_status": [
    [
      "已上报",
      "已上报"
    ],
    [
      "未上报",
      "未上报"
    ]
  ],
  "maintain_type": [
    [
      "航道专项养护",
      "航道专项养护"
    ],
    [
      "船闸专项养护",
      "船闸专项养护"
    ],
    [
      "船闸大修改造",
      "船闸大修改造"
    ],
    [
      "养护装备更新改造",
      "养护装备更新改造"
    ],
    [
      "应急抢通",
      "应急抢通"
    ]
  ],
  "lib_category": [
    [
      "护岸新建改建",
      "护岸新建改建"
    ],
    [
      "航道疏浚",
      "航道疏浚"
    ],
    [
      "航标新建改建",
      "航标新建改建"
    ],
    [
      "船闸大修改造",
      "船闸大修改造"
    ],
    [
      "装备购置",
      "装备购置"
    ],
    [
      "应急抢通",
      "应急抢通"
    ]
  ],
  "summary_status": [
    [
      "0",
      "未汇总"
    ],
    [
      "1",
      "已汇总"
    ]
  ],
  "plan_status": [
    [
      "0",
      "草稿"
    ],
    [
      "1",
      "已下达"
    ],
    [
      "2",
      "执行中"
    ],
    [
      "3",
      "已完成"
    ]
  ],
  "issue_status": [
    [
      "0",
      "未下发"
    ],
    [
      "1",
      "已下发"
    ]
  ],
  "project_type": [
    [
      "航道工程",
      "航道工程"
    ],
    [
      "船闸工程",
      "船闸工程"
    ],
    [
      "航标工程",
      "航标工程"
    ],
    [
      "信息化工程",
      "信息化工程"
    ],
    [
      "养护工程",
      "养护工程"
    ]
  ],
  "project_category": [
    [
      "新建",
      "新建"
    ],
    [
      "改建",
      "改建"
    ],
    [
      "养护",
      "养护"
    ],
    [
      "维修",
      "维修"
    ]
  ],
  "project_node": [
    [
      "前期工作",
      "前期工作"
    ],
    [
      "实施阶段",
      "实施阶段"
    ],
    [
      "后期工作",
      "后期工作"
    ],
    [
      "已完工",
      "已完工"
    ]
  ],
  "project_phase": [
    [
      "前期工作",
      "前期工作"
    ],
    [
      "实施阶段",
      "实施阶段"
    ],
    [
      "后期工作",
      "后期工作"
    ]
  ],
  "node_status": [
    [
      "0",
      "未开始"
    ],
    [
      "1",
      "进行中"
    ],
    [
      "2",
      "已完成"
    ]
  ],
  "spec_category": [
    [
      "护岸项目",
      "护岸项目"
    ],
    [
      "疏浚项目",
      "疏浚项目"
    ],
    [
      "航标工程",
      "航标工程"
    ],
    [
      "船闸机电",
      "船闸机电"
    ],
    [
      "其他",
      "其他"
    ]
  ],
  "spec_node": [
    [
      "项目立项",
      "项目立项"
    ],
    [
      "技术方案审查",
      "技术方案审查"
    ],
    [
      "施工图设计审查",
      "施工图设计审查"
    ],
    [
      "项目招投标",
      "项目招投标"
    ],
    [
      "合同管理",
      "合同管理"
    ],
    [
      "项目实施",
      "项目实施"
    ],
    [
      "竣工验收",
      "竣工验收"
    ]
  ],
  "plan_file_type": [
    [
      "重点任务清单",
      "重点任务清单"
    ],
    [
      "养护实施计划",
      "养护实施计划"
    ]
  ],
  "patrol_type": [
    [
      "航道巡查",
      "航道巡查"
    ],
    [
      "航标巡查",
      "航标巡查"
    ],
    [
      "船舶巡查",
      "船舶巡查"
    ],
    [
      "综合巡查",
      "综合巡查"
    ]
  ],
  "task_status": [
    [
      "0",
      "待执行"
    ],
    [
      "1",
      "执行中"
    ],
    [
      "2",
      "已完成"
    ],
    [
      "3",
      "已超期"
    ]
  ],
  "event_category": [
    [
      "航标失常",
      "航标失常"
    ],
    [
      "碍航物",
      "碍航物"
    ],
    [
      "航道淤积",
      "航道淤积"
    ],
    [
      "护岸损坏",
      "护岸损坏"
    ],
    [
      "其他",
      "其他"
    ]
  ],
  "audit_status": [
    [
      "0",
      "待审核"
    ],
    [
      "1",
      "已通过"
    ],
    [
      "2",
      "已驳回"
    ]
  ],
  "report_status": [
    [
      "0",
      "未上报"
    ],
    [
      "1",
      "已上报"
    ]
  ],
  "quarter": [
    [
      "1",
      "第一季度"
    ],
    [
      "2",
      "第二季度"
    ],
    [
      "3",
      "第三季度"
    ],
    [
      "4",
      "第四季度"
    ]
  ],
  "doc_type": [
    [
      "规范标准",
      "规范标准"
    ],
    [
      "技术指南",
      "技术指南"
    ],
    [
      "管理办法",
      "管理办法"
    ],
    [
      "图纸资料",
      "图纸资料"
    ]
  ],
  "drill_status": [
    [
      "0",
      "未演习"
    ],
    [
      "1",
      "已演习"
    ]
  ],
  "em_level": [
    [
      "I级",
      "I级"
    ],
    [
      "II级",
      "II级"
    ],
    [
      "III级",
      "III级"
    ],
    [
      "IV级",
      "IV级"
    ]
  ],
  "em_task_status": [
    [
      "0",
      "待启动"
    ],
    [
      "1",
      "实施中"
    ],
    [
      "2",
      "已完成"
    ]
  ],
  "spare_type": [
    [
      "航标器材",
      "航标器材"
    ],
    [
      "灯具",
      "灯具"
    ],
    [
      "电缆",
      "电缆"
    ],
    [
      "护岸材料",
      "护岸材料"
    ],
    [
      "抢修工具",
      "抢修工具"
    ]
  ],
  "spare_biz": [
    [
      "in",
      "入库"
    ],
    [
      "out",
      "出库"
    ]
  ],
  "check_status": [
    [
      "0",
      "待上报"
    ],
    [
      "1",
      "已上报"
    ],
    [
      "2",
      "已审核"
    ]
  ],
  "report_biz": [
    [
      "vessel",
      "船舶台账"
    ],
    [
      "channel",
      "航道台账"
    ],
    [
      "project",
      "专项项目"
    ],
    [
      "patrol",
      "巡查任务"
    ]
  ],
  "year": [
    [
      "2021",
      "2021"
    ],
    [
      "2022",
      "2022"
    ],
    [
      "2023",
      "2023"
    ],
    [
      "2024",
      "2024"
    ],
    [
      "2025",
      "2025"
    ],
    [
      "2026",
      "2026"
    ]
  ],
  "mro_device_system": [
    [
      "主机系统",
      "主机系统"
    ],
    [
      "辅机设备",
      "辅机设备"
    ],
    [
      "导航设备",
      "导航设备"
    ],
    [
      "助航设施",
      "助航设施"
    ],
    [
      "船体结构",
      "船体结构"
    ],
    [
      "其他",
      "其他"
    ]
  ],
  "mro_device_status": [
    [
      "正常",
      "正常"
    ],
    [
      "关注",
      "关注"
    ],
    [
      "故障",
      "故障"
    ],
    [
      "维修中",
      "维修中"
    ],
    [
      "停用",
      "停用"
    ],
    [
      "已报废",
      "已报废"
    ]
  ],
  "mro_life_unit": [
    [
      "年",
      "年"
    ],
    [
      "小时",
      "小时"
    ]
  ],
  "mro_hazard_category": [
    [
      "设备故障",
      "设备故障"
    ],
    [
      "操作风险",
      "操作风险"
    ],
    [
      "航行隐患",
      "航行隐患"
    ],
    [
      "维修缺陷",
      "维修缺陷"
    ]
  ],
  "mro_risk_level": [
    [
      "低",
      "低"
    ],
    [
      "中",
      "中"
    ],
    [
      "高",
      "高"
    ]
  ],
  "mro_hazard_status": [
    [
      "草稿",
      "草稿"
    ],
    [
      "有效",
      "有效"
    ],
    [
      "停用",
      "停用"
    ]
  ],
  "mro_check_type": [
    [
      "日常检查",
      "日常检查"
    ],
    [
      "专项检查",
      "专项检查"
    ],
    [
      "年度检查",
      "年度检查"
    ]
  ],
  "mro_check_conclusion": [
    [
      "合格",
      "合格"
    ],
    [
      "基本合格",
      "基本合格"
    ],
    [
      "不合格",
      "不合格"
    ]
  ],
  "mro_check_status": [
    [
      "草稿",
      "草稿"
    ],
    [
      "待整改",
      "待整改"
    ],
    [
      "待复查",
      "待复查"
    ],
    [
      "已闭环",
      "已闭环"
    ],
    [
      "已作废",
      "已作废"
    ]
  ],
  "mro_check_result": [
    [
      "合格",
      "合格"
    ],
    [
      "不合格",
      "不合格"
    ],
    [
      "不适用",
      "不适用"
    ]
  ],
  "mro_item_status": [
    [
      "待整改",
      "待整改"
    ],
    [
      "已整改",
      "已整改"
    ],
    [
      "复查通过",
      "复查通过"
    ],
    [
      "复查不通过",
      "复查不通过"
    ]
  ],
  "mro_recheck_result": [
    [
      "通过",
      "通过"
    ],
    [
      "不通过",
      "不通过"
    ],
    [
      "未复查",
      "未复查"
    ]
  ],
  "mro_tpl_status": [
    [
      "启用",
      "启用"
    ],
    [
      "停用",
      "停用"
    ]
  ],
  "mro_yes_no": [
    [
      "是",
      "是"
    ],
    [
      "否",
      "否"
    ]
  ],
  "mro_maint_type": [
    [
      "保养",
      "保养"
    ],
    [
      "维修",
      "维修"
    ],
    [
      "大修",
      "大修"
    ]
  ],
  "mro_cycle_type": [
    [
      "按日历天",
      "按日历天"
    ],
    [
      "按运行小时",
      "按运行小时"
    ],
    [
      "按故障次数",
      "按故障次数"
    ]
  ],
  "mro_maint_basis": [
    [
      "厂家周期",
      "厂家周期"
    ],
    [
      "运行时长",
      "运行时长"
    ],
    [
      "故障频次",
      "故障频次"
    ],
    [
      "人工指定",
      "人工指定"
    ]
  ],
  "mro_maint_source": [
    [
      "系统自动",
      "系统自动"
    ],
    [
      "人工创建",
      "人工创建"
    ]
  ],
  "mro_maint_status": [
    [
      "待执行",
      "待执行"
    ],
    [
      "执行中",
      "执行中"
    ],
    [
      "已完成",
      "已完成"
    ],
    [
      "已逾期",
      "已逾期"
    ],
    [
      "已取消",
      "已取消"
    ]
  ],
  "mro_approve_status": [
    [
      "未提交",
      "未提交"
    ],
    [
      "待审批",
      "待审批"
    ],
    [
      "已审批",
      "已审批"
    ],
    [
      "已退回",
      "已退回"
    ]
  ],
  "mro_work_type": [
    [
      "航行",
      "航行"
    ],
    [
      "疏浚作业",
      "疏浚作业"
    ],
    [
      "测量",
      "测量"
    ],
    [
      "待命",
      "待命"
    ],
    [
      "其他",
      "其他"
    ]
  ],
  "mro_fuel_type": [
    [
      "0#柴油",
      "0#柴油"
    ],
    [
      "轻柴油",
      "轻柴油"
    ],
    [
      "重油",
      "重油"
    ]
  ],
  "mro_energy_source": [
    [
      "人工填报",
      "人工填报"
    ],
    [
      "加油记录",
      "加油记录"
    ],
    [
      "批量导入",
      "批量导入"
    ],
    [
      "设备采集",
      "设备采集"
    ]
  ],
  "mro_benchmark_source": [
    [
      "上级指标",
      "上级指标"
    ],
    [
      "历史均值",
      "历史均值"
    ],
    [
      "人工配置",
      "人工配置"
    ]
  ],
  "mro_period": [
    [
      "年度",
      "年度"
    ],
    [
      "季度",
      "季度"
    ],
    [
      "月度",
      "月度"
    ]
  ],
  "mro_data_status": [
    [
      "草稿",
      "草稿"
    ],
    [
      "已归档",
      "已归档"
    ],
    [
      "已修订",
      "已修订"
    ]
  ],
  "mro_shift": [
    [
      "白班",
      "白班"
    ],
    [
      "夜班",
      "夜班"
    ],
    [
      "全日",
      "全日"
    ]
  ],
  "mro_eff_level": [
    [
      "优",
      "优"
    ],
    [
      "良",
      "良"
    ],
    [
      "一般",
      "一般"
    ],
    [
      "偏低",
      "偏低"
    ]
  ],
  "mro_eval_risk": [
    [
      "良好",
      "良好"
    ],
    [
      "关注",
      "关注"
    ],
    [
      "预警",
      "预警"
    ],
    [
      "严重",
      "严重"
    ]
  ],
  "mro_eval_status": [
    [
      "待确认",
      "待确认"
    ],
    [
      "已确认",
      "已确认"
    ],
    [
      "已替代",
      "已替代"
    ],
    [
      "已过期",
      "已过期"
    ]
  ],
  "mro_part_type": [
    [
      "易损件",
      "易损件"
    ],
    [
      "常用件",
      "常用件"
    ],
    [
      "关键备件",
      "关键备件"
    ]
  ],
  "mro_forecast_period": [
    [
      "未来1个月",
      "未来1个月"
    ],
    [
      "未来3个月",
      "未来3个月"
    ],
    [
      "未来6个月",
      "未来6个月"
    ],
    [
      "未来12个月",
      "未来12个月"
    ]
  ],
  "mro_confidence": [
    [
      "高",
      "高"
    ],
    [
      "中",
      "中"
    ],
    [
      "低",
      "低"
    ]
  ],
  "mro_confirm_status": [
    [
      "待确认",
      "待确认"
    ],
    [
      "已采纳",
      "已采纳"
    ],
    [
      "已忽略",
      "已忽略"
    ],
    [
      "已过期",
      "已过期"
    ]
  ],
  "mro_forecast_type": [
    [
      "大修",
      "大修"
    ],
    [
      "维修",
      "维修"
    ],
    [
      "更新改造",
      "更新改造"
    ]
  ],
  "mro_necessity": [
    [
      "高",
      "高"
    ],
    [
      "中",
      "中"
    ],
    [
      "低",
      "低"
    ]
  ],
  "mro_advice_status": [
    [
      "待审核",
      "待审核"
    ],
    [
      "已采纳",
      "已采纳"
    ],
    [
      "已否决",
      "已否决"
    ],
    [
      "已过期",
      "已过期"
    ]
  ],
  "mro_life_stage": [
    [
      "购置",
      "购置"
    ],
    [
      "登记注册",
      "登记注册"
    ],
    [
      "运行使用",
      "运行使用"
    ],
    [
      "维护保养",
      "维护保养"
    ],
    [
      "故障维修",
      "故障维修"
    ],
    [
      "技术改造",
      "技术改造"
    ],
    [
      "退役报废",
      "退役报废"
    ]
  ],
  "mro_life_source": [
    [
      "系统自动",
      "系统自动"
    ],
    [
      "人工补录",
      "人工补录"
    ]
  ],
  "mro_fault_level": [
    [
      "一般",
      "一般"
    ],
    [
      "重大",
      "重大"
    ]
  ],
  "mro_fault_status": [
    [
      "待处理",
      "待处理"
    ],
    [
      "处理中",
      "处理中"
    ],
    [
      "已修复",
      "已修复"
    ],
    [
      "已关闭",
      "已关闭"
    ],
    [
      "误报",
      "误报"
    ]
  ],
  "mat_unit": [
    [
      "个",
      "个"
    ],
    [
      "套",
      "套"
    ],
    [
      "件",
      "件"
    ],
    [
      "米",
      "米"
    ],
    [
      "千克",
      "千克"
    ],
    [
      "升",
      "升"
    ],
    [
      "卷",
      "卷"
    ],
    [
      "台",
      "台"
    ],
    [
      "张",
      "张"
    ],
    [
      "盒",
      "盒"
    ]
  ],
  "mat_cat1": [
    [
      "航标器材",
      "航标器材"
    ],
    [
      "船用物资",
      "船用物资"
    ],
    [
      "养护耗材",
      "养护耗材"
    ],
    [
      "应急器材",
      "应急器材"
    ],
    [
      "安全消防器材",
      "安全消防器材"
    ],
    [
      "维修工具",
      "维修工具"
    ]
  ],
  "mat_granularity": [
    [
      "单件管理",
      "单件管理"
    ],
    [
      "批次管理",
      "批次管理"
    ]
  ],
  "mat_yes_no": [
    [
      "是",
      "是"
    ],
    [
      "否",
      "否"
    ]
  ],
  "mat_abc": [
    [
      "A",
      "A"
    ],
    [
      "B",
      "B"
    ],
    [
      "C",
      "C"
    ]
  ],
  "mat_material_status": [
    [
      "启用",
      "启用"
    ],
    [
      "停用",
      "停用"
    ]
  ],
  "mat_common_status": [
    [
      "启用",
      "启用"
    ],
    [
      "停用",
      "停用"
    ]
  ],
  "mat_alert_flag": [
    [
      "正常",
      "正常"
    ],
    [
      "缺货",
      "缺货"
    ],
    [
      "临期",
      "临期"
    ]
  ],
  "mat_batch_status": [
    [
      "在库",
      "在库"
    ],
    [
      "已用完",
      "已用完"
    ],
    [
      "已过期",
      "已过期"
    ]
  ],
  "mat_instance_status": [
    [
      "在库",
      "在库"
    ],
    [
      "已发放",
      "已发放"
    ],
    [
      "已核销",
      "已核销"
    ]
  ],
  "mat_flow_type": [
    [
      "入库",
      "入库"
    ],
    [
      "出库",
      "出库"
    ],
    [
      "核销",
      "核销"
    ],
    [
      "盘盈",
      "盘盈"
    ],
    [
      "盘亏",
      "盘亏"
    ],
    [
      "红冲",
      "红冲"
    ]
  ],
  "mat_inbound_type": [
    [
      "采购入库",
      "采购入库"
    ],
    [
      "期初入库",
      "期初入库"
    ],
    [
      "归还入库",
      "归还入库"
    ],
    [
      "调拨入库",
      "调拨入库"
    ]
  ],
  "mat_inbound_status": [
    [
      "草稿",
      "草稿"
    ],
    [
      "已入库",
      "已入库"
    ],
    [
      "已红冲",
      "已红冲"
    ]
  ],
  "mat_reason_type": [
    [
      "补库",
      "补库"
    ],
    [
      "计划需求",
      "计划需求"
    ],
    [
      "应急",
      "应急"
    ],
    [
      "更新替换",
      "更新替换"
    ]
  ],
  "mat_purchase_status": [
    [
      "草稿",
      "草稿"
    ],
    [
      "待初审",
      "待初审"
    ],
    [
      "待复核",
      "待复核"
    ],
    [
      "待终审",
      "待终审"
    ],
    [
      "已批准",
      "已批准"
    ],
    [
      "采购执行中",
      "采购执行中"
    ],
    [
      "部分到货",
      "部分到货"
    ],
    [
      "已完成",
      "已完成"
    ],
    [
      "已驳回",
      "已驳回"
    ],
    [
      "已作废",
      "已作废"
    ]
  ],
  "mat_use_type": [
    [
      "航标作业",
      "航标作业"
    ],
    [
      "船舶养护",
      "船舶养护"
    ],
    [
      "日常保洁",
      "日常保洁"
    ],
    [
      "应急抢修",
      "应急抢修"
    ],
    [
      "安全消防",
      "安全消防"
    ],
    [
      "其他",
      "其他"
    ]
  ],
  "mat_req_status": [
    [
      "草稿",
      "草稿"
    ],
    [
      "待资格审核",
      "待资格审核"
    ],
    [
      "待用量校核",
      "待用量校核"
    ],
    [
      "待审批",
      "待审批"
    ],
    [
      "已批准",
      "已批准"
    ],
    [
      "待出库",
      "待出库"
    ],
    [
      "部分出库",
      "部分出库"
    ],
    [
      "已完成",
      "已完成"
    ],
    [
      "已驳回",
      "已驳回"
    ],
    [
      "已取消",
      "已取消"
    ],
    [
      "待补审",
      "待补审"
    ]
  ],
  "mat_audit_node": [
    [
      "部门负责人初审",
      "部门负责人初审"
    ],
    [
      "物资部门复核",
      "物资部门复核"
    ],
    [
      "分管领导终审",
      "分管领导终审"
    ]
  ],
  "mat_audit_result": [
    [
      "通过",
      "通过"
    ],
    [
      "驳回",
      "驳回"
    ],
    [
      "核减",
      "核减"
    ]
  ],
  "mat_outbound_type": [
    [
      "正常出库",
      "正常出库"
    ],
    [
      "应急出库",
      "应急出库"
    ],
    [
      "退库",
      "退库"
    ]
  ],
  "mat_sign_status": [
    [
      "未签收",
      "未签收"
    ],
    [
      "已签收",
      "已签收"
    ]
  ],
  "mat_outbound_status": [
    [
      "待出库",
      "待出库"
    ],
    [
      "已出库",
      "已出库"
    ],
    [
      "已签收",
      "已签收"
    ],
    [
      "已作废",
      "已作废"
    ]
  ],
  "mat_writeoff_type": [
    [
      "使用消耗",
      "使用消耗"
    ],
    [
      "损坏",
      "损坏"
    ],
    [
      "报废",
      "报废"
    ],
    [
      "遗失",
      "遗失"
    ],
    [
      "归还入库",
      "归还入库"
    ]
  ],
  "mat_writeoff_status": [
    [
      "草稿",
      "草稿"
    ],
    [
      "待审核",
      "待审核"
    ],
    [
      "待确认",
      "待确认"
    ],
    [
      "已确认",
      "已确认"
    ],
    [
      "已红冲",
      "已红冲"
    ]
  ],
  "mat_check_type": [
    [
      "按仓库盘点",
      "按仓库盘点"
    ],
    [
      "按分类盘点",
      "按分类盘点"
    ]
  ],
  "mat_check_status": [
    [
      "草稿",
      "草稿"
    ],
    [
      "盘点中",
      "盘点中"
    ],
    [
      "待确认",
      "待确认"
    ],
    [
      "已确认",
      "已确认"
    ],
    [
      "已作废",
      "已作废"
    ]
  ],
  "mat_diff_type": [
    [
      "盘盈",
      "盘盈"
    ],
    [
      "盘亏",
      "盘亏"
    ],
    [
      "损坏未核销",
      "损坏未核销"
    ],
    [
      "单据未及时登记",
      "单据未及时登记"
    ],
    [
      "其他",
      "其他"
    ]
  ],
  "mat_forecast_period": [
    [
      "未来1个月",
      "未来1个月"
    ],
    [
      "未来3个月",
      "未来3个月"
    ],
    [
      "未来6个月",
      "未来6个月"
    ],
    [
      "未来12个月",
      "未来12个月"
    ]
  ],
  "mat_data_status": [
    [
      "数据充足",
      "数据充足"
    ],
    [
      "数据不足",
      "数据不足"
    ]
  ],
  "mat_forecast_status": [
    [
      "已生成",
      "已生成"
    ],
    [
      "已调整",
      "已调整"
    ],
    [
      "已转采购",
      "已转采购"
    ]
  ],
  "mat_rule_type": [
    [
      "领用频次异常",
      "领用频次异常"
    ],
    [
      "领用数量异常",
      "领用数量异常"
    ],
    [
      "领用时间异常",
      "领用时间异常"
    ],
    [
      "领用用途存疑",
      "领用用途存疑"
    ],
    [
      "跨周期集中领用",
      "跨周期集中领用"
    ],
    [
      "领后未归还",
      "领后未归还"
    ]
  ],
  "mat_risk_level": [
    [
      "高",
      "高"
    ],
    [
      "中",
      "中"
    ],
    [
      "低",
      "低"
    ]
  ],
  "mat_clue_status": [
    [
      "待核实",
      "待核实"
    ],
    [
      "核实中",
      "核实中"
    ],
    [
      "确认异常",
      "确认异常"
    ],
    [
      "误报关闭",
      "误报关闭"
    ],
    [
      "已处置",
      "已处置"
    ]
  ],
  "mat_verify_result": [
    [
      "确认异常",
      "确认异常"
    ],
    [
      "误报关闭",
      "误报关闭"
    ]
  ],
  "mat_handle_way": [
    [
      "追回物资",
      "追回物资"
    ],
    [
      "补办手续",
      "补办手续"
    ],
    [
      "通报单位",
      "通报单位"
    ],
    [
      "移交纪检",
      "移交纪检"
    ],
    [
      "其他",
      "其他"
    ]
  ],
  "mat_cost_status": [
    [
      "已生成",
      "已生成"
    ],
    [
      "已归档",
      "已归档"
    ]
  ],
  "mat_alert_type": [
    [
      "缺货预警",
      "缺货预警"
    ],
    [
      "临期预警",
      "临期预警"
    ],
    [
      "过期拦截",
      "过期拦截"
    ],
    [
      "待签收超时",
      "待签收超时"
    ]
  ],
  "mat_alert_level": [
    [
      "高",
      "高"
    ],
    [
      "中",
      "中"
    ],
    [
      "低",
      "低"
    ]
  ],
  "mat_alert_status": [
    [
      "待处理",
      "待处理"
    ],
    [
      "已处理",
      "已处理"
    ],
    [
      "已忽略",
      "已忽略"
    ]
  ]
}

export const groups = [
  "基础数据管理",
  "航标遥控遥测",
  "船舶智能机务管理",
  "养护物资管理",
  "养护计划管理",
  "专项养护管理",
  "例行养护管理",
  "航道养护尺度管理",
  "养护技术核查",
  "应急抢通",
  "养护知识库",
  "统计分析",
  "系统"
]

const moduleMap = Object.fromEntries(modules.map(m => [m.key, m]))

export function getModule(key) {
  return moduleMap[key]
}
