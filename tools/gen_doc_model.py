# -*- coding: utf-8 -*-
"""依据《航道养护尺度动态服务数据库设计说明书》生成 tools/model_d.py 与差距报告。
只读设计文档，不改现有模型/种子；生成的新表默认无种子、无菜单。
"""
import os, re, sys, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import importlib.util


def _load(fn):
    spec = importlib.util.spec_from_file_location(fn[:-3], os.path.join(HERE, fn))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


_A = _load("model_a.py")
_B = _load("model_b.py")
_C = _load("model_c.py")
_E = _load("model_e.py")
EXISTING = (_A.SYS + _A.BASE + _B.TELE + _B.PLAN + _B.SPEC + _B.ROUTINE
            + _C.SCALE + _C.KB + _C.EM + _C.OTHER + _E.MODULES)

DOC = r"D:/Trae/Trae-Work/海口养护系统/数据库设计/航道养护尺度动态服务数据库设计说明书.md"
OUT_MODEL = os.path.join(HERE, "model_d.py")
OUT_REPORT = os.path.join(ROOT, "docs", "数据库差距分析.md")

# 设计书表 -> 现有表（同一实体的已有实现，跳过新建）
MAP = {
    "sys_org": "sys_dept",
    "sys_dict": "sys_dict_type",
    "sys_dict_item": "sys_dict_data",
    "sys_attachment": "sys_file",
    "bcn_beacon": "biz_beacon",
    "bcn_terminal": "hb_terminal",
    "bcn_terminal_status": "hb_telemetry",
    "bcn_beacon_maint": "biz_maintain_record",
    "shp_ship": "biz_vessel",
    "chn_channel": "biz_channel",
    "chn_scale_survey": "scale_actual",
    "chn_scale_calc": "scale_compare",
    "ptl_record": "patrol_record",
    "ptl_track": "patrol_track",
    "ptl_plan": "plan_patrol",
    "ptl_task": "patrol_task",
    "pln_plan": "plan_year_key",
    "pln_plan_item": "plan_project_lib_item",
}

TYPE_MAP = {"ID": "long", "STR": "str:100", "TEXT": "text", "JSON": "text",
            "DATE": "date", "DATETIME": "datetime", "TIMESTAMP": "datetime",
            "ENUM": "str:128", "CODE": "str:128", "NAME": "str:128",
            "FILE": "str:255", "GEO_POINT": "str:255", "GEO_POLYGON": "str:255"}


def map_type(s):
    s = (s or "").strip()
    m = re.fullmatch(r"STR\((\d+)\)", s)
    if m:
        return "str:" + m.group(1)
    m = re.fullmatch(r"DEC\(([\d,]+)\)", s)
    if m:
        return "dec:" + m.group(1)
    return TYPE_MAP.get(s, "str:100")


def clean_label(s):
    s = (s or "").replace("|", " ").replace("\n", " ").strip()
    bare = re.sub(r"[（(][^）)]*[）)]", "", s)
    if bare.strip():
        s = bare
    s = re.sub(r"\s+", " ", s).strip(" ：:，,")
    return s[:40]


def infer_type(name, label):
    L = name + " " + label
    if re.match(r"^(is_|has_)", L) or "是否" in L:
        return "str:2"
    if re.search(r"_json$|json|config|snapshot|payload|params", name) or re.search(r"报文|配置|快照|JSON", label):
        return "text"
    if re.search(r"desc|content|remark|measure|opinion|suggest|conclusion|reason|analysis", name) or re.search(r"描述|内容|说明|措施|意见|建议|结论|原因|分析|正文|备注", label):
        return "text"
    if re.search(r"_(at|time)$|时间", L):
        return "datetime"
    if re.search(r"_(date|day)$|日期", L):
        return "date"
    if re.search(r"lon|lat|geom|坐标|经纬", name + label):
        return "dec:10,7"
    if re.search(r"_rate$|率|占比|百分比|比例", L):
        return "dec:6,2"
    if re.search(r"金额|费用|预算|成本|经费|万元", label) or re.search(r"amount|cost|budget|fee|price", name):
        return "dec:14,2"
    if re.search(r"数量|次数|条数|个数|天数|时长|间隔|排序|序号|层级|年限", label) or re.match(r"^(qty|count|num|sort|order|days|hours|duration)$", name):
        return "int"
    if re.search(r"长度|宽度|深度|高度|距离|里程|半径|面积|体积|厚度|航速|电压|电流|油量|吨位|荷载|载重|功率|容量", label) or re.search(r"length|width|depth|height|distance|mileage|radius|area|volume|thickness|speed|voltage|current|tonnage|power|capacity", name):
        return "dec:12,3"
    if re.search(r"_ids$", name):
        return "str:255"
    if re.search(r"_id$", name):
        return "long"
    return "str:128"


