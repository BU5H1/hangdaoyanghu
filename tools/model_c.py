
# -*- coding: utf-8 -*-
"""数据模型定义（C 部分：养护尺度 + 知识库 + 应急抢通 + 技术核查）"""

def F(c, l, t="str:100", **kw):
    d = {"c": c, "l": l, "t": t}
    d.update(kw)
    return d

SCALE = [
 dict(key="scale_plan", cn="航道养护计划尺度", group="航道养护尺度管理", api="scale/plan", fields=[
    F("unit_id","管理单位ID","long"),
    F("unit_name","管理单位","str:100"),
    F("name","计划名称","str:150",req=True),
    F("year","计划年份","int",dict="year"),
    F("report_dept","填报部门","str:100"),
    F("report_time","填报时间","datetime"),
    F("audit_status","审核状态","str:20",dict="audit_status"),
    F("report_status","上报状态","str:20",dict="report_status"),
    F("audit_user","审核人","str:50"),
    F("audit_time","审核时间","datetime"),
 ], list_cols=["name","year","report_dept","report_time","audit_status","report_status"],
    search=[("name","like","计划名称"),("year","eq","年份"),("report_status","eq","上报状态")]),

 dict(key="scale_plan_detail", cn="计划尺度明细", group="航道养护尺度管理", api="scale/plan-detail", fields=[
    F("plan_id","计划ID","long"),
    F("channel_name","航道名称","str:100"),
    F("section_start","区段起点里程","str:50"),
    F("section_end","区段讫点里程","str:50"),
    F("level_name","航道等级","str:20",dict="channel_level"),
    F("length","长度(km)","dec:10,2"),
    F("nav_width","通航宽度(m)","dec:10,2"),
    F("min_depth","最小水深(m)","dec:8,2"),
    F("bottom_width","底宽(m)","dec:10,2"),
    F("bend_radius","弯曲半径(m)","dec:10,2"),
    F("design_level","设计最低通航水位(m)","dec:10,2"),
    F("bottom_elevation","底标高(m)","dec:10,2"),
    F("guarantee_rate","保证率(%)","dec:6,2"),
    F("manage_unit","管理单位","str:100"),
    F("water_station","关联水位站","str:100"),
    F("collect_time","采集时间","datetime"),
 ], list_cols=["channel_name","section_start","section_end","level_name","length","nav_width","min_depth","bottom_width","bend_radius","design_level","guarantee_rate"],
    search=[("plan_id","eq","计划"),("channel_name","like","航道名称")]),

 dict(key="scale_actual", cn="航道实际维护尺度", group="航道养护尺度管理", api="scale/actual", fields=[
    F("unit_id","管理单位ID","long"),
    F("unit_name","管理单位","str:100"),
    F("channel_name","航道名称","str:100"),
    F("section_start","区段起点里程","str:50"),
    F("section_end","区段讫点里程","str:50"),
    F("year","年份","int",dict="year"),
    F("quarter","季度","str:10",dict="quarter"),
    F("nav_width","通航宽度(m)","dec:10,2"),
    F("min_depth","最小水深(m)","dec:8,2"),
    F("bottom_width","底宽(m)","dec:10,2"),
    F("bend_radius","弯曲半径(m)","dec:10,2"),
    F("design_level","设计最低通航水位(m)","dec:10,2"),
    F("bottom_elevation","底标高(m)","dec:10,2"),
    F("collect_time","采集时间","datetime"),
 ], list_cols=["channel_name","section_start","section_end","year","quarter","nav_width","min_depth","bottom_width","bend_radius","collect_time"],
    search=[("unit_name","eq","单位"),("year","eq","年份"),("quarter","eq","季度"),("channel_name","like","航道名称")]),

 dict(key="scale_compare", cn="航道尺度对比分析", group="航道养护尺度管理", api="scale/compare", fields=[
    F("unit_id","管理单位ID","long"),
    F("unit_name","责任单位","str:100"),
    F("year","年份","int",dict="year"),
    F("quarter","季度","str:10",dict="quarter"),
    F("abnormal_content","异常内容","str:500"),
    F("plan_value","计划值","str:100"),
    F("actual_value","实际值","str:100"),
    F("threshold","告警阈值","dec:10,2"),
    F("handle_status","处理状态","str:20",dict="handle_status"),
    F("handle_user","处理人","str:50"),
    F("handle_time","处理时间","datetime"),
 ], list_cols=["year","quarter","abnormal_content","unit_name","handle_status"],
    search=[("year","eq","年份"),("quarter","eq","季度"),("handle_status","eq","处理状态")]),
]

