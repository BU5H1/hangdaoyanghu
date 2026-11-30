"""静态校验 db/data.sql 的字面量类型与模型定义是否一致（防止 number/字符串错位导致 H2/MySQL 建库失败）。"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import model as M

HERE = os.path.dirname(os.path.abspath(__file__))
DB = os.path.join(os.path.dirname(HERE), "db", "data.sql")

FIELDS = {}
for m in M.MODULES:
    FIELDS[m["key"]] = {f["c"]: f for f in m["fields"] if f["c"] != "update_time2"}

STMT = re.compile(r"^INSERT INTO `([a-z_0-9]+)` \(([^)]*)\) VALUES \((.*)\);$", re.S)


def split_values(s):
    out, cur, quote = [], [], None
    i = 0
    while i < len(s):
        ch = s[i]
        if quote:
            if ch == "\\" and i + 1 < len(s):
                cur.append(s[i:i + 2]); i += 2; continue
            if ch == quote:
                if i + 1 < len(s) and s[i + 1] == quote:
                    cur.append(ch + ch); i += 2; continue
                quote = None
            cur.append(ch)
        elif ch in ("'", '"'):
            quote = ch
            cur.append(ch)
        elif ch == ",":
            out.append("".join(cur).strip()); cur = []
        else:
            cur.append(ch)
        i += 1
    out.append("".join(cur).strip())
    return out


def main():
    problems = []
    with open(DB, encoding="utf-8") as fp:
        raw = fp.read()
    for stmt in [x.strip() for x in raw.split(";") if x.strip().startswith("INSERT")]:
        stmt = stmt + ";"
        mo = STMT.match(stmt)
        if not mo:
            problems.append(("PARSE", stmt[:120]))
            continue
        table, cols, vals = mo.group(1), mo.group(2), mo.group(3)
        fields = FIELDS.get(table)
        if not fields:
            problems.append(("NO_TABLE", table))
            continue
        col_names = [c.strip().strip("`") for c in cols.split(",")]
        value_list = split_values(vals)
        if len(col_names) != len(value_list):
            problems.append(("COUNT", table, len(col_names), len(value_list)))
            continue
        for name, val in zip(col_names, value_list):
            if name in ("create_time", "update_time", "del_flag"):
                continue
            f = fields.get(name)
            if f is None:
                problems.append(("NO_COL", table, name))
                continue
            t = f["t"]
            is_null = val.upper() == "NULL"
            quoted = val.startswith("'")
            if is_null:
                continue
            if t in ("int", "long"):
                if quoted or not re.fullmatch(r"-?[0-9]+", val):
                    problems.append(("NUM", table, name, t, val[:60]))
            elif t.startswith("dec:"):
                if quoted or not re.fullmatch(r"-?[0-9]+(\.[0-9]+)?", val):
                    problems.append(("DEC", table, name, val[:60]))
            elif t in ("date", "datetime"):
                if not quoted or not re.match(r"^'[0-9]{4}-[0-9]{2}-[0-9]{2}", val):
                    problems.append(("DATE", table, name, val[:60]))
            elif t.startswith("str:"):
                if not quoted:
                    problems.append(("STR", table, name, val[:60]))
    for p in problems:
        print(p)
    print("problems=%d" % len(problems))
    return 0 if not problems else 1


if __name__ == "__main__":
    sys.exit(main())