def parse_doc(path):
    with open(path, encoding="utf-8") as fp:
        lines = fp.read().split("\n")
    inv, cur_inv = {}, None
    for ln in lines:
        h = re.match(r"^### 4\.\d+ (.+?)（([a-z_ /]+)，(\d+) 张）", ln)
        if h:
            cur_inv = h.group(1).replace("域", "")
            inv[cur_inv] = {"declared": int(h.group(3)), "tables": []}
            continue
        row = re.match(r"^\| \d+ \| \x60([a-z0-9_]+)\x60 \|", ln)
        if row and cur_inv:
            inv[cur_inv]["tables"].append(row.group(1))
    domains, cur = [], None
    i = 0
    while i < len(lines):
        t = lines[i]
        dh = re.match(r"^### 5\.\d+ (.+?)（([a-z_ /]+)）", t)
        if dh:
            cur = {"name": dh.group(1).replace("域", ""), "tables": []}
            domains.append(cur)
            i += 1
            continue
        dd = re.match(r"^#### 5\.\d+\.\d+ (\w+) (.+?)表$", t)
        if dd and cur:
            key, cn, fields = dd.group(1), dd.group(2).replace("表", ""), []
            j = i + 1
            while j < len(lines) and not lines[j].startswith("| 字段"):
                j += 1
            if j < len(lines):
                j += 2
                while j < len(lines) and lines[j].startswith("|"):
                    cells = [x.strip() for x in lines[j].split("|")]
                    names = re.findall(r"\x60([a-z0-9_]+)\x60", cells[1] if len(cells) > 1 else "")
                    tp = map_type(cells[2] if len(cells) > 2 else "")
                    label = clean_label(cells[4] if len(cells) > 4 else "")
                    con = cells[3] if len(cells) > 3 else ""
                    for nm in names:
                        fields.append({"c": nm, "l": label or nm, "t": tp, "pk": "PK" in con})
                    j += 1
            cur["tables"].append({"key": key, "cn": cn, "fields": fields})
            i = j
            continue
        db = re.match(r"^- \*\*\x60([a-z0-9_]+)\x60 ?([^*]*?)\*\*[：:](.*)$", t)
        if db and cur:
            key, cn, fields = db.group(1), db.group(2).strip().replace("表", ""), []
            body = db.group(3)
            segs = re.split(r"[｜；。]", body)
            for seg in segs:
                seg = seg.strip()
                names = re.findall(r"\x60([a-z0-9_]+)\x60", seg)
                if not names:
                    continue
                rest = re.sub(r"\x60[a-z0-9_]+\x60", "", seg)
                rest = re.sub(r"(PK|UK|FK\s*→?\s*\S*|必填|联合唯一)", "", rest)
                rest = re.sub(r"[、/，,：:；;]+", " ", rest).strip()
                if "唯一" in seg and len(names) > 1:
                    continue
                for nm in names:
                    fields.append({"c": nm, "l": clean_label(rest) or nm, "t": infer_type(nm, rest), "pk": "PK" in seg})
            cur["tables"].append({"key": key, "cn": cn, "fields": fields})
        i += 1
    return inv, domains


def build(inv, domains):
    existing = {m["key"]: m for m in EXISTING}
    used = set(existing)
    out, skipped, mapped = [], [], {}
    for d in domains:
        for tb in d["tables"]:
            key = tb["key"]
            if key in MAP:
                mapped[key] = MAP[key]
                continue
            if key in existing:
                continue
            if key in used:
                continue
            fields = []
            seen = set()
            for f in tb["fields"]:
                c = f["c"]
                if c in ("id", "create_time", "update_time", "created_at", "updated_at", "del_flag"):
                    continue
                if f["pk"] or c in seen:
                    continue
                seen.add(c)
                fields.append(f)
            if not fields:
                skipped.append(key)
                continue
            used.add(key)
            list_cols = [f["c"] for f in fields if f["t"].startswith("str") and len(f["l"]) <= 14][:6]
            if not list_cols:
                list_cols = [f["c"] for f in fields][:5]
            search = [(f["c"], "like", f["l"]) for f in fields
                      if f["t"].startswith("str") and 1 < len(f["l"]) <= 14 and f["c"] not in ("status",)][:2]
            prefix = key.split("_")[0]
            if prefix == "int":  # int 是 Java 关键字，不能作包名
                prefix = "intg"
            api = prefix + "/" + key.split("_", 1)[1].replace("_", "-")
            out.append({"key": key, "cn": tb["cn"] or key, "group": d["name"], "api": api,
                        "fields": fields, "list_cols": list_cols, "search": search})
    apis = {}
    for t in out:
        if t["api"] in apis:
            t["api"] = t["api"] + "-2"
        apis[t["api"]] = 1
    return existing, out, skipped, mapped