KB = [
 dict(key="kb_doc", cn="养护资料库", group="养护知识库", api="kb/doc", fields=[
    F("title","资料标题","str:200",req=True),
    F("doc_no","文号","str:100"),
    F("doc_type","资料类型","str:50",dict="doc_type"),
    F("publish_unit","发布单位","str:100"),
    F("publish_time","发布时间","date"),
    F("download_count","下载次数","int"),
    F("file_id","附件","long"),
    F("content","摘要","text"),
 ], list_cols=["title","doc_no","download_count","publish_unit","publish_time"],
    search=[("title","like","资料标题"),("doc_no","like","文号"),("doc_type","eq","资料类型")]),

 dict(key="kb_model", cn="行标博物馆", group="养护知识库", api="kb/model", fields=[
    F("name","模型名称","str:150",req=True),
    F("model_type","模型类型","str:50",dict="beacon_category"),
    F("standard_no","标准编号","str:100"),
    F("spec","规格","str:100"),
    F("material","材质","str:100"),
    F("image_url","模型图","str:500"),
    F("model_url","3D模型地址","str:500"),
    F("intro","说明","text"),
 ], list_cols=["name","model_type","standard_no","spec","material"],
    search=[("name","like","模型名称"),("model_type","eq","模型类型")]),
]

EM = [
 dict(key="em_plan", cn="应急预案", group="应急抢通", api="em/plan", fields=[
    F("unit_id","管理单位ID","long"),
    F("unit_name","单位","str:100"),
    F("dept","部门","str:100"),
    F("name","预案名称","str:200",req=True),
    F("creator","创建帐号","str:50"),
    F("create_time2","创建时间","datetime"),
    F("drill_status","演习状态","str:20",dict="drill_status"),
    F("level","预案等级","str:20",dict="em_level"),
    F("content","预案内容","text"),
    F("file_id","附件","long"),
 ], list_cols=["name","creator","create_time2","unit_name","dept","drill_status"],
    search=[("name","like","预案名称"),("drill_status","eq","演习状态")]),

 dict(key="em_task", cn="应急任务", group="应急抢通", api="em/task", fields=[
    F("unit_id","管理单位ID","long"),
    F("unit_name","责任单位","str:100"),
    F("name","工程名称","str:200",req=True),
    F("duty_dept","责任部门","str:100"),
    F("actual_amount","实际经费(万)","dec:12,2"),
    F("status","状态","str:20",dict="em_task_status"),
    F("node_status","节点","str:50",dict="project_node"),
    F("start_time","开始时间","date"),
    F("end_time","结束时间","date"),
    F("content","任务内容","text"),
 ], list_cols=["name","duty_dept","actual_amount","status","node_status"],
    search=[("name","like","工程名称"),("unit_name","eq","责任单位"),("status","eq","状态")]),

 dict(key="em_spare", cn="备品库存", group="应急抢通", api="em/spare", fields=[
    F("unit_id","管理单位ID","long"),
    F("unit_name","管理单位","str:100"),
    F("name","备品名称","str:100",req=True),
    F("spare_type","备品类型","str:50",dict="spare_type"),
    F("spec","规格型号","str:100"),
    F("quantity","库存数量","int"),
    F("unit","单位","str:20"),
    F("warn_quantity","预警数量","int"),
    F("location","存放地点","str:200"),
 ], list_cols=["name","spare_type","spec","quantity","unit","warn_quantity","unit_name"],
    search=[("spare_type","eq","备品类型"),("name","like","备品名称")]),

 dict(key="em_spare_record", cn="备品出入库记录", group="应急抢通", api="em/spare-record", fields=[
    F("spare_id","备品ID","long"),
    F("spare_name","备品名称","str:100"),
    F("biz_type","出入库类型","str:20",dict="spare_biz"),
    F("quantity","数量","int"),
    F("unit","单位","str:20"),
    F("operate_time","操作时间","datetime"),
    F("operator","操作人","str:50"),
    F("remark","备注","str:255"),
 ], list_cols=["spare_name","biz_type","quantity","unit","operate_time","operator"],
    search=[("spare_id","eq","备品"),("biz_type","eq","出入库类型")]),
]

OTHER = [
 dict(key="tech_check", cn="养护技术核查", group="养护技术核查", api="check/record", fields=[
    F("unit_id","管理单位ID","long"),
    F("unit_name","管理单位","str:100"),
    F("dept","部门","str:100"),
    F("name","考核表名称","str:200",req=True),
    F("year","年度","int",dict="year"),
    F("create_user","创建人","str:50"),
    F("status","状态","str:20",dict="check_status"),
    F("report_time","上报时间","datetime"),
    F("score","得分","dec:6,2"),
    F("remark","备注","str:255"),
 ], list_cols=["name","dept","create_time","status"],
    search=[("name","like","考核表名称"),("status","eq","状态")]),

 dict(key="report_custom", cn="自定义报表", group="统计分析", api="report/custom", fields=[
    F("name","报表名称","str:150",req=True),
    F("biz_type","业务类型","str:50",dict="report_biz"),
    F("columns_json","列定义","text"),
    F("creator","创建人","str:50"),
    F("status","状态","str:20",dict="common_status"),
 ], list_cols=["name","biz_type","creator","create_time"], search=[("name","like","报表名称")]),
]
