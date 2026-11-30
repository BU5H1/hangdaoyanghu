# -*- coding: utf-8 -*-
import os
from collections import OrderedDict
from model import MODULES, DICTS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, "docs")
NL = chr(10)


def sql_type(f):
    t = f["t"]
    if t == "int":
        return "INT"
    if t == "long":
        return "BIGINT"
    if t == "date":
        return "DATE"
    if t == "datetime":
        return "DATETIME"
    if t.startswith("dec"):
        return "DECIMAL(" + t[4:] + ")"
    n = 255
    if ":" in t:
        try:
            n = int(t.split(":", 1)[1])
        except ValueError:
            n = 255
    return "VARCHAR(%d)" % (4000 if n >= 4000 else n)


def main():
    os.makedirs(DOCS, exist_ok=True)
    L = []
    add = L.append
    total_fields = sum(len(m["fields"]) for m in MODULES)
    add("# 琼州海峡航道养护 - 数据库设计说明")
    add("")
    add("> 本文档由 tools/gen_docs.py 依据 tools/model_a.py、model_b.py、model_c.py 自动生成，与 db/schema.sql（MySQL 8）同源。")
    add("")
    add("## 1. 总体说明")
    add("")
    add("| 项目 | 内容 |")
    add("| --- | --- |")
    add("| 数据库 | MySQL 8.0（开发环境用 H2 的 MySQL 兼容模式自动建库） |")
    add("| 库名 | jsshyh_maintenance |")
    add("| 字符集 | utf8mb4 / utf8mb4_general_ci |")
    add("| 表数量 | " + str(len(MODULES)) + " 张 |")
    add("| 字段数量 | " + str(total_fields) + " 个业务字段 |")
    add("| 主键 | 所有业务表统一 id BIGINT AUTO_INCREMENT |")
    add("| 公共字段 | create_time、update_time、del_flag（0 正常 / 1 删除，逻辑删除） |")
    add("| 组织机构 | 多数业务表带 unit_id（管理单位）与 unit_name（冗余名称，便于列表展示） |")
    add("")
    add("## 2. 表分组")
    add("")
    add("| 业务域 | 表数量 | 表清单 |")
    add("| --- | --- | --- |")
    groups = OrderedDict()
    for m in MODULES:
        groups.setdefault(m["group"], []).append(m)
    for g, ms in groups.items():
        names = "、".join(m["key"] for m in ms)
        add("| " + g + " | " + str(len(ms)) + " | " + names + " |")
    add("")
    add("## 3. 表结构明细")
    add("")
    gi = 0
    for g, ms in groups.items():
        gi += 1
        add("### 3." + str(gi) + " " + g)
        add("")
        for m in ms:
            add("#### " + m["key"] + " " + m["cn"])
            add("")
            add("接口前缀：/api/" + m["api"])
            add("")
            add("| 字段 | 类型 | 中文名 | 说明 |")
            add("| --- | --- | --- | --- |")
            for f in m["fields"]:
                notes = []
                if f.get("dict"):
                    notes.append("字典 " + f["dict"])
                if f.get("required"):
                    notes.append("必填")
                add("| " + f["c"] + " | " + sql_type(f) + " | " + f["l"] + " | " + "；".join(notes) + " |")
            add("| create_time | DATETIME | 创建时间 | 自动填充 |")
            add("| update_time | DATETIME | 更新时间 | 自动填充 |")
            add("| del_flag | TINYINT | 删除标记 | 0 正常 / 1 删除 |")
            add("")
    add("## 4. 字典")
    add("")
    add("sys_dict_type / sys_dict_data 保存全部枚举，前端 config/modules.js 内置同一份字典用于渲染标签。")
    add("")
    add("| 字典编码 | 取值 |")
    add("| --- | --- |")
    for k, v in DICTS.items():
        pairs = "、".join(str(a) + "=" + str(b) for a, b in v)
        add("| " + k + " | " + pairs + " |")
    add("")
    add("## 5. 索引与约束")
    add("")
    add("- 每张表主键 id；业务唯一键（航道编码 code、工单编号 order_no 等）建唯一索引。")
    add("- 常用外键字段（unit_id、project_id、channel_id、terminal_id）建普通索引 idx_*。")
    add("- H2 兼容脚本 db/schema-h2.sql 去掉内联索引定义，因为 H2 索引名要求全库唯一。")
    add("")
    add("## 6. 初始化数据")
    add("")
    add("- db/data.sql：47 张表演示数据，含 14 个管理单位、18 条航道、8 座船闸、40 个航标、14 个专项项目及其节点与月度进展、应急任务、知识库文档等。")
    add("- 演示账号：admin / admin123（省中心管理员），另有 xuzhou、nanjing、suzhou、yangzhou 四个市级账号，密码相同。")
    add("- 密码存储：MD5（演示用），生产建议改为 BCrypt。")
    f1 = open(os.path.join(DOCS, "database-design.md"), "w", encoding="utf-8")
    f1.write(NL.join(L))
    f1.close()

    A = []
    a = A.append
    a("# 接口清单")
    a("")
    a("统一返回结构：code=200 表示成功，data 为业务数据，msg 为提示；除登录、字典、公共统计外均需请求头 Authorization: Bearer token。")
    a("")
    a("## 通用 CRUD 约定")
    a("")
    a("| 方法 | 路径 | 说明 |")
    a("| --- | --- | --- |")
    a("| GET | /api/{模块}/page?pageNum=1&pageSize=10 | 分页查询，返回 records/total/current/size/pages |")
    a("| GET | /api/{模块}/list | 不分页查询 |")
    a("| GET | /api/{模块}/{id} | 详情 |")
    a("| POST | /api/{模块} | 新增 |")
    a("| PUT | /api/{模块} | 修改（需带 id） |")
    a("| DELETE | /api/{模块}/{id} | 逻辑删除 |")
    a("| DELETE | /api/{模块}/batch | 批量删除 |")
    a("")
    a("查询参数按字段名等值过滤；后缀 _like 模糊匹配，_start / _end 为区间起止。")
    a("")
    a("## 业务模块")
    a("")
    a("| 模块 | 中文名 | 接口前缀 | 主要过滤字段 |")
    a("| --- | --- | --- | --- |")
    for m in MODULES:
        fl = "、".join(f["prop"] for f in m.get("filters", [])) or "-"
        a("| " + m["key"] + " | " + m["cn"] + " | /api/" + m["api"] + " | " + fl + " |")
    a("")
    a("## 认证与字典")
    a("")
    a("| 方法 | 路径 | 说明 |")
    a("| --- | --- | --- |")
    a("| POST | /api/auth/login | 登录，body 为 username/password，返回 token 与 user |")
    a("| GET | /api/auth/info | 当前用户、角色、权限 |")
    a("| POST | /api/auth/logout | 退出登录 |")
    a("| GET | /api/dict/all | 全部字典 |")
    a("| GET | /api/dict/list/{type} | 单个字典 |")
    a("")
    a("## 统计与大屏")
    a("")
    a("| 方法 | 路径 | 说明 |")
    a("| --- | --- | --- |")
    a("| GET | /api/stat/dashboard | 养护大屏与首页指标 |")
    a("| GET | /api/stat/thematic/{type} | 专题图点位，type 取 project/beacon/patrol/scale/plan/else |")
    a("| GET | /api/stat/plan | 计划统计 |")
    a("| GET | /api/stat/emergency | 应急抢通统计 |")
    f2 = open(os.path.join(DOCS, "api.md"), "w", encoding="utf-8")
    f2.write(NL.join(A))
    f2.close()
    print("docs ok", len(MODULES))


if __name__ == "__main__":
    main()