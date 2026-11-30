
# -*- coding: utf-8 -*-
"""代码生成器：由 model.py 生成 MySQL DDL、H2 DDL、Java CRUD 骨架、前端页面配置。"""
import os, sys, json, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import model as M

OUT_DB = os.path.join(ROOT, "db")
OUT_JAVA = os.path.join(ROOT, "backend", "src", "main", "java", "com", "jsshyh", "maintenance")
OUT_WEB = os.path.join(ROOT, "frontend", "src", "config")

PKG = "com.jsshyh.maintenance"
AUDIT = [
    ("id", "bigint", "主键"),
    ("create_time", "datetime", "创建时间"),
    ("update_time", "datetime", "更新时间"),
    ("del_flag", "tinyint", "删除标记"),
]


def camel(c):
    parts = c.split("_")
    return parts[0] + "".join(p[:1].upper() + p[1:] for p in parts[1:])


def pascal(s):
    return "".join(p[:1].upper() + p[1:] for p in s.split("_"))


def skip_field(f):
    return f["c"] == "update_time2"


def sql_type(t):
    if t.startswith("str:"):
        return "varchar(%s)" % t.split(":")[1]
    if t == "int":
        return "int"
    if t == "long":
        return "bigint"
    if t.startswith("dec:"):
        return "decimal(%s)" % t.split(":")[1]
    if t == "date":
        return "date"
    if t == "datetime":
        return "datetime"
    if t == "text":
        return "text"
    raise ValueError(t)


JAVA_IMPORTS = {
    "String": None, "Integer": None, "Long": None,
    "BigDecimal": "java.math.BigDecimal",
    "LocalDate": "java.time.LocalDate",
    "LocalDateTime": "java.time.LocalDateTime",
}


def java_type(t):
    if t.startswith("str:") or t == "text":
        return "String"
    if t == "int":
        return "Integer"
    if t == "long":
        return "Long"
    if t.startswith("dec:"):
        return "BigDecimal"
    if t == "date":
        return "LocalDate"
    if t == "datetime":
        return "LocalDateTime"
    raise ValueError(t)


def pkg_of(mod):
    return mod["api"].split("/")[0]


# ---------------- DDL ----------------
def gen_schema():
    out = []
    out.append("-- 琼州海峡航道养护 数据库脚本 (MySQL 8)")
    out.append("-- 由 tools/gen.py 从 tools/model*.py 生成，请勿手工修改")
    out.append("SET NAMES utf8mb4;")
    out.append("SET FOREIGN_KEY_CHECKS = 0;")
    out.append("")
    for mod in M.MODULES:
        t = mod["key"]
        cols = ["  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键'"]
        for f in mod["fields"]:
            if skip_field(f):
                continue
            null = "NOT NULL" if f.get("req") else "NULL"
            dv = ""
            if f["t"] in ("int", "long") and not f.get("req"):
                dv = " DEFAULT 0"
            cols.append("  `%s` %s %s%s COMMENT '%s'" % (f["c"], sql_type(f["t"]), null, dv, f["l"]))
        cols.append("  `create_time` datetime NULL COMMENT '创建时间'")
        cols.append("  `update_time` datetime NULL COMMENT '更新时间'")
        cols.append("  `del_flag` tinyint NOT NULL DEFAULT 0 COMMENT '删除标记'")
        cols.append("  PRIMARY KEY (`id`)")
        for f in mod["fields"]:
            if f["c"] in ("unit_id", "plan_id", "project_id", "spare_id", "lib_id", "terminal_id"):
                cols.append("  KEY `idx_%s` (`%s`)" % (f["c"], f["c"]))
        out.append("DROP TABLE IF EXISTS `%s`;" % t)
        out.append("CREATE TABLE `%s` (\n%s\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='%s';" % (t, ",\n".join(cols), mod["cn"]))
        out.append("")
    out.append("SET FOREIGN_KEY_CHECKS = 1;")
    return "\n".join(out)


def gen_schema_h2():
    sql = gen_schema()
    sql = sql.replace("ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ", "")
    sql = re.sub(r"\s*COMMENT '[^']*'", "", sql)
    sql = sql.replace("SET NAMES utf8mb4;", "").replace("SET FOREIGN_KEY_CHECKS = 0;", "").replace("SET FOREIGN_KEY_CHECKS = 1;", "")
    # H2 的索引名在 schema 内全局唯一，MySQL 的 KEY idx_xxx 内联索引会互相冲突，dev 库直接去掉
    kept = [ln for ln in sql.splitlines() if not ln.strip().startswith("KEY `idx_")]
    sql = "\n".join(kept)
    sql = sql.replace(",\n)", "\n)")
    sql = re.sub(r"COMMENT='[^']*'", "", sql)
    return sql


# ---------------- Java ----------------
ENTITY = """package __PKG__.module.__MODPKG__.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
__IMPORTS__
/**
 * __CN__
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("__TABLE__")
public class __CLASS__ extends BaseEntity {
__FIELDS__}
"""

MAPPER = """package __PKG__.module.__MODPKG__.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import __PKG__.module.__MODPKG__.entity.__CLASS__;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface __CLASS__Mapper extends BaseMapper<__CLASS__> {
}
"""

SERVICE = """package __PKG__.module.__MODPKG__.service;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import __PKG__.module.__MODPKG__.entity.__CLASS__;
import __PKG__.module.__MODPKG__.mapper.__CLASS__Mapper;
import org.springframework.stereotype.Service;

@Service
public class __CLASS__Service extends ServiceImpl<__CLASS__Mapper, __CLASS__> {
}
"""

