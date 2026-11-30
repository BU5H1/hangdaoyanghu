
# -*- coding: utf-8 -*-
"""养护系统复刻 —— 数据模型定义（E 部分：船舶动态监测，手工维护）

对应需求：接入船舶定位系统 / AIS / 北斗定位数据，实时获取工作船舶的
位置、航速、航向、航行轨迹、作业状态、作业区域等动态信息。

设计书里 shp_realtime_status / shp_track 两张表由 tools/gen_doc_model.py 自动生成，
字段类型是按中文名猜的（course/heading 变成 STR(128)、work_area 变成 DEC(12,3)、
geom 变成 DEC(10,7)、current_task_id 变成 DEC(12,3)），而且生成器只写 c/l/t，
写不了 dict / req。所以这里重新定义这两张表，由 model.py 覆盖 model_d 的同名定义；
另补一张设计书没有、但接入定位终端必需的表 shp_position_terminal。
"""

def F(c, l, t="str:100", **kw):
    d = {"c": c, "l": l, "t": t}
    d.update(kw)
    return d

# 这些 key 在 model_d 里也有定义，model.py 会用本文件的定义覆盖
OVERRIDE_KEYS = {"shp_realtime_status", "shp_track", "shp_geofence", "shp_geofence_alarm"}

MODULES = [
 dict(key="shp_position_terminal", cn="船舶定位终端", group="基础数据管理", api="shp/position-terminal", fields=[
    F("terminal_no","终端编号","str:50",req=True),
    F("terminal_type","终端类型","str:20",dict="pos_terminal_type"),
    F("ship_id","所属船舶ID","long"),
    F("ship_name","船名","str:100",w=150),
    F("vessel_no","船舶唯一编码","str:50"),
    F("unit_name","管理单位","str:100"),
    F("vendor","终端厂商","str:100"),
    F("device_model","设备型号","str:50"),
    F("comm_mode","通信方式","str:20",dict="pos_comm_mode"),
    F("card_no","SIM/北斗卡号","str:50"),
    F("install_date","安装日期","date"),
    F("install_pos","安装位置","str:100"),
    F("report_interval","上报间隔(s)","int"),
    F("last_heartbeat","最后心跳时间","datetime",w=170),
    F("run_status","运行状态","str:20",dict="pos_run_status"),
    F("remark","备注","str:255"),
 ], list_cols=["terminal_no","ship_name","terminal_type","comm_mode","card_no","report_interval","last_heartbeat","run_status"],
    search=[("terminal_no","like","终端编号"),("ship_name","like","船名"),
            ("terminal_type","eq","终端类型"),("comm_mode","eq","通信方式"),
            ("run_status","eq","运行状态")]),

 dict(key="shp_realtime_status", cn="船舶实时状态", group="基础数据管理", api="shp/realtime-status", fields=[
    F("ship_id","船舶ID","long"),
    F("ship_name","船名","str:100",w=150),
    F("vessel_no","船舶唯一编码","str:50"),
    F("unit_name","管理单位","str:100"),
    F("terminal_no","定位终端编号","str:50"),
    F("collect_at","采集时间","datetime"),
    F("lon","经度","dec:10,6",w=110),
    F("lat","纬度","dec:10,6",w=110),
    F("geom","坐标串(经度,纬度)","str:60"),
    F("speed","航速(kn)","dec:6,2"),
    F("course","航向(°)","dec:6,1",w=100),
    F("heading","船艏向(°)","dec:6,1"),
    F("nav_status","航行状态","str:20",dict="ship_nav_status"),
    F("work_status","作业状态","str:20",dict="vessel_work_status"),
    F("work_area","作业区域","str:30",dict="vessel_area"),
    F("current_task_id","当前任务ID","long"),
    F("current_task","当前任务","str:100"),
    F("data_source","数据来源","str:20",dict="pos_source"),
 ], list_cols=["ship_name","work_area","nav_status","work_status","speed","course","lon","lat","data_source","collect_at"],
    search=[("ship_name","like","船名"),("nav_status","eq","航行状态"),
            ("work_status","eq","作业状态"),("work_area","eq","作业区域"),
            ("data_source","eq","数据来源")]),

 dict(key="shp_track", cn="船舶轨迹", group="基础数据管理", api="shp/track", fields=[
    F("ship_id","船舶ID","long"),
    F("ship_name","船名","str:100",w=150),
    F("vessel_no","船舶唯一编码","str:50"),
    F("terminal_no","定位终端编号","str:50"),
    F("collect_at","采集时间","datetime"),
    F("lon","经度","dec:10,6",w=110),
    F("lat","纬度","dec:10,6",w=110),
    F("geom","坐标串(经度,纬度)","str:60"),
    F("speed","航速(kn)","dec:6,2"),
    F("course","航向(°)","dec:6,1",w=100),
    F("heading","船艏向(°)","dec:6,1"),
    F("nav_status","航行状态","str:20",dict="ship_nav_status"),
    F("work_area","作业区域","str:30",dict="vessel_area"),
    F("data_source","数据来源","str:20",dict="pos_source"),
 ], list_cols=["ship_name","collect_at","lon","lat","speed","course","nav_status","work_area"],
    search=[("ship_name","like","船名"),("nav_status","eq","航行状态"),
            ("work_area","eq","作业区域"),("data_source","eq","数据来源")]),

 dict(key="shp_geofence", cn="电子围栏", group="基础数据管理", api="shp/geofence", fields=[
    F("fence_no","围栏编号","str:50",req=True),
    F("name","围栏名称","str:100",req=True,w=150),
    F("fence_type","围栏类型","str:20",dict="fence_type"),
    F("shape","区域形状","str:20",dict="fence_shape"),
    F("rule_mode","管控规则","str:20",dict="fence_rule"),
    F("work_area","作业区域","str:30",dict="vessel_area"),
    F("points","区域顶点(JSON)","text"),
    F("center_lng","中心经度","dec:10,6",w=110),
    F("center_lat","中心纬度","dec:10,6",w=110),
    F("corridor_m","走廊半宽(m)","int"),
    F("area_sqkm","区域面积(km²)","dec:10,3"),
    F("alert_level","告警等级","str:20",dict="alarm_level"),
    F("valid_from","生效日期","date"),
    F("valid_to","失效日期","date"),
    F("status","状态","str:20",dict="fence_status"),
    F("unit_name","管理单位","str:100"),
    F("remark","备注","str:255"),
 ], list_cols=["fence_no","name","fence_type","shape","work_area","area_sqkm","alert_level","status"],
    search=[("name","like","围栏名称"),("fence_type","eq","围栏类型"),
            ("work_area","eq","作业区域"),("status","eq","状态")]),

 dict(key="shp_geofence_alarm", cn="围栏告警", group="基础数据管理", api="shp/geofence-alarm", fields=[
    F("alarm_no","告警编号","str:50",req=True),
    F("fence_id","围栏ID","long"),
    F("fence_name","围栏名称","str:100",w=140),
    F("fence_type","围栏类型","str:20",dict="fence_type"),
    F("alarm_type","告警类型","str:20",dict="alarm_type"),
    F("alarm_level","告警等级","str:20",dict="alarm_level"),
    F("ship_id","船舶ID","long"),
    F("ship_name","船名","str:100",w=130),
    F("vessel_no","船舶编码","str:50"),
    F("alarm_time","告警时间","datetime"),
    F("lon","经度","dec:10,6",w=110),
    F("lat","纬度","dec:10,6",w=110),
    F("distance_m","偏离/越界距离(m)","dec:8,1"),
    F("speed","航速(kn)","dec:6,2"),
    F("work_area","作业区域","str:30",dict="vessel_area"),
    F("status","处置状态","str:20",dict="alarm_handle_status"),
    F("handler","处置人","str:50"),
    F("handle_time","处置时间","datetime"),
    F("handle_remark","处置说明","str:255"),
    F("remark","备注","str:255"),
 ], list_cols=["alarm_no","fence_name","alarm_type","ship_name","alarm_time","distance_m","alarm_level","status"],
    search=[("fence_name","like","围栏名称"),("alarm_type","eq","告警类型"),
            ("ship_name","like","船名"),("status","eq","处置状态")]),
]