def write_model(tables):
    L = ["# -*- coding: utf-8 -*-",
         "\"\"\"按《航道养护尺度动态服务数据库设计说明书》补齐的域表（自动生成，勿手改）。\"\"\"",
         "",
         "def F(c, l, t=\"str:100\", **kw):",
         "    d = {\"c\": c, \"l\": l, \"t\": t}",
         "    d.update(kw)",
         "    return d",
         "",
         "MODULES = ["]
    for t in tables:
        L.append(" dict(key=%r, cn=%r, group=%r, api=%r, fields=[" % (t["key"], t["cn"], t["group"], t["api"]))
        for f in t["fields"]:
            L.append("    F(%r,%r,%r)," % (f["c"], f["l"], f["t"]))
        L.append(" ], list_cols=%r, search=%r)," % (t["list_cols"], t["search"]))
        L.append("")
    L.append("]")
    L.append("")
    with open(OUT_MODEL, "w", encoding="utf-8") as fp:
        fp.write("\n".join(L))
    return len(tables)


def write_report(inv, domains, existing, new, skipped, mapped):
    today = datetime.date.today().isoformat()
    L = ["# 数据库差距分析（对照《航道养护尺度动态服务数据库设计说明书》）", "",
         "- 生成日期：%s" % today,
         "- 设计书：16 个域、%d 张表" % sum(v["declared"] for v in inv.values()),
         "- 现有库：%d 张表" % len(existing),
         "- 本次新增：%d 张表（tools/model_d.py，已并入 DDL/实体/通用 CRUD）" % len(new),
         "- 已由现有表承担、未重复建表：%d 张" % len(mapped),
         "", "## 一、分域对照", "", "| 域 | 设计书 | 已有对应 | 本次新增 | 备注 |", "|---|---|---|---|---|"]
    for d in domains:
        name = d["name"]
        decl = inv.get(name, {}).get("declared", len(d["tables"]))
        have = [t["key"] for t in d["tables"] if t["key"] in mapped or t["key"] in existing]
        add = [t for t in new if t["group"] == name]
        L.append("| %s | %d | %d | %d | |" % (name, decl, len(have), len(add)))
    L.append("| 合计 | %d | %d | %d | |" % (sum(v["declared"] for v in inv.values()), len(mapped), len(new)))
    L += ["", "## 二、设计书表 → 现有表 映射", "", "| 设计书表 | 现有表 |", "|---|---|"]
    for k, v in sorted(mapped.items()):
        L.append("| \x60%s\x60 | \x60%s\x60 |" % (k, v))
    L += ["", "## 三、本次新增表清单", ""]
    by = {}
    for t in new:
        by.setdefault(t["group"], []).append(t)
    for g, items in by.items():
        L.append("### %s（%d 张）" % (g, len(items)))
        L.append("")
        L.append("| 表名 | 中文名 | 字段数 | api |")
        L.append("|---|---|---|---|")
        for t in items:
            L.append("| \x60%s\x60 | %s | %d | \x60%s\x60 |" % (t["key"], t["cn"], len(t["fields"]), t["api"]))
        L.append("")
    L += ["## 四、现有核心表字段差异（设计书有、现有未建）", ""]
    doc_fields = {}
    for d in domains:
        for t in d["tables"]:
            doc_fields[t["key"]] = t["fields"]
    for k, v in sorted(mapped.items()):
        cur = existing.get(v)
        if not cur:
            continue
        cur_cols = {f["c"] for f in cur["fields"]}
        miss = [f for f in doc_fields.get(k, []) if f["c"] not in cur_cols and not f["pk"]]
        if miss:
            L.append("### \x60%s\x60 → \x60%s\x60（缺 %d 列）" % (k, v, len(miss)))
            L.append("")
            L.append("| 设计书字段 | 说明 | 建议类型 |")
            L.append("|---|---|---|")
            for f in miss:
                L.append("| \x60%s\x60 | %s | %s |" % (f["c"], f["l"], f["t"]))
            L.append("")
    L += ["## 五、说明", "",
          "- 新增表只做数据库层补齐：DDL、Java 实体/Mapper/Service/Controller、通用分页接口，未配种子数据与菜单页面。",
          "- 表注释与字段注释来自设计书原文，部分枚举字段的注释是枚举清单。",
          "- 现有表字段差异仅列清单，未自动改动现有模型（避免与已有页面/种子冲突）。",
          ""]
    with open(OUT_REPORT, "w", encoding="utf-8") as fp:
        fp.write("\n".join(L))


def main():
    inv, domains = parse_doc(DOC)
    total = sum(len(d["tables"]) for d in domains)
    existing, new, skipped, mapped = build(inv, domains)
    if len(new) < 100:
        print("ABORT: parsed too few tables: %d" % len(new))
        return 1
    n = write_model(new)
    write_report(inv, domains, existing, new, skipped, mapped)
    print("doc_tables=%d new_tables=%d mapped=%d skipped=%d" % (total, n, len(mapped), len(skipped)))
    for d in domains:
        print("  %-16s doc=%-3d new=%d" % (d["name"], inv.get(d["name"], {}).get("declared", len(d["tables"])),
                                          len([t for t in new if t["group"] == d["name"]])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