CONTROLLER = """package __PKG__.module.__MODPKG__.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import __PKG__.module.__MODPKG__.entity.__CLASS__;
import __PKG__.module.__MODPKG__.service.__CLASS__Service;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * __CN__
 */
@RestController
@RequestMapping("/api/__API__")
public class __CLASS__Controller extends BaseCrudController<__CLASS__> {

    private final __CLASS__Service service;

    public __CLASS__Controller(__CLASS__Service service) {
        this.service = service;
    }

    @Override
    protected IService<__CLASS__> svc() {
        return service;
    }
}
"""


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as fp:
        fp.write(text)


def gen_java():
    count = 0
    for mod in M.MODULES:
        cls = pascal(mod["key"])
        mp = pkg_of(mod)
        base = os.path.join(OUT_JAVA, "module", mp)
        fields, imports = [], set()
        for f in mod["fields"]:
            if skip_field(f):
                continue
            jt = java_type(f["t"])
            if JAVA_IMPORTS.get(jt):
                imports.add(JAVA_IMPORTS[jt])
            fields.append("    /** %s */\n    private %s %s;\n\n" % (f["l"], jt, camel(f["c"])))
        imp = ""
        if imports:
            imp = "\n".join("import %s;" % i for i in sorted(imports)) + "\n"
        ent = (ENTITY.replace("__PKG__", PKG).replace("__MODPKG__", mp)
               .replace("__TABLE__", mod["key"]).replace("__CLASS__", cls)
               .replace("__CN__", mod["cn"]).replace("__IMPORTS__", imp)
               .replace("__FIELDS__", "".join(fields)))
        write(os.path.join(base, "entity", cls + ".java"), ent)
        write(os.path.join(base, "mapper", cls + "Mapper.java"),
              MAPPER.replace("__PKG__", PKG).replace("__MODPKG__", mp).replace("__CLASS__", cls))
        write(os.path.join(base, "service", cls + "Service.java"),
              SERVICE.replace("__PKG__", PKG).replace("__MODPKG__", mp).replace("__CLASS__", cls))
        write(os.path.join(base, "controller", cls + "Controller.java"),
              CONTROLLER.replace("__PKG__", PKG).replace("__MODPKG__", mp)
              .replace("__CLASS__", cls).replace("__API__", mod["api"]).replace("__CN__", mod["cn"]))
        count += 4
    return count


# ---------------- 前端页面配置 ----------------
def gen_web_config():
    mods = []
    for mod in M.MODULES:
        if pkg_of(mod) == "sys":
            continue
        cols = []
        used = set()
        for c in mod.get("list_cols", []):
            f = next((x for x in mod["fields"] if x["c"] == c), None)
            if not f:
                continue
            used.add(c)
            item = {"prop": camel(c), "label": f["l"]}
            if f.get("dict"):
                item["dict"] = f["dict"]
            if f["t"] == "datetime":
                item["width"] = 160
            if f["t"] in ("text",):
                item["width"] = 220
            if f.get("w"):
                item["width"] = f["w"]
            cols.append(item)
        for f in mod["fields"]:
            if f.get("list") and f["c"] not in used:
                used.add(f["c"])
                item = {"prop": camel(f["c"]), "label": f["l"]}
                if f.get("dict"):
                    item["dict"] = f["dict"]
                cols.append(item)
        filters = []
        for (c, kind, label) in mod.get("search", []):
            f = next((x for x in mod["fields"] if x["c"] == c), None)
            item = {"prop": camel(c), "label": label, "mode": kind}
            if f and f.get("dict"):
                item["dict"] = f["dict"]
                item["type"] = "select"
            elif f and f["t"] in ("date", "datetime"):
                item["type"] = "date"
            else:
                item["type"] = "input"
            filters.append(item)
        hidden = set(mod.get("hidden_form", []))
        form = []
        for f in mod["fields"]:
            if f["c"] in hidden or skip_field(f):
                continue
            item = {"prop": camel(f["c"]), "label": f["l"], "required": bool(f.get("req"))}
            if f.get("dict"):
                item["dict"] = f["dict"]
                item["type"] = "select"
            elif f["t"] in ("date", "datetime"):
                item["type"] = "date"
            elif f["t"] in ("text",):
                item["type"] = "textarea"
            elif f["t"] in ("int", "long", "dec:"):
                item["type"] = "number"
            elif f["t"].startswith("dec:"):
                item["type"] = "number"
            elif f["t"] in ("int", "long"):
                item["type"] = "number"
            else:
                item["type"] = "input"
            form.append(item)
        mods.append({
            "key": mod["key"],
            "cn": mod["cn"],
            "group": mod["group"],
            "api": mod["api"],
            "columns": cols,
            "filters": filters,
            "form": form,
        })
    text = "// 由 tools/gen.py 根据 tools/model*.py 生成，请勿手工修改\n"
    text += "export const modules = " + json.dumps(mods, ensure_ascii=False, indent=2) + "\n\n"
    text += """export const dicts = """ + json.dumps(M.DICTS, ensure_ascii=False, indent=2) + "\n\n"
    text += """export const groups = """ + json.dumps(M.GROUP_ORDER, ensure_ascii=False, indent=2) + "\n\n"
    text += """const moduleMap = Object.fromEntries(modules.map(m => [m.key, m]))

export function getModule(key) {
  return moduleMap[key]
}
"""
    return text


def main():
    os.makedirs(OUT_DB, exist_ok=True)
    write(os.path.join(OUT_DB, "schema.sql"), gen_schema())
    write(os.path.join(OUT_DB, "schema-h2.sql"), gen_schema_h2())
    n = gen_java()
    write(os.path.join(OUT_WEB, "modules.js"), gen_web_config())
    print("tables=%d java_files=%d" % (len(M.MODULES), n))


if __name__ == "__main__":
    main()
