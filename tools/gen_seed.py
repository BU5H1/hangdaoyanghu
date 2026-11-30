
# -*- coding: utf-8 -*-
"""演示数据生成：由模型定义 + 示例词库生成 db/data.sql。"""
import os, sys, json, hashlib, datetime, math

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import model as M

OUT_DB = os.path.join(ROOT, "db")
RES = os.path.join(ROOT, "backend", "src", "main", "resources", "db")

UNITS = [
    ("琼州海峡航道养护中心", "省级"),
    ("海口市航道养护中心", "海口"),
    ("澄迈县航道养护中心", "澄迈"),
    ("临高县航道养护中心", "临高"),
    ("儋州市航道养护中心", "儋州"),
    ("昌江黎族自治县航道养护中心", "昌江"),
    ("东方市航道养护中心", "东方"),
    ("乐东黎族自治县航道养护中心", "乐东"),
    ("三亚市航道养护中心", "三亚"),
    ("文昌市航道养护中心", "文昌"),
    ("琼海市航道养护中心", "琼海"),
    ("徐闻县航道养护中心", "徐闻"),
    ("雷州市航道养护中心", "雷州"),
    ("海安航道养护中心", "海安"),
]
CITY_UNIT = {c: u for u, c in UNITS}

from channels_data import CHANNELS, CITY_NO, CITY_DISTRICTS, CITY_LL, STARTS, ENDS

BEACON_NAMES = ["侧面标", "方位标", "危险标", "桥涵标", "专用标", "安全水域标", "鸣笛标", "信号标"]
BEACON_KIND = ["视觉航标", "视觉航标", "视觉航标", "视觉航标", "专用标", "安全水域标", "音响航标", "无线电航标"]

LOCKS = [
    ("南港船闸管理区", "海口", "双线船闸", 28.0, 300, 26, 4),
    ("新海船闸管理区", "海口", "双线船闸", 28.0, 300, 26, 4),
    ("秀英船闸管理区", "海口", "单线船闸", 24.0, 260, 23, 3),
    ("马村船闸管理区", "澄迈", "双线船闸", 28.0, 300, 26, 3),
    ("洋浦船闸管理区", "儋州", "双线船闸", 28.0, 300, 26, 4),
    ("八所船闸管理区", "东方", "单线船闸", 24.0, 260, 23, 3),
    ("海安船闸管理区", "徐闻", "双线船闸", 28.0, 300, 26, 4),
    ("粤海船闸管理区", "雷州", "双线船闸", 28.0, 300, 26, 3),
]

PROJECTS = [
    ("2025年度专项养护项目库", "琼州海峡主航道拓宽疏浚工程", 2025, "Y", "航道工程", "改建", "海口", 12600.0, 11820.5, 8360.2, "2", "1"),
    ("2025年度专项养护项目库", "洋浦港航道整治二期工程", 2025, "N", "航道工程", "新建", "儋州", 7400.0, 6980.0, 4200.0, "1", "1"),
    ("2025年度专项养护项目库", "海口湾航道疏浚工程", 2025, "N", "养护工程", "养护", "海口", 3260.0, 3140.8, 2100.6, "2", "1"),
    ("2025年度专项养护项目库", "八所港护岸修复工程", 2025, "N", "养护工程", "维修", "东方", 2830.0, 2760.2, 1580.0, "1", "1"),
    ("2025年度专项养护项目库", "新海港航标改造工程", 2025, "N", "航标工程", "改建", "海口", 1160.0, 1118.6, 820.0, "2", "2"),
    ("2025年度专项养护项目库", "徐闻海安港航道疏浚工程", 2025, "N", "养护工程", "养护", "徐闻", 1920.0, 1865.0, 1060.0, "1", "1"),
    ("2024年度专项养护项目库", "南渡江口航道维护工程", 2024, "N", "养护工程", "养护", "海口", 980.0, 945.3, 945.3, "3", "3"),
    ("2024年度专项养护项目库", "马村港航道护岸工程", 2024, "N", "航道工程", "新建", "澄迈", 4120.0, 3980.7, 3980.7, "3", "3"),
    ("2024年度专项养护项目库", "清澜港航道养护工程", 2024, "N", "养护工程", "养护", "文昌", 1560.0, 1508.4, 1508.4, "3", "3"),
    ("2024年度专项养护项目库", "博鳌航道清淤工程", 2024, "N", "养护工程", "养护", "琼海", 845.0, 812.6, 812.6, "3", "3"),
    ("2024年度专项养护项目库", "临高角航标新建工程", 2024, "N", "航标工程", "新建", "临高", 620.0, 598.2, 598.2, "3", "3"),
    ("2023年度专项养护项目库", "昌化江口航道养护工程", 2023, "N", "养护工程", "养护", "昌江", 1440.0, 1388.5, 1388.5, "3", "3"),
    ("2023年度专项养护项目库", "莺歌海航道护岸加固工程", 2023, "N", "航道工程", "维修", "乐东", 2180.0, 2102.4, 2102.4, "3", "3"),
    ("2023年度专项养护项目库", "三亚湾航道疏浚工程", 2023, "N", "养护工程", "养护", "三亚", 760.0, 741.0, 741.0, "3", "3"),
]

ROUTINE = [
    ("琼州海峡主航道日常养护项目", "海口", 2025, 980.0, "2"),
    ("海口湾航道巡查养护项目", "海口", 2025, 620.0, "1"),
    ("洋浦港航标维护项目", "儋州", 2025, 360.0, "2"),
    ("八所港护岸养护项目", "东方", 2025, 440.0, "1"),
    ("海安港清障打捞项目", "徐闻", 2025, 510.0, "2"),
    ("清澜港扫床养护项目", "文昌", 2025, 390.0, "0"),
    ("三亚湾航道巡查养护项目", "三亚", 2024, 280.0, "3"),
    ("博鳌航道航标养护项目", "琼海", 2024, 240.0, "3"),
    ("马村港护岸养护项目", "澄迈", 2024, 360.0, "3"),
    ("莺歌海航道清淤养护项目", "乐东", 2024, 480.0, "3"),
]

PATROLS = [
    ("琼州海峡主航道月度巡查", "海口", "航道巡查", 2025, "2025-09-01", "2025-09-30", "2"),
    ("海口湾航道月度巡查", "海口", "航道巡查", 2025, "2025-09-01", "2025-09-30", "2"),
    ("洋浦港航标巡查", "儋州", "航标巡查", 2025, "2025-09-05", "2025-09-25", "2"),
    ("八所港综合巡查", "东方", "综合巡查", 2025, "2025-09-01", "2025-09-30", "1"),
    ("海安港船舶巡查", "徐闻", "船舶巡查", 2025, "2025-09-01", "2025-09-28", "1"),
    ("清澜港航道巡查", "文昌", "航道巡查", 2025, "2025-08-01", "2025-08-31", "2"),
    ("三亚湾航标巡查", "三亚", "航标巡查", 2025, "2025-08-01", "2025-08-31", "2"),
    ("马村港综合巡查", "澄迈", "综合巡查", 2025, "2025-08-01", "2025-08-31", "3"),
    ("博鳌航道巡查", "琼海", "航道巡查", 2025, "2025-07-01", "2025-07-31", "2"),
    ("莺歌海船舶巡查", "乐东", "船舶巡查", 2025, "2025-07-01", "2025-07-31", "2"),
]

DOCS = [
    ("琼州海峡航道养护管理办法（试行）", "琼交航〔2023〕45号", "管理办法", "海南省交通运输厅", "2023-05-18", 286),
    ("琼州海峡航道养护技术指南", "琼交航〔2022〕112号", "技术指南", "海南省交通运输厅", "2022-11-06", 512),
    ("内河航标养护技术规范", "JTS 218-2021", "规范标准", "交通运输部", "2021-09-01", 733),
    ("航道养护工程质量检验评定标准", "JTS 257-2020", "规范标准", "交通运输部", "2020-06-15", 401),
    ("琼州海峡船闸养护管理规定", "琼交航〔2024〕08号", "管理办法", "海南省交通运输厅", "2024-02-20", 174),
    ("琼州海峡智慧航道建设技术指引", "琼交航〔2024〕36号", "技术指南", "海南省交通运输厅", "2024-07-11", 233),
    ("琼州海峡航道养护资金管理办法", "琼财建〔2023〕77号", "管理办法", "海南省财政厅", "2023-08-30", 158),
    ("内河航道维护尺度确定方法", "JTS 181-2019", "规范标准", "交通运输部", "2019-03-22", 366),
    ("琼州海峡客滚运输航道保障方案", "琼交航〔2024〕52号", "技术指南", "海南省交通运输厅", "2024-10-09", 198),
    ("航道整治建筑物养护技术规程", "JTS 320-2022", "规范标准", "交通运输部", "2022-04-18", 142),
]

MODELS = [
    ("左侧面标（锥形）", "视觉航标", "GB 5863-2018", "Φ1.2m 锥形", "玻璃钢"),
    ("右侧面标（罐形）", "视觉航标", "GB 5863-2018", "Φ1.2m 罐形", "玻璃钢"),
    ("东方位标", "视觉航标", "GB 5863-2018", "上下锥形", "钢质"),
    ("西方位标", "视觉航标", "GB 5863-2018", "上下罐形", "钢质"),
    ("南方位标", "视觉航标", "GB 5863-2018", "上锥下罐", "钢质"),
    ("北方位标", "视觉航标", "GB 5863-2018", "上罐下锥", "钢质"),
    ("孤立危险标", "视觉航标", "GB 5863-2018", "红黑相间", "钢质"),
    ("安全水域标", "视觉航标", "GB 5863-2018", "红白相间", "钢质"),
    ("桥涵标", "视觉航标", "GB 5863-2018", "菱形", "铝合金"),
    ("鸣笛标", "音响航标", "GB 5863-2018", "圆形", "钢质"),
    ("通行信号标", "视觉航标", "GB 5863-2018", "方形", "钢质"),
    ("专用标（黄）", "专用标", "GB 5863-2018", "×形", "钢质"),
]

SPARES = [
    ("LED 航标灯器", "灯具", "HD-200 型", 128, "台", 20),
    ("太阳能电池板", "航标器材", "100W 单晶硅", 86, "块", 15),
    ("蓄电池", "航标器材", "12V 100Ah", 64, "只", 12),
    ("航标蓄电池箱", "航标器材", "600×400×300", 42, "只", 8),
    ("护岸块石", "护岸材料", "300-500mm", 480, "吨", 50),
    ("土工布", "护岸材料", "400g/㎡", 260, "卷", 30),
    ("抢修发电机", "抢修工具", "5kW 汽油", 12, "台", 2),
    ("潜水泵", "抢修工具", "3kW", 18, "台", 3),
    ("应急照明灯", "抢修工具", "LED 投光", 35, "套", 5),
    ("钢丝绳", "抢修工具", "Φ16", 220, "米", 40),
]

TECHS = [
    ("2025年度航道养护技术核查表（海口）", "海口", 2025, "1", 92.5),
    ("2025年度航道养护技术核查表（三亚）", "三亚", 2025, "1", 94.0),
    ("2025年度航道养护技术核查表（儋州）", "儋州", 2025, "1", 90.5),
    ("2025年度船闸养护技术核查表（徐闻）", "徐闻", 2025, "0", 0),
    ("2025年度航标养护技术核查表（文昌）", "文昌", 2025, "2", 88.0),
    ("2024年度航道养护技术核查表（澄迈）", "澄迈", 2024, "2", 91.0),
    ("2024年度航道养护技术核查表（东方）", "东方", 2024, "2", 89.5),
    ("2024年度航道养护技术核查表（琼海）", "琼海", 2024, "2", 93.0),
    ("2024年度航道养护技术核查表（临高）", "临高", 2024, "1", 87.5),
    ("2024年度航道养护技术核查表（乐东）", "乐东", 2024, "1", 90.0),
]


def md5(s):
    return hashlib.md5(s.encode("utf-8")).hexdigest()


def q(v):
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "1" if v else "0"
    if isinstance(v, (int, float)):
        return str(v)
    return "'" + str(v).replace("\\", "\\\\").replace("'", "''") + "'"


def d(i, month_shift=0):
    base = datetime.date(2025, 9, 1) - datetime.timedelta(days=i * 7 + month_shift * 30)
    return base.isoformat()


def dt(i, hour=9):
    base = datetime.datetime(2025, 9, 1, hour, 30, 0) - datetime.timedelta(days=i * 5)
    return base.strftime("%Y-%m-%d %H:%M:%S")


# 船舶智能机务管理的业务数据贴近「当前」时点（与船舶定位种子的 base_now 一致）
MRO_NOW_DATE = datetime.date(2026, 11, 26)
MRO_NOW = datetime.datetime(2026, 11, 26, 16, 30, 0)


def md(i):
    """距 2026-11-26 往前 i 天的日期"""
    return (MRO_NOW_DATE - datetime.timedelta(days=i)).isoformat()


def mdt(i, hour=9, minute=20):
    """距 2026-11-26 16:30 往前 i 天的时间"""
    base = MRO_NOW - datetime.timedelta(days=i)
    return base.replace(hour=hour, minute=minute, second=0).strftime("%Y-%m-%d %H:%M:%S")


class T:
    # 这些表的 create_time 由种子显式给出（动态数据按采集时间排序），
    # 其余表沿用 fill() 的自动时间，保持既有数据不变。
    KEEP_AUDIT = ("shp_position_terminal", "shp_realtime_status", "shp_track",
                  "shp_geofence", "shp_geofence_alarm")

    def __init__(self, mod):
        self.mod = mod
        self.cols = [f["c"] for f in mod["fields"] if f["c"] != "update_time2"]
        self.rows = []

    def add(self, **kw):
        row = {}
        for f in self.mod["fields"]:
            c = f["c"]
            if c == "update_time2":
                continue
            if c in kw:
                row[c] = kw[c]
        if self.mod["key"] in self.KEEP_AUDIT:
            for k in ("create_time", "update_time"):
                if k in kw:
                    row[k] = kw[k]
        self.rows.append(row)
        return len(self.rows)

    def fill(self, i, row):
        for f in self.mod["fields"]:
            c, l, t = f["c"], f["l"], f["t"]
            if c == "update_time2" or c in row:
                continue
            row[c] = self.guess(f, i)
        row["create_time"] = row.get("create_time") or dt(i + 1)
        row["update_time"] = row.get("update_time") or row["create_time"]
        return row

    def guess(self, f, i):
        c, l, t = f["c"], f["l"], f["t"]
        if t == "int":
            return (i % 5) + 1
        if t == "long" or c.endswith("_id"):
            return (i % 20) + 1
        opts = M.DICTS.get(f.get("dict") or "", [])
        if opts:
            return opts[i % len(opts)][0]
        if "单位" in l or "部门" in l:
            return UNITS[i % len(UNITS)][0]
        if "航道" in l and ("名称" in l or "区段" in l):
            return CHANNELS[i % len(CHANNELS)][0]
        if l.endswith("名称") or l.endswith("标题") or "计划名称" in l:
            return "%s%d" % (self.mod["cn"], i + 1)
        if t == "date":
            return d(i)
        if t == "datetime":
            return dt(i)
        if t == "text":
            return "%s：按年度养护计划组织实施，落实养护责任，保障航道通航条件。" % self.mod["cn"]
        if t == "int":
            return (i % 5) + 1
        if t == "long":
            return i + 1
        if t.startswith("dec:"):
            return round(10 + i * 3.5, 2)
        if t.startswith("str:"):
            if "编码" in l or "编号" in l or "序列号" in l:
                return "%s%04d" % ("JS", i + 1)
            if "电话" in l or "手机" in l:
                return "138%08d" % (10000000 + i)
            return "%s%d" % (l[:2], i + 1)
        return None

    def sql(self):
        out = []
        for i, row in enumerate(self.rows):
            row = self.fill(i, row)
            cols = list(row.keys())
            vals = ", ".join(q(row[c]) for c in cols)
            out.append("INSERT INTO \`%s\` (%s) VALUES (%s);" % (
                self.mod["key"], ", ".join("\`%s\`" % c for c in cols), vals))
        return "\n".join(out)


def build():
    mods = {m["key"]: m for m in M.MODULES}
    ts = {k: T(m) for k, m in mods.items()}
    stmts = []

    # 系统
    su = ts["sys_user"]
    users = [("admin", "管理员", "中心管理员", "省级", "0"),
             ("haikou", "海口养护", "陈海生", "海口", "0"),
             ("sanya", "三亚养护", "林志远", "三亚", "0"),
             ("yangpu", "洋浦养护", "王德发", "儋州", "0"),
             ("xuwen", "徐闻养护", "李振华", "徐闻", "0")]
    for i, (u, nick, real, city, status) in enumerate(users):
        unit = CITY_UNIT.get(city, UNITS[0][0])
        su.add(username=u, password=md5("admin123"), nick_name=nick, real_name=real,
               dept_id=i + 2, dept_name=unit, phone="1380000%04d" % (1000 + i),
               email=u + "@qzhd.cn", status=status, remark="演示账号",
               create_time=dt(i, 8), update_time=dt(i, 8))
    for i, (name, key) in enumerate([("超级管理员", "admin"), ("省级管理员", "province"),
                                     ("市级管理员", "city"), ("养护单位用户", "unit"),
                                     ("巡查人员", "patrol")]):
        ts["sys_role"].add(role_name=name, role_key=key, sort=i + 1, status="0",
                           remark="演示角色", create_time=dt(i), update_time=dt(i))
    for i, (unit, short) in enumerate(UNITS):
        ts["sys_dept"].add(parent_id=0 if i == 0 else 1, dept_name=unit,
                           ancestors="0" if i == 0 else "0,1", sort=i + 1,
                           leader="负责人%d" % (i + 1), phone="0898-6666%04d" % (1000 + i),
                           level_type="province" if i == 0 else "city", status="0",
                           create_time=dt(i), update_time=dt(i))
    for i, (t, cn) in enumerate([(k, k) for k in M.DICTS.keys()]):
        ts["sys_dict_type"].add(dict_name=cn, dict_type=t, status="0", remark="系统字典",
                                create_time=dt(0), update_time=dt(0))
        for j, (v, lab) in enumerate(M.DICTS[t]):
            ts["sys_dict_data"].add(dict_type=t, dict_label=lab, dict_value=v, sort=j + 1,
                                    status="0", create_time=dt(0), update_time=dt(0))
    for i in range(4):
        ts["sys_file"].add(file_name="养护资料%d.pdf" % (i + 1), original_name="附件%d.pdf" % (i + 1),
                           file_path="/upload/2025/%02d/file%d.pdf" % (i + 1, i + 1),
                           file_size=1024 * (120 + i * 40), file_type="pdf",
                           biz_type="kb_doc", biz_id=i + 1, upload_by="admin",
                           create_time=dt(i), update_time=dt(i))

    # 基础数据
    for i, (name, code, ctype, lnow, lplan, mileage, width, bwidth, depth, city) in enumerate(CHANNELS):
        ts["biz_channel"].add(unit_id=i % 14 + 2, unit_name=CITY_UNIT[city],
                              city_unit=CITY_UNIT[city],
                              county_unit="%s航道管理站" % CITY_DISTRICTS[city][i % len(CITY_DISTRICTS[city])],
                              name=name, code=code,
                              channel_type=ctype, level_now=lnow, level_plan=lplan,
                              total_mileage=mileage, surface_width=width, bottom_width=bwidth,
                              min_nav_water_level=depth, max_nav_water_level=round(depth + 4.5, 2),
                              start_point=STARTS[i % len(STARTS)],
                              end_point=ENDS[(i * 7 + 3) % len(ENDS)],
                              cross_province="Y" if i % 19 == 3 else "N",
                              lng=round(CITY_LL[city][0] + (i % 7) * 0.012, 6),
                              lat=round(CITY_LL[city][1] + ((i * 3) % 7) * 0.009, 6),
                              through_cities=city, maintain_unit=CITY_UNIT[city], status="0",
                              create_time=dt(i), update_time=dt(i))
    bclasses = ["航行标志"] * 8 + ["信号标志", "警示标志", "专用标志", "虚拟航标"]
    btype_map = {
        "航行标志": ["侧面标", "方位标", "危险标", "安全水域标", "桥涵标"],
        "信号标志": ["通行信号标", "鸣笛标"],
        "警示标志": ["警示标", "横流标"],
        "专用标志": ["专用标"],
        "虚拟航标": ["虚拟标"],
    }
    bprefix = ["海口湾", "秀英", "新海", "南港", "马村", "盈滨", "临高角", "洋浦", "白马井", "昌化江口",
               "八所", "莺歌海", "三亚湾", "崖州湾", "清澜", "博鳌", "海安", "粤海"]
    BLL = {
        "海口湾": (110.280, 20.050), "秀英": (110.300, 20.020), "新海": (110.190, 20.070),
        "南港": (110.140, 20.080), "马村": (110.030, 19.990), "盈滨": (110.160, 20.000),
        "临高角": (109.750, 19.980), "洋浦": (109.200, 19.720), "白马井": (109.220, 19.700),
        "昌化江口": (108.700, 19.350), "八所": (108.630, 19.100), "莺歌海": (108.700, 18.520),
        "三亚湾": (109.450, 18.280), "崖州湾": (109.150, 18.350), "清澜": (110.800, 19.550),
        "博鳌": (110.580, 19.150), "海安": (110.200, 20.240), "粤海": (110.170, 20.220),
    }
    bsections = ["秀英港-海口湾", "新海港-南港", "马村港-盈滨半岛", "临高角-调楼港", "洋浦港-白马井",
                 "昌化江口-棋子湾", "八所港-鱼鳞洲", "莺歌海-岭头港", "清澜港-木兰头"]
    bdistricts = ["秀英区", "龙华区", "美兰区", "澄迈县", "临高县", "儋州市", "昌江黎族自治县", "东方市",
                  "乐东黎族自治县", "三亚市", "文昌市", "琼海市", "徐闻县", "雷州市", "崖州区", "海棠区",
                  "琼山区", "洋浦经济开发区", "老城镇", "海安镇"]
    bstructures = ["柱形灯桩", "框架式灯桩", "浮标", "灯塔", "灯船"]
    blights = ["莫尔斯光", "单闪光", "定光", "互闪光", "明暗光"]
    bvendors = ["海南航道航标工程公司", "海口海星电子", "广州航标厂", "湛江航海仪器厂"]
    bcount = {}
    bmeta = []
    # 一张图只需展示用，40 座已足够覆盖状态/大类/标型/航段/来源的多样性
    for i in range(40):
        ch = CHANNELS[i % len(CHANNELS)]
        cls = bclasses[i % len(bclasses)]
        types = btype_map[cls]
        pfx = bprefix[i % len(bprefix)]
        bcount[pfx] = bcount.get(pfx, 0) + 1
        bname = "%s%d号标" % (pfx, bcount[pfx])
        ts["biz_beacon"].add(
            unit_id=i % 14 + 2, unit_name=CITY_UNIT[ch[9]], beacon_no="QZHB%04d" % (i + 1), name=bname, marker_class=cls,
            channel_name=ch[0], channel_type=ch[2],
            section_name="%s(%s)" % (ch[0], bsections[i % len(bsections)]),
            bank="右岸" if i % 2 == 0 else "左岸",
            category=["视觉航标", "视觉航标", "视觉航标", "音响航标", "无线电航标"][i % 5],
            beacon_type=types[i % len(types)],
            mileage="K%d+%03d" % (i * 2 + 3, (i * 37 + 11) % 900 + 10),
            maintain_unit="%s航道养护中心" % bdistricts[i % len(bdistricts)].replace("黎族自治县", "").replace("县", "").replace("市", "").replace("区", "").replace("镇", ""),
            district=bdistricts[i % len(bdistricts)],
            ownership=["自管", "自管", "委托管理", "属地管理"][i % 4],
            establish_date=d(320 + i * 4), rebuild_date=d(36 + i * 2),
            has_telemetry="Y" if i % 10 else "N", telemetry_no="YC%08d" % (1000 + i),
            vendor=bvendors[i % len(bvendors)], structure=bstructures[i % len(bstructures)],
            is_special="Y" if cls == "专用标志" else "N", is_night="Y" if i % 6 else "N",
            light_quality=blights[i % len(blights)], light_color=["红色", "绿色", "黄色", "白色"][i % 4],
            light_range=round(2.5 + (i % 6) * 1.5, 1),
            light_period="%d秒" % (2 + i % 6),
            lng=round(BLL[pfx][0] + ((i * 7) % 9 - 4) * 0.006, 6),
            lat=round(BLL[pfx][1] + ((i * 11) % 9 - 4) * 0.005, 6),
            image_url="/beacon/b%d.png" % (i % 4 + 1),
            status=("0" if i % 9 < 6 else "1" if i % 9 == 6 else "2" if i % 9 == 7 else "3"),
            create_time=dt(i), update_time=dt(i))
        bmeta.append((bname, CITY_UNIT[ch[9]], i % 14 + 2))
    # 第 41 条：缺少定位坐标（地图不显示，列表可见，定位禁用）
    ch = next(c for c in CHANNELS if "文昌" in c[9])
    ts["biz_beacon"].add(
        unit_id=i % 14 + 2, unit_name=CITY_UNIT[ch[9]], beacon_no="QZHB0041", name="铺前湾1号标",
        marker_class="航行标志", channel_name=ch[0], channel_type=ch[2],
        section_name="%s(%s)" % (ch[0], bsections[8]), bank="右岸",
        category="视觉航标", beacon_type="侧面标", mileage="K9+120",
        maintain_unit="文昌航道养护中心", district="文昌市", ownership="自管",
        establish_date=d(500), rebuild_date=d(90), has_telemetry="N",
        telemetry_no="", remark="",
        vendor=bvendors[1], structure="浮标", is_special="N", is_night="N",
        light_quality="单闪光", light_color="红色", light_range=3.0, light_period="4秒",
        lng=None, lat=None, image_url="/beacon/b2.png", status="0",
        create_time=dt(40), update_time=dt(40))
    bmeta.append(("铺前湾1号标", CITY_UNIT[ch[9]], 40 % 14 + 2))
    for i in range(12):
        ch = CHANNELS[i % len(CHANNELS)]
        ts["biz_signal"].add(unit_id=i % 14 + 2, unit_name=CITY_UNIT[ch[9]], name="%s信号标%d" % (ch[0][:4], i + 1),
                             channel_name=ch[0], bank_side="左岸" if i % 2 else "右岸",
                             signal_type=["通行信号标", "鸣笛标", "界限标", "水深信号标", "横流标"][i % 5],
                             status="0", create_time=dt(i), update_time=dt(i))
    # 船舶
    v12 = [
        ("琼港航海口005", "港航管理船", 14.3, "海口海航船舶修造有限公司", "秀英区航道养护中心", "2018-07-12"),
        ("琼港航海口006", "港航管理船", 20.94, "海南万泉船业有限公司", "美兰区航道养护中心", "2019-04-18"),
        ("琼港航海口003", "港航管理船", 12.1, "湛江海滨造船有限公司", "琼山区航道养护中心", "2017-09-06"),
        ("琼港航海安302", "工作保障艇", 13.0, "湛江海滨造船有限公司", "海安航道养护中心", "2020-03-25"),
        ("琼港航海口008", "港航管理船", 15.4, "海南万泉船业有限公司", "海口市航道养护中心", "2018-11-08"),
        ("琼港航海口101", "航标管理船", 20.05, "海口海航船舶修造有限公司", "海口市航道养护中心", "2019-08-21"),
        ("琼港航海口002", "港航管理船", 22.45, "广西桂江船务工程有限公司", "海口市航道养护中心", "2016-06-15"),
        ("琼港航海口001", "港航管理船", 28.29, "海南万泉船业有限公司", "琼州海峡航道养护中心", "2015-10-28"),
        ("琼港航海口301", "工作保障艇", 14.37, "湛江海滨造船有限公司", "海口市航道养护中心", "2020-07-09"),
        ("琼港航海口303", "工作保障艇", 14.38, "湛江海滨造船有限公司", "澄迈县航道养护中心", "2021-05-17"),
        ("琼港航海口201", "船闸管理船", 17.0, "广西桂江船务工程有限公司", "南港船闸管理所", "2017-12-04"),
        ("琼港航海口202", "船闸管理船", 17.4, "海口海航船舶修造有限公司", "新海船闸管理所", "2018-02-26"),
    ]
    vbuilders = ["海口海航船舶修造有限公司", "海南万泉船业有限公司",
                 "湛江海滨造船有限公司", "广西桂江船务工程有限公司",
                 "广州华南船机有限公司", "珠海江龙船艇科技"]
    vengines = [("IVECO*2", "FPT Industrial S.P.A", 132.0, 2300, 8.0),
                ("康明斯 QSB6.7", "康明斯(中国)投资有限公司", 168.0, 2200, 12.0),
                ("潍柴 WP6", "潍柴动力股份有限公司", 155.0, 2100, 10.0),
                ("玉柴 YC6B", "广西玉柴机器股份有限公司", 140.0, 2150, 8.0),
                ("洋马 6AYM", "洋马发动机(上海)有限公司", 176.0, 2250, 16.0)]
    vtypes = ["港航管理船", "工作保障艇", "航标管理船", "船闸管理船",
              "航道维护船", "疏浚船", "测量船", "应急抢险船"]
    vbase = {"港航管理船": 0, "工作保障艇": 300, "航标管理船": 100, "船闸管理船": 200,
             "航道维护船": 400, "疏浚船": 500, "测量船": 600, "应急抢险船": 700}
    wcap = {"港航管理船": "巡航检查与人员运输 12 人", "工作保障艇": "交通保障与器材运输 8 人",
            "航标管理船": "航标抛设与巡检 20 座/航次", "船闸管理船": "船闸水域巡查与清障",
            "航道维护船": "航道扫床与浅点清除 3 km/日", "疏浚船": "绞吸疏浚 200 m³/h",
            "测量船": "单波束测深 30 km/日", "应急抢险船": "应急拖带 15 t、消防供水"}
    vshort = {"海口": "海口", "澄迈": "澄迈", "临高": "临高", "儋州": "儋州", "昌江": "昌江",
              "东方": "东方", "乐东": "乐东", "三亚": "三亚", "文昌": "文昌", "琼海": "琼海",
              "徐闻": "海安", "雷州": "粤海"}
    vcities = ["海口", "三亚", "儋州", "徐闻", "澄迈", "东方", "文昌", "雷州",
               "临高", "琼海", "乐东", "昌江", "海口", "三亚", "徐闻", "儋州",
               "澄迈", "东方", "文昌", "雷州", "海口", "临高", "琼海", "乐东",
               "三亚", "海口", "徐闻", "昌江", "儋州", "澄迈"]
    # 锚点取在各自港区/航道外侧的可航水域（离岸 5~10 km），避免船位落在陆地上
    vcoord = {"海口": (110.34, 20.15), "澄迈": (110.05, 20.10), "临高": (109.65, 20.05),
              "儋州": (109.15, 19.85), "昌江": (108.65, 19.55), "东方": (108.55, 19.15),
              "乐东": (108.60, 18.40), "三亚": (109.35, 18.18), "文昌": (110.95, 19.45),
              "琼海": (110.75, 19.10), "徐闻": (110.25, 20.10), "雷州": (110.05, 20.05)}
    vareas = {"海口": "琼州海峡", "澄迈": "琼州海峡", "临高": "琼州海峡", "儋州": "洋浦港区",
              "昌江": "八所港区", "东方": "八所港区", "乐东": "环岛沿海", "三亚": "三亚湾",
              "文昌": "环岛沿海", "琼海": "环岛沿海", "徐闻": "琼州海峡", "雷州": "琼州海峡"}
    vseq = {}
    vmeta = []
    for j, (nm, tp, ln, bu, uu, fd) in enumerate(v12):
        vmeta.append((nm, tp, ln, bu, uu, fd, j, "海安" if "海安" in nm else "海口"))
    for j, city in enumerate(vcities):
        tp = vtypes[j % 8]
        vseq[(city, tp)] = vseq.get((city, tp), 0) + 1
        nm = "琼港航%s%03d" % (vshort[city], vbase[tp] + vseq[(city, tp)])
        uu = ("%s船闸管理所" % city) if tp == "船闸管理船" else CITY_UNIT[city]  # 琼州：按城市取养护中心
        bu = vbuilders[j % len(vbuilders)]
        ln = round(12.0 + (j * 1.7) % 16.5, 2)
        fd = "20%02d-%02d-%02d" % (16 + j % 6, 1 + j % 12, 1 + (j * 3) % 27)
        vmeta.append((nm, tp, ln, bu, uu, fd, j + 12, city))
    vdims = {
        "琼港航海口005": (3.6, 1.6, 0.85, 16.58), "琼港航海口006": (4.6, 1.9, 1.0, 24.3),
        "琼港航海口003": (3.4, 1.4, 0.75, 14.0), "琼港航海安302": (3.5, 1.45, 0.78, 15.1),
        "琼港航海口008": (3.9, 1.55, 0.82, 17.9), "琼港航海口101": (4.4, 1.85, 0.95, 23.2),
        "琼港航海口002": (4.9, 2.0, 1.05, 26.0), "琼港航海口001": (5.6, 2.3, 1.2, 32.8),
        "琼港航海口301": (3.7, 1.5, 0.8, 16.7), "琼港航海口303": (3.7, 1.5, 0.8, 16.7),
        "琼港航海口201": (4.2, 1.75, 0.9, 19.7), "琼港航海口202": (4.3, 1.8, 0.92, 20.2),
    }
    vbcontents = ["船体除锈刷漆、甲板清洁、舷灯检修。",
                  "主机保养、螺旋桨检查、舵系润滑。",
                  "电气系统检测、消防救生设备年检、船舶证书换发。"]
    vvessels = []
    for nm, tp, ln, bu, uu, fd, j, city in vmeta:
        emodel, emaker, epower, espeed, shaftp = vengines[j % len(vengines)]
        width, depth, draft, disp = vdims.get(nm, (round(ln * 0.25, 2), round(ln * 0.09, 2),
                                                   round(ln * 0.09 * 0.53, 2), round(ln * 1.16, 2)))
        ce = "%d-%02d-%02d" % (2026 + j % 3, 1 + j % 12, 1 + (j * 7) % 27)
        cs = "已过期" if ce < "2026-11-26" else ("即将到期" if ce <= "2027-11-26" else "有效")
        wx, wy = vcoord.get(city, (110.34, 20.12))
        wlng = round(wx + ((j * 7) % 9 - 4) * 0.006, 6)
        wlat = round(wy + ((j * 11) % 9 - 4) * 0.005, 6)
        vid = ts["biz_vessel"].add(unit_id=j % 14 + 2, unit_name=uu, name=nm,
                                   vessel_no="QZCB%04d" % (j + 1), vessel_type=tp,
                                   length=ln, width=width, depth=depth, draft=draft,
                                   displacement=disp, gross_tonnage=round(disp * 0.55, 2),
                                   speed=round(9 + (j % 5) * 1.5, 1), crew=4 + j % 9,
                                   work_capacity=wcap.get(tp, "通用航道作业"),
                                   maintain_unit=uu, berth_base="%s养护基地码头" % city,
                                   cert_no="琼船检%04d" % (j + 1),
                                   cert_expire=ce, cert_status=cs,
                                   hull_material="铝合金" if j % 5 == 3 else "钢质",
                                   build_unit=bu, use_unit=uu, factory_date=fd,
                                   engine_model=emodel, engine_count=2, engine_power=epower,
                                   engine_speed=espeed, engine_maker=emaker,
                                   shaft_generator_power=shaftp, shaft_generator_count=1,
                                   image_url="", status="1" if j % 11 == 5 else "0",
                                   work_status=["在航作业", "在航作业", "停泊待命", "维修保养",
                                                "在航作业", "停航封存"][j % 6],
                                   sailing_area=vareas.get(city, "琼州海峡"),
                                   maintenance_cycle=["季度", "半年", "月度", "年度"][j % 4],
                                   energy_level=["一级", "二级", "三级"][j % 3],
                                   lng=wlng, lat=wlat,
                                   create_time=dt(j), update_time=dt(j))
        for k in range(2):
            ts["biz_maintain_record"].add(unit_id=j % 14 + 2, unit_name=uu,
                                          object_type="船舶", object_id=vid, object_name=nm,
                                          record_name="%s%s维护" % (nm, ["年度", "季度"][k]),
                                          maintain_date=d(j * 2 + k * 35),
                                          cost=round(0.8 + (j + k) * 0.3, 2),
                                          content=vbcontents[(j + k) % 3],
                                          create_time=dt(j + k), update_time=dt(j + k))
        vvessels.append(dict(id=vid, name=nm, no="QZCB%04d" % (j + 1), unit=uu, j=j,
                             lng=wlng, lat=wlat, fd=fd,
                             work_status=ts["biz_vessel"].rows[-1]["work_status"],
                             area=vareas.get(city, "琼州海峡")))

    # 船舶定位（AIS / 北斗 / 定位终端）：终端台账 + 实时状态 + 历史轨迹
    base_now = datetime.datetime(2026, 11, 26, 16, 30, 0)
    navmap = {"在航作业": "sailing", "停泊待命": "anchor",
              "维修保养": "standby", "停航封存": "offline"}
    tasknames = ["琼州海峡主航道巡航", "航道浅点扫测", "航标巡检与更换",
                 "护岸巡查", "疏浚作业监护", "待闸船舶疏导"]
    ttypes = ["AIS终端", "北斗终端", "多模终端", "4G定位终端"]
    comms = {"AIS终端": "4G", "北斗终端": "北斗短报文",
             "多模终端": "4G+北斗", "4G定位终端": "4G"}
    tvendors = ["上海埃威航电", "北京北斗星通", "深圳华信天线", "广州海格通信"]
    tbiz = ["AW", "BD", "HX", "HG"]
    srcs = ["AIS", "北斗", "定位终端"]
    tseq = 0
    for v in vvessels:
        j = v["j"]
        nav = navmap[v["work_status"]]
        if nav == "sailing" and j % 4 == 1:  # 在航船中约 1/4 正在作业点作业
            nav = "working"
        moving = nav in ("sailing", "working")
        ttype = ttypes[j % 4]
        if nav == "offline":
            rstatus = "停用"
        elif j % 13 == 7:
            rstatus = "故障"
        else:
            rstatus = "在线"
        tno = "QZDW%04d" % (tseq + 1)
        tseq += 1
        rec_at = datetime.datetime(2026, 3, 1, 9, 0, 0) + datetime.timedelta(days=j % 20)
        ct = base_now - datetime.timedelta(seconds=j * 13)
        ts["shp_position_terminal"].add(
            terminal_no=tno, terminal_type=ttype, ship_id=v["id"], ship_name=v["name"],
            vessel_no=v["no"], unit_name=v["unit"], vendor=tvendors[j % 4],
            device_model="%s-%d" % (tbiz[j % 4], 100 + j % 20),
            comm_mode=comms[ttype], card_no="%s%08d" % (["8986", "BD21"][j % 2], 1000 + j * 7),
            install_date=v["fd"], install_pos="驾驶台顶部",
            report_interval=[30, 60, 120][j % 3],
            last_heartbeat=ct - datetime.timedelta(seconds=j % 9),
            run_status=rstatus, remark="AIS/北斗双模上报",
            create_time=rec_at, update_time=rec_at)
        if j % 3 == 0:
            ts["shp_position_terminal"].add(
                terminal_no="QZDW%04d" % (tseq + 1), terminal_type="北斗终端",
                ship_id=v["id"], ship_name=v["name"], vessel_no=v["no"],
                unit_name=v["unit"], vendor=tvendors[(j + 2) % 4],
                device_model="BD-%d" % (200 + j % 15), comm_mode="北斗短报文",
                card_no="BD21%08d" % (5000 + j * 3), install_date=v["fd"],
                install_pos="桅杆备用安装位", report_interval=60,
                last_heartbeat=ct - datetime.timedelta(seconds=j % 7),
                run_status="在线", remark="北斗短报文备份链路",
                create_time=rec_at, update_time=rec_at)
            tseq += 1
        lng = round(v["lng"] + ((j % 7) - 3) * 0.004, 6) if moving else v["lng"]
        lat = round(v["lat"] + ((j % 5) - 2) * 0.003, 6) if moving else v["lat"]
        spd = round(6 + (j % 5) * 1.7, 2) if moving else 0
        crs = round((j * 47) % 360, 1) if moving else 0
        hdg = round((crs + 6) % 360, 1) if moving else 0
        kw = dict(ship_id=v["id"], ship_name=v["name"], vessel_no=v["no"],
                  unit_name=v["unit"], terminal_no=tno, collect_at=ct,
                  lon=lng, lat=lat, geom="%s,%s" % (lng, lat),
                  speed=spd, course=crs, heading=hdg, nav_status=nav,
                  work_status=v["work_status"], work_area=v["area"],
                  data_source=srcs[j % 3], create_time=ct, update_time=ct)
        if moving:
            kw["current_task_id"] = j % 6 + 1
            kw["current_task"] = tasknames[j % len(tasknames)]
        else:
            kw["current_task_id"] = None
            kw["current_task"] = ""
        ts["shp_realtime_status"].add(**kw)
        npts = 48 if moving else 8
        step = 30 if moving else 120
        t_ang = math.radians(crs)
        s_lng = round(lng - 0.022 * math.sin(t_ang), 6) if moving else lng
        s_lat = round(lat - 0.022 * math.cos(t_ang), 6) if moving else lat
        plng, plat = s_lng, s_lat
        for k in range(npts):
            t = k / float(npts - 1)
            kt = ct - datetime.timedelta(minutes=step * (npts - 1 - k))
            if moving:
                klng = round(s_lng + (lng - s_lng) * t + 0.0015 * math.sin(6.28 * t), 6)
                klat = round(s_lat + (lat - s_lat) * t + 0.001 * math.cos(6.28 * t), 6)
                kspd = round(max(2.0, 7.5 + 4.5 * math.sin(6.28 * t) + (j % 3)), 2)
            else:
                klng = round(v["lng"] + 0.0004 * math.sin(6.28 * t), 6)
                klat = round(v["lat"] + 0.0003 * math.cos(6.28 * t), 6)
                kspd = 0
            dlng = klng - plng
            dlat = klat - plat
            if abs(dlng) > 1e-9 or abs(dlat) > 1e-9:
                kcrs = round(math.degrees(math.atan2(dlng, dlat)) % 360, 1)
            else:
                kcrs = crs
            if not moving:  # 泊位/修理/封存船不报航向
                kcrs = 0.0
            ts["shp_track"].add(
                ship_id=v["id"], ship_name=v["name"], vessel_no=v["no"],
                terminal_no=tno, collect_at=kt, lon=klng, lat=klat,
                geom="%s,%s" % (klng, klat), speed=kspd, course=kcrs,
                heading=round((kcrs + 6) % 360, 1) if moving else 0, nav_status=nav,
                work_area=v["area"], data_source=srcs[j % 3],
                create_time=kt, update_time=kt)
            plng, plat = klng, klat

    # ---- 电子围栏 / 作业禁区 / 安全作业区 + 围栏告警 ----
    def poly_area_km2(pts):
        n = len(pts)
        s = 0.0
        for i in range(n):
            x1, y1 = pts[i]
            x2, y2 = pts[(i + 1) % n]
            s += x1 * y2 - x2 * y1
        return round(abs(s) / 2.0 * 104.6 * 110.9, 3)

    def poly_center(pts):
        return (round(sum(p[0] for p in pts) / len(pts), 6),
                round(sum(p[1] for p in pts) / len(pts), 6))

    fences = [
        # (编号, 名称, 类型, 形状, 规则, 作业区域, 顶点/航线, 走廊半宽, 等级, 状态, 备注)
        ("WL2026112601", "秀英港施工水域（作业禁区）", "forbidden", "polygon", "intrude", "琼州海峡",
         [(110.290, 20.005), (110.320, 20.005), (110.320, 20.030), (110.290, 20.030)], 0, "serious", "enabled",
         "秀英港进出港航道清淤施工，禁止其他船舶驶入"),
        ("WL2026112602", "海口湾护岸整治安全作业区", "safety", "polygon", "keepin", "琼州海峡",
         [(110.255, 19.995), (110.300, 19.995), (110.300, 20.025), (110.255, 20.025)], 0, "warn", "enabled",
         "护岸整治作业船舶须在区内作业，驶出即预警"),
        ("WL2026112603", "铺前湾疏浚作业禁区", "forbidden", "polygon", "intrude", "环岛沿海",
         [(110.550, 19.150), (110.600, 19.150), (110.600, 19.190), (110.550, 19.190)], 0, "warn", "enabled",
         "铺前湾疏浚口门临时禁航"),
        ("WL2026112604", "洋浦港危险品锚地禁区", "forbidden", "polygon", "intrude", "洋浦港区",
         [(109.180, 19.680), (109.240, 19.680), (109.240, 19.730), (109.180, 19.730)], 0, "serious", "enabled",
         "危险品船舶锚泊水域，无关船舶禁止进入"),
        ("WL2026112605", "徐闻—海口航线走廊", "custom", "route", "deviate", "琼州海峡",
         [(110.205, 20.235), (110.245, 20.140), (110.275, 20.060)], 1500, "warn", "enabled",
         "车客渡船推荐航线，偏离走廊 1.5 km 触发报警"),
        ("WL2026112606", "八所港进港航线走廊", "custom", "route", "deviate", "八所港区",
         [(108.810, 19.330), (108.745, 19.255), (108.700, 19.190)], 1200, "normal", "enabled",
         "八所港进港航道推荐航线，偏离走廊 1.2 km 触发报警"),
        ("WL2026112607", "三亚湾休闲水域电子围栏", "custom", "polygon", "intrude", "三亚湾",
         [(109.460, 18.230), (109.540, 18.230), (109.540, 18.300), (109.460, 18.300)], 0, "normal", "enabled",
         "休闲水域自定义围栏，非作业船舶进入提醒"),
        ("WL2026112608", "马村港危险品作业安全区", "safety", "polygon", "keepin", "琼州海峡",
         [(110.100, 19.930), (110.150, 19.930), (110.150, 19.970), (110.100, 19.970)], 0, "normal", "disabled",
         "停用示例：冬季暂停危险品装卸作业"),
    ]
    fence_ids = {}
    for (fno, fname, ftype, fshape, frule, farea, pts, corridor, level, fst, remark) in fences:
        clng, clat = poly_center(pts)
        fid = ts["shp_geofence"].add(
            fence_no=fno, name=fname, fence_type=ftype, shape=fshape, rule_mode=frule,
            work_area=farea, points=json.dumps([[round(p[0], 6), round(p[1], 6)] for p in pts]),
            center_lng=clng, center_lat=clat, corridor_m=corridor,
            area_sqkm=poly_area_km2(pts) if fshape == "polygon" else 0,
            alert_level=level, valid_from=datetime.date(2026, 1, 1),
            valid_to=datetime.date(2026, 12, 31), status=fst,
            unit_name="琼州海峡航道养护中心", remark=remark,
            create_time=datetime.datetime(2026, 3, 2, 10, 0, 0),
            update_time=datetime.datetime(2026, 3, 2, 10, 0, 0))
        fence_ids[fno] = (fid, fname, ftype, farea)

    by_area = {}
    for v in vvessels:
        by_area.setdefault(v["area"], []).append(v)

    def pick(area, idx):
        lst = by_area.get(area) or vvessels
        return lst[idx % len(lst)]

    alarm_seed = [
        ("WL2026112601", "琼州海峡", 3, "intrude", "serious", 12, 3.0, "pending", "", None),
        ("WL2026112601", "琼州海峡", 11, "intrude", "serious", 26, 4.2, "handled", "王航海", 18),
        ("WL2026112602", "琼州海峡", 7, "breach", "warn", 41, 380.0, "pending", "", None),
        ("WL2026112602", "琼州海峡", 16, "breach", "warn", 55, 620.0, "ignored", "陈调度", 40),
        ("WL2026112604", "洋浦港区", 1, "intrude", "serious", 22, 2.6, "pending", "", None),
        ("WL2026112605", "琼州海峡", 5, "deviate", "warn", 33, 1650.0, "pending", "", None),
        ("WL2026112605", "琼州海峡", 9, "deviate", "warn", 48, 1980.0, "handled", "李值班", 30),
        ("WL2026112606", "八所港区", 0, "deviate", "normal", 67, 920.0, "pending", "", None),
        ("WL2026112607", "三亚湾", 2, "intrude", "normal", 74, 1.8, "ignored", "周海务", 55),
    ]
    seq = 0
    for (fno, area, idx, atype, level, mins, dist, ast, handler, handled_ago) in alarm_seed:
        seq += 1
        fid, fname, ftype, _fa = fence_ids[fno]
        v = pick(area, idx)
        at = base_now - datetime.timedelta(minutes=mins)
        ht = None
        if ast == "handled" and handled_ago:
            ht = base_now - datetime.timedelta(minutes=handled_ago)
        ts["shp_geofence_alarm"].add(
            alarm_no="GJA%08d" % seq, fence_id=fid, fence_name=fname, fence_type=ftype,
            alarm_type=atype, alarm_level=level, ship_id=v["id"], ship_name=v["name"],
            vessel_no=v["no"], alarm_time=at, lon=v["lng"], lat=v["lat"],
            distance_m=dist, speed=round(6 + (v["j"] % 5) * 1.7, 2) if v["work_status"] == "在航作业" else 0,
            work_area=v["area"], status=ast, handler=handler or "",
            handle_time=ht, handle_remark="已通知现场作业船避让" if ast == "handled" else "",
            remark="", create_time=at, update_time=ht or at)

    anchor_ref = [
        ("秀英港锚地", "海口湾航道", "海口湾航道(秀英港-新海港)", "右岸", "待闸锚地", "秀英区", "海口市航道养护中心", "重力式", 24, 400),
        ("新海港待闸锚地", "新海港航道", "新海港航道(新海港-南港)", "左岸", "待闸锚地", "秀英区", "海口市航道养护中心", "斜坡式", 20, 360),
        ("南港避风锚地", "南港航道", "南港航道(南港-海甸港)", "右岸", "避风锚地", "龙华区", "海口市航道养护中心", "重力式", 16, 320),
        ("海甸港锚地", "海甸港航道", "海甸港航道(海甸港-白沙门)", "左岸", "小型船锚地", "美兰区", "海口市航道养护中心", "护岸式", 12, 240),
        ("马村港危险品锚地", "马村港航道", "马村港航道(马村港-盈滨半岛)", "右岸", "危险品锚地", "老城镇", "澄迈县航道养护中心", "重力式", 8, 300),
        ("盈滨半岛锚地", "盈滨半岛航道", "盈滨半岛航道(盈滨-花场湾)", "左岸", "小型船锚地", "盈滨半岛", "澄迈县航道养护中心", "斜坡式", 14, 260),
        ("临高角待闸锚地", "临高角航道", "临高角航道(临高角-调楼港)", "右岸", "待闸锚地", "临城镇", "临高县航道养护中心", "重力式", 18, 340),
        ("新盈港避风锚地", "新盈港航道", "新盈港航道(新盈港-博厚)", "左岸", "避风锚地", "新盈镇", "临高县航道养护中心", "斜坡式", 22, 380),
        ("洋浦港危险品锚地", "洋浦港航道", "洋浦港航道(洋浦港-白马井)", "右岸", "危险品锚地", "洋浦经济开发区", "儋州市航道养护中心", "重力式", 12, 420),
        ("白马井待闸锚地", "白马井航道", "白马井航道(白马井-儋州湾)", "左岸", "待闸锚地", "白马井镇", "儋州市航道养护中心", "斜坡式", 16, 300),
        ("八所港锚地", "八所港航道", "八所港航道(八所港-鱼鳞洲)", "右岸", "无限制的锚地", "八所镇", "东方市航道养护中心", "重力式", 20, 400),
        ("鱼鳞洲避风锚地", "鱼鳞洲航道", "鱼鳞洲航道(鱼鳞洲-感城)", "左岸", "避风锚地", "感城镇", "东方市航道养护中心", "护岸式", 26, 460),
        ("莺歌海锚地", "莺歌海航道", "莺歌海航道(莺歌海-岭头港)", "右岸", "小型船锚地", "莺歌海镇", "乐东黎族自治县航道养护中心", "斜坡式", 10, 220),
        ("三亚湾锚地", "三亚湾航道", "三亚湾航道(三亚港-崖州湾)", "左岸", "无限制的锚地", "天涯区", "三亚市航道养护中心", "重力式", 28, 520),
        ("清澜港待闸锚地", "清澜港航道", "清澜港航道(清澜港-木兰头)", "右岸", "待闸锚地", "清澜港区", "文昌市航道养护中心", "斜坡式", 14, 280),
        ("海安港待渡锚地", "海安港航道", "海安港航道(海安港-北港)", "左岸", "待闸锚地", "海安镇", "徐闻县航道养护中心", "重力式", 32, 560),
    ]
    anchor_ctype = {"海口湾航道": "干线航道", "新海港航道": "支线航道", "南港航道": "支线航道",
                    "海甸港航道": "支线航道", "盈滨半岛航道": "支线航道", "新盈港航道": "支线航道",
                    "鱼鳞洲航道": "支线航道", "莺歌海航道": "支线航道"}
    for i, (anm, ach, asec, abank, atyp, adis, aunit, astr, aberth, alen) in enumerate(anchor_ref):
        ts["biz_anchorage"].add(unit_id=i + 2, unit_name=aunit, name=anm, district=adis,
                                channel_name=ach, section_name=asec, channel_type=anchor_ctype.get(ach, "干线航道"),
                                bank=abank, anchorage_type=atyp, structure=astr,
                                berth_count=aberth, shoreline_length=alen,
                                area=round(1.2 + i * 0.15, 2), water_depth=round(3.0 + i * 0.1, 2),
                                lng=round(110.32 + (i % 7) * 0.026, 6),
                                lat=round(20.02 - ((i * 3) % 7) * 0.032, 6),
                                image_url="", status="0", create_time=dt(i), update_time=dt(i))
    for i in range(14):
        ch = CHANNELS[i * 3 % len(CHANNELS)]
        districts = CITY_DISTRICTS[ch[9]]
        ts["biz_anchorage"].add(unit_id=i % 14 + 2, unit_name=CITY_UNIT[ch[9]],
                                name="%s锚地" % ch[0][:5],
                                district=districts[i % len(districts)],
                                channel_name=ch[0],
                                section_name="%s(%s-%s)" % (ch[0], STARTS[i % len(STARTS)], ENDS[(i * 5 + 1) % len(ENDS)]),
                                channel_type=ch[2], bank=["左岸", "右岸"][i % 2],
                                anchorage_type=["小型船锚地", "待闸锚地", "避风锚地", "危险品锚地", "无限制的锚地"][i % 5],
                                structure=["重力式", "斜坡式", "护岸式", "浮式"][i % 4],
                                berth_count=(i % 6 + 1) * 4, shoreline_length=120 + i * 30,
                                area=round(1.5 + i * 0.2, 2), water_depth=round(3.2 + i * 0.15, 2),
                                lng=round(CITY_LL[ch[9]][0] + (i % 5) * 0.014, 6),
                                lat=round(CITY_LL[ch[9]][1] + ((i * 2) % 5) * 0.01, 6),
                                image_url="", status="0", create_time=dt(i + 16), update_time=dt(i + 16))
    reg_ref = [
        ("海口湾护岸", "护岸", "海口湾航道", "II级", "海口湾航道(秀英港-新海港)", "右岸", 320, "海口市航道养护中心", "秀英区"),
        ("新海港护岸", "护岸", "新海港航道", "III级", "新海港航道(新海港-南港)", "左岸", 260, "海口市航道养护中心", "秀英区"),
        ("南港丁坝", "丁坝", "南港航道", "III级", "南港航道(南港-海甸港)", "右岸", 180, "海口市航道养护中心", "龙华区"),
        ("马村港护岸", "护岸", "马村港航道", "II级", "马村港航道(马村港-盈滨半岛)", "左岸", 420, "澄迈县航道养护中心", "老城镇"),
        ("盈滨半岛护滩", "护滩", "盈滨半岛航道", "IV级", "盈滨半岛航道(盈滨-花场湾)", "右岸", 240, "澄迈县航道养护中心", "盈滨半岛"),
        ("临高角护岸", "护岸", "临高角航道", "II级", "临高角航道(临高角-调楼港)", "左岸", 360, "临高县航道养护中心", "临城镇"),
        ("洋浦港顺坝", "顺坝", "洋浦港航道", "I级", "洋浦港航道(洋浦港-白马井)", "右岸", 520, "儋州市航道养护中心", "洋浦经济开发区"),
        ("白马井护岸", "护岸", "白马井航道", "II级", "白马井航道(白马井-儋州湾)", "左岸", 300, "儋州市航道养护中心", "白马井镇"),
        ("昌化江口护岸", "护岸", "昌化江口航道", "II级", "昌化江口航道(昌化镇-棋子湾)", "右岸", 280, "昌江黎族自治县航道养护中心", "昌化镇"),
        ("八所港护岸", "护岸", "八所港航道", "I级", "八所港航道(八所港-鱼鳞洲)", "左岸", 480, "东方市航道养护中心", "八所镇"),
        ("鱼鳞洲护滩", "护滩", "鱼鳞洲航道", "IV级", "鱼鳞洲航道(鱼鳞洲-感城)", "右岸", 220, "东方市航道养护中心", "感城镇"),
        ("莺歌海护岸", "护岸", "莺歌海航道", "III级", "莺歌海航道(莺歌海-岭头港)", "左岸", 260, "乐东黎族自治县航道养护中心", "莺歌海镇"),
        ("三亚湾护岸", "护岸", "三亚湾航道", "I级", "三亚湾航道(三亚港-崖州湾)", "右岸", 560, "三亚市航道养护中心", "天涯区"),
        ("崖州湾锁坝", "锁坝", "崖州湾航道", "II级", "崖州湾航道(崖州湾-铁炉港)", "左岸", 190, "三亚市航道养护中心", "崖州区"),
        ("清澜港护岸", "护岸", "清澜港航道", "II级", "清澜港航道(清澜港-木兰头)", "右岸", 340, "文昌市航道养护中心", "清澜港区"),
        ("海安港护岸", "护岸", "海安港航道", "I级", "海安港航道(海安港-北港)", "左岸", 600, "徐闻县航道养护中心", "海安镇"),
    ]
    for i, (rnm, rtype, rch, rtech, rsec, rbank, rlen, runit, rdis) in enumerate(reg_ref):
        ts["biz_regulation"].add(unit_id=i % 14 + 2, unit_name=runit, name=rnm,
                                 build_type=rtype, district=rdis, channel_name=rch,
                                 section_name=rsec, channel_type="干线航道", tech_level=rtech,
                                 bank=rbank, shoreline_length=rlen,
                                 tech_category=None, structure_nature=None, structure_form=None,
                                 build_date=None,
                                 design_top_elevation=0, design_bottom_elevation=0,
                                 lng=round(109.95 + (i % 6) * 0.055, 6),
                                 lat=round(19.95 - ((i * 3) % 6) * 0.052, 6),
                                 image_url="", status=None,
                                 create_time=dt(i), update_time=dt(i))
    rtypes = ["护岸", "丁坝", "顺坝", "锁坝", "护滩"]
    for i in range(20):
        ch = CHANNELS[(i * 2) % len(CHANNELS)]
        t = rtypes[i % 5]
        ts["biz_regulation"].add(unit_id=i % 14 + 2, unit_name=CITY_UNIT[ch[9]],
                                 name="%s%d号" % (t, i + 1), build_type=t,
                                 district=CITY_DISTRICTS[ch[9]][i % len(CITY_DISTRICTS[ch[9]])],
                                 channel_name=ch[0],
                                 section_name="%s(%s-%s)" % (ch[0], STARTS[i % len(STARTS)], ENDS[(i * 3 + 2) % len(ENDS)]),
                                 channel_type=ch[2], tech_level=ch[3],
                                 tech_category=["一类", "二类", "三类", "未评定"][i % 4],
                                 bank=["左岸", "右岸", "其他"][i % 3],
                                 shoreline_length=120 + i * 21,
                                 build_date=d(600 + i * 30),
                                 design_top_elevation=round(5.5 + (i % 5) * 0.4, 2),
                                 design_bottom_elevation=round(0.6 + (i % 4) * 0.35, 2),
                                 structure_nature=["混凝土", "浆砌石", "干砌石"][i % 3],
                                 structure_form=["重力式", "斜坡式", "直立式"][i % 3],
                                 lng=round(CITY_LL[ch[9]][0] + (i % 5) * 0.012, 6),
                                 lat=round(CITY_LL[ch[9]][1] + ((i * 2) % 5) * 0.009, 6),
                                 image_url="", status="0",
                                 create_time=dt(i + 16), update_time=dt(i + 16))
    svc_ref = [
        ("秀英港水上服务区", "海口湾航道", "海口湾航道(秀英港-新海港)", "右岸", "水供给站,电", "秀英区", "海口市航道养护中心", "垃圾回收,加水,充电", 12, None),
        ("新海港水上服务区", "新海港航道", "新海港航道(新海港-南港)", "左岸", "水供给站", "秀英区", "海口市航道养护中心", "垃圾回收,加水", 16, None),
        ("马村港水上服务区", "马村港航道", "马村港航道(马村港-盈滨半岛)", "右岸", "水供给站,电", "老城镇", "澄迈县航道养护中心", "垃圾回收,加水,充电", 10, None),
        ("临高角水上服务区", "临高角航道", "临高角航道(临高角-调楼港)", "左岸", "其他", "临城镇", "临高县航道养护中心", "垃圾回收", 8, None),
        ("洋浦港水上服务区", "洋浦港航道", "洋浦港航道(洋浦港-白马井)", "右岸", "水供给站,电", "洋浦经济开发区", "儋州市航道养护中心", "垃圾回收,加水,充电,加油", 20, None),
        ("八所港水上服务区", "八所港航道", "八所港航道(八所港-鱼鳞洲)", "左岸", "电,其他", "八所镇", "东方市航道养护中心", "加水,充电", 14, None),
        ("海安港水上服务区", "海安港航道", "海安港航道(海安港-北港)", "右岸", "水供给站,电", "海安镇", "徐闻县航道养护中心", "垃圾回收,加水,充电", 18, None),
    ]
    svc_ltype = {"锡溧漕河": "支线航道", "洋荡河": "支线航道", "锡十一圩线": "支线航道"}
    for i, (nm, chn, sec, bank, stype, dist, uname, func, berth, shore) in enumerate(svc_ref):
        ts["biz_service_area"].add(unit_id=i + 2, unit_name=uname, name=nm, district=dist,
                                   channel_name=chn, section_name=sec,
                                   channel_type=svc_ltype.get(chn, "干线航道"), bank=bank,
                                   service_type=stype, service_function=func,
                                   berth_count=berth, shoreline_length=shore,
                                   lng=round(110.20 + (i % 5) * 0.06, 6),
                                   lat=round(20.05 - (i % 4) * 0.06, 6),
                                   image_url="", status="0", create_time=dt(i), update_time=dt(i))
    for i in range(23):
        ch = CHANNELS[(i * 3 + 11) % len(CHANNELS)]
        ts["biz_service_area"].add(unit_id=2 + i % 14, unit_name=CITY_UNIT[ch[9]],
                                   name="%s水上服务区" % ch[0], district=CITY_DISTRICTS[ch[9]][i % 3],
                                   channel_name=ch[0],
                                   section_name="%s(%s)" % (ch[0], ["重点航段", "城区段", "园区段"][i % 3]),
                                   channel_type=ch[2], bank=["左岸", "右岸", "其他"][i % 3],
                                   service_type=["水供给站", "其他", "水供给站,电", "电,其他"][i % 4],
                                   service_function=["垃圾回收,加水", "垃圾回收", "加水,充电", "加油"][i % 4],
                                   berth_count=6 + i % 12, shoreline_length=round(32 + i * 7.5, 2),
                                   lng=round(CITY_LL[ch[9]][0] + (i % 4) * 0.01, 6),
                                   lat=round(CITY_LL[ch[9]][1] + (i % 3) * 0.008, 6),
                                   image_url="", status="0", create_time=dt(i), update_time=dt(i))
    for i, (name, city, ltype, width, length, depth, count) in enumerate(LOCKS):
        ts["biz_lock_area"].add(unit_id=i + 2, unit_name=CITY_UNIT[city], name=name, lock_type=ltype,
                                channel_name="琼州海峡主航道", gate_count=count, gate_width=width,
                                gate_length=length, threshold_depth=depth, year_build=1998 + i,
                                status="0", create_time=dt(i), update_time=dt(i))
    bcontents = ["标体除锈刷漆、灯器检修、太阳能板清洁。",
                 "航标移位校正、锚链检查、遥测终端电池更换。",
                 "灯质调试、遥测信号测试、标志牌与编号更新。"]
    for idx, (bname, bunit, buid) in enumerate(bmeta):
        for j in range(2):
            ts["biz_maintain_record"].add(unit_id=buid, unit_name=bunit,
                                          object_type="航标", object_id=idx + 1, object_name=bname,
                                          record_name="%s%s维护" % (bname, ["年度", "季度"][j]),
                                          maintain_date=d(idx * 3 + j * 40), cost=round(0.6 + (idx + j) * 0.25, 2),
                                          content=bcontents[(idx + j) % 3],
                                          create_time=dt(idx + j), update_time=dt(idx + j))

    # 航标遥测
    for i in range(40):
        ch = CHANNELS[i % len(CHANNELS)]
        ts["hb_terminal"].add(unit_id=i % 14 + 2, unit_name=CITY_UNIT[ch[9]],
                              serial_no="T2025%05d" % (10001 + i), model="HD-200",
                              vendor=["海口航标厂", "广州海测", "湛江航标器材"][i % 3],
                              beacon_id=i + 1, beacon_name="%s%d号航标" % (ch[0][:4], i + 1),
                              channel_name=ch[0], status="0" if i % 7 else "1",
                              bind_time=d(i + 20), create_time=dt(i), update_time=dt(i))
    for i in range(60):
        t = i % 40 + 1
        ts["hb_telemetry"].add(terminal_id=t, serial_no="T2025%05d" % (10001 + t),
                               report_time=dt(i % 20, 6 + i % 10), voltage=round(12.4 - (i % 5) * 0.2, 2),
                               current=round(0.35 + (i % 4) * 0.05, 2), temperature=round(18 + (i % 12) * 1.5, 1),
                               signal=80 + i % 20, status="0", create_time=dt(i % 20), update_time=dt(i % 20))
    for i in range(6):
        ch = CHANNELS[i]
        ts["hb_offline"].add(terminal_id=i + 1, serial_no="T2025%05d" % (10001 + i),
                             beacon_name="%s%d号航标" % (ch[0][:4], i + 1), channel_name=ch[0],
                             category="视觉航标", beacon_type="侧面标", last_report=dt(i * 2),
                             unit_name=CITY_UNIT[ch[9]], area_name=ch[9],
                             vendor="海口航标厂", handle_status="0" if i % 2 else "2",
                             create_time=dt(i), update_time=dt(i))
    for i in range(12):
        ch = CHANNELS[i % len(CHANNELS)]
        ts["hb_work_order"].add(order_no="GD2025%04d" % (2001 + i),
                                name="%s航标失常处置工单" % ch[0][:6],
                                category=["航标失常", "终端故障", "移位报警", "电压告警"][i % 4],
                                beacon_name="%s%d号航标" % (ch[0][:4], i + 1),
                                channel_name=ch[0], status=["0", "1", "2", "3"][i % 4],
                                unit_name=CITY_UNIT[ch[9]], discovered_time=dt(i),
                                finish_time=dt(i - 2) if i % 4 == 2 else None,
                                create_time=dt(i), update_time=dt(i))
    for i in range(10):
        ts["hb_op_log"].add(unit_id=i % 14 + 2, unit_name=UNITS[i % 14][0],
                            account="user%02d" % (i + 1), user_name="操作员%d" % (i + 1),
                            status="0", ip="10.22.4.%d" % (20 + i), log_content="登录系统并查看航标遥测数据",
                            op_time=dt(i), create_time=dt(i), update_time=dt(i))

    # 养护计划
    libs = [
        ("琼州海峡航道养护中心航道船闸养护工程任务库(2027-2029)", "琼州海峡航道养护中心", 2027, 2029, 7, 12458.00, "已上报", "未汇总", "2026-08-20 15:30:19"),
        ("琼州海峡航道养护中心航道船闸养护重点项目库(2026-2028)", "琼州海峡航道养护中心", 2026, 2028, 3, 8263.00, "已上报", "未汇总", "2026-11-03 10:44:47"),
        ("琼州海峡航道养护中心航道船闸养护工程任务库(2025-2027)", "养护科", 2025, 2027, 4, 14116.00, "已上报", "未汇总", "2025-12-08 09:33:07"),
        ("琼州海峡航道养护中心航道船闸养护重点项目库(2024-2026)", "琼州海峡航道养护中心", 2024, 2026, 3, 3000.00, "未上报", "未汇总", "2026-11-03 11:01:46"),
        ("琼州海峡航道养护中心航道船闸养护工程任务库(2023-2025)", "养护科", 2023, 2025, 3, 6560.00, "已上报", "未汇总", "2025-12-09 10:00:53"),
    ]
    for i, (nm, org, ys, ye, cnt, bgt, st, sm, rt) in enumerate(libs):
        ts["plan_project_lib"].add(unit_id=2, unit_name="琼州海峡航道养护中心", name=nm,
                                   org_name=org, year_start=ys, year_end=ye, item_count=cnt,
                                   budget=bgt, status=st, summary_status=sm, report_time=rt,
                                   create_time=rt, update_time=rt)
    necessity_a = ("该段护岸于2015年建成，部分护岸建成至今未进行过养护维修。目前该段护岸挡墙压顶破损缺失，"
                   "二级坡岸坍塌退化，长期受水流冲刷及水位变化影响，护岸结构稳定性下降，存在安全隐患；"
                   "该航道船舶流量大，过闸船舶多，航道堵档事件频发，现有护岸已不能满足通航与防洪安全要求。")
    necessity_b = ("该段航道现状等级偏低，航道尺度不足，枯水期通航保证率低；航标及助航设施缺失、老化，"
                   "夜间通航安全隐患突出，亟需结合航道整治同步完善护岸与助航设施。")
    implement_a = "改造护岸4498米，增设助航设施40组。"
    items = [
        (1, "航道专项养护", 2027, "琼州海峡主航道海口段（K0+000—K4+500）专项养护护岸改造", 1781.00, "护岸新建改建", None, 4498, None, None, "琼州海峡主航道", "QZ101", "K0+000", "K4+500", "琼州海峡航道养护中心", necessity_a, implement_a, "QZ101琼州海峡主航道海口段专项养护护岸改造技术方案.pdf"),
        (1, "航道专项养护", 2027, "海口湾航道秀英段（K2+300—K6+800）专项养护护岸改造", 1770.00, "护岸新建改建", 1.2, 3000, None, None, "海口湾航道", "QZ102", "K2+300", "K6+800", "琼州海峡航道养护中心", necessity_a, implement_a, ""),
        (1, "航道专项养护", 2028, "新海港航道（K0+000—K1+500）专项养护护岸改造(西岸)", 1908.00, "护岸新建改建", None, 1500, None, None, "新海港航道", "QZ103", "K0+000", "K1+500", "琼州海峡航道养护中心", necessity_a, implement_a, ""),
        (1, "航道专项养护", 2029, "南港航道（K0+000—K1+100）专项养护护岸改造(东岸)", 1666.00, "护岸新建改建", None, 1100, None, None, "南港航道", "QZ104", "K0+000", "K1+100", "琼州海峡航道养护中心", necessity_a, implement_a, ""),
        (1, "航道专项养护", 2027, "马村港航道（K1+800—K5+200）专项养护疏浚", 1820.00, "航道疏浚", 15.6, None, None, None, "马村港航道", "QZ105", "K1+800", "K5+200", "琼州海峡航道养护中心", necessity_a, "疏浚土方15.6万方。", ""),
        (1, "船闸专项养护", 2028, "南港船闸闸室墙及引航道专项养护", 1356.00, "船闸大修改造", None, None, None, "闸室墙修补 1200 平方米", "南港航道", "SC11", "K0+000", "K0+300", "琼州海峡航道养护中心", necessity_b, "闸室墙修补1200平方米，更换系船柱36个。", ""),
        (1, "养护装备更新改造", 2029, "养护巡查船舶及航标遥测终端更新", 2157.00, "装备购置", None, None, None, "巡查船舶 2 艘、遥测终端 60 套", "琼州海峡主航道", "QZ101", "", "", "琼州海峡航道养护中心", necessity_b, "购置巡查船舶2艘，更新航标遥测终端60套。", ""),
        (2, "航道专项养护", 2026, "洋浦港航道护岸专项养护", 2520.00, "护岸新建改建", 0.8, 2600, None, None, "洋浦港航道", "QZ201", "K3+200", "K6+100", "儋州市航道养护中心", necessity_b, "改造护岸2600米。", ""),
        (2, "航道专项养护", 2027, "白马井航道疏浚专项养护", 1800.00, "航道疏浚", 12.5, None, None, None, "白马井航道", "QZ202", "K0+000", "K6+500", "儋州市航道养护中心", necessity_b, "疏浚土方12.5万方。", ""),
        (2, "航道专项养护", 2028, "儋州湾航道航标新建改建工程", 943.00, "航标新建改建", None, None, 24, None, "儋州湾航道", "QZ203", "K0+000", "K10+000", "儋州市航道养护中心", necessity_b, "新建改建航标24座。", ""),
        (3, "航道专项养护", 2025, "海口湾航道护岸专项养护", 2100.00, "护岸新建改建", None, 3200, None, None, "海口湾航道", "QZ102", "K0+000", "K5+400", "海口市航道养护中心", necessity_a, "改造护岸3200米。", ""),
        (3, "航道专项养护", 2026, "秀英港航道疏浚专项养护", 1650.00, "航道疏浚", 9.6, None, None, None, "秀英港航道", "QZ106", "K0+000", "K6+000", "海口市航道养护中心", necessity_b, "疏浚土方9.6万方。", ""),
        (3, "船闸专项养护", 2027, "新海船闸闸阀门专项养护", 980.00, "船闸大修改造", None, None, None, "闸阀门 4 套", "新海港航道", "SC12", "", "", "海口市航道养护中心", necessity_b, "更换闸阀门4套。", ""),
        (3, "应急抢通", 2027, "海峡应急抢通设备购置", 3386.00, "应急抢通", None, None, None, "应急抢通设备 1 批", "琼州海峡主航道", "QZ101", "", "", "琼州海峡航道养护中心", necessity_b, "购置应急抢通设备一批。", ""),
        (4, "航道专项养护", 2024, "八所港航道护岸专项养护", 120.00, "护岸新建改建", None, 500, None, None, "八所港航道", "QZ401", "K1+000", "K1+600", "东方市航道养护中心", necessity_b, "改造护岸500米。", ""),
        (4, "航标新建改建", 2025, "鱼鳞洲航道航标新建工程", 100.00, "航标新建改建", None, None, 8, None, "鱼鳞洲航道", "QZ402", "K1+000", "K5+000", "东方市航道养护中心", necessity_b, "新建航标8座。", ""),
        (4, "养护装备更新改造", 2026, "养护作业设备购置", 80.00, "装备购置", None, None, None, "养护作业设备 5 台", "八所港航道", "QZ401", "", "", "东方市航道养护中心", necessity_b, "购置养护作业设备5台。", ""),
        (5, "航道专项养护", 2023, "三亚湾航道疏浚工程", 1500.00, "航道疏浚", 8.2, None, None, None, "三亚湾航道", "QZ501", "K0+000", "K8+000", "三亚市航道养护中心", necessity_b, "疏浚土方8.2万方。", ""),
        (5, "航道专项养护", 2024, "崖州湾航道护岸维修", 760.00, "护岸新建改建", None, 1200, None, None, "崖州湾航道", "QZ502", "K0+000", "K2+000", "三亚市航道养护中心", necessity_b, "维修护岸1200米。", ""),
        (5, "船闸专项养护", 2025, "粤海船闸机电设备专项养护", 300.00, "船闸大修改造", None, None, None, "机电设备 1 套", "粤海铁路轮渡航道", "SC13", "", "", "雷州市航道养护中心", necessity_b, "养护机电设备1套。", ""),
    ]
    for i, (lid, mt, yr, pn, bd, cat, dr, rev, bcn, oth, chn, code, s1, s2, bu, nec, imp, att) in enumerate(items):
        ts["plan_project_lib_item"].add(lib_id=lid, maintain_type=mt, year=yr, project_name=pn, budget=bd,
                                        category=cat, dredge_amount=dr, revetment_length=rev, beacon_count=bcn,
                                        other_quantity=oth, channel_name=chn, channel_code=code,
                                        start_stake=s1, end_stake=s2, build_unit=bu, necessity=nec,
                                        implement_content=imp, attachment=att,
                                        create_time=dt(i), update_time=dt(i))
    for i in range(6):
        ts["plan_year_key"].add(unit_id=i + 2, unit_name=UNITS[i + 1][0],
                                name="2025年度重点任务清单（%s）" % UNITS[i + 1][1], year=2025,
                                task_count=5 + i, status="1", create_time=dt(i), update_time=dt(i))
    for i in range(10):
        ts["plan_budget"].add(unit_id=i + 2, unit_name=UNITS[i + 1][0],
                              name="%s2025年度例行养护资金预算" % UNITS[i + 1][1], year=2025,
                              amount=round(680.5 + i * 120.8, 2), status=["1", "2", "3"][i % 3],
                              create_time=dt(i), update_time=dt(i))
    for i in range(8):
        ts["plan_patrol"].add(unit_id=i + 2, unit_name=UNITS[i + 1][0],
                              name="%s2025年度巡查维护计划" % UNITS[i + 1][1], year=2025,
                              budget=round(120.5 + i * 30.2, 2), duty_unit=UNITS[i + 1][0],
                              cycle="月度", issue_status="1", create_time=dt(i), update_time=dt(i))
    for i in range(8):
        ts["plan_patrol_timed"].add(unit_id=i + 2, unit_name=UNITS[i + 1][0],
                                    name="%s巡查定时计划" % UNITS[i + 1][1], year=2025,
                                    issued=12 + i, finished=8 + i % 6, create_time=dt(i), update_time=dt(i))
    for i in range(6):
        ts["plan_file"].add(file_name="2025年度重点任务清单-%s.xlsx" % UNITS[i + 1][1],
                            unit_name=UNITS[i + 1][0],
                            file_type="重点任务清单" if i % 2 == 0 else "养护实施计划",
                            file_url="/upload/plan/file%d.xlsx" % (i + 1), upload_date=d(i * 5),
                            create_time=dt(i), update_time=dt(i))

    # 专项养护
    PTYPE_MAP = {"航道工程": "航道专项养护", "养护工程": "航道专项养护", "航标工程": "航道专项养护",
                 "船闸工程": "船闸专项养护", "信息化工程": "养护装备更新改造"}
    PCAT_MAP = {"新建": "护岸项目", "改建": "护岸项目", "养护": "疏浚项目", "维修": "护岸项目"}
    NODE_SEEDS = [("项目立项", "前期工作"), ("技术方案审查", "前期工作"), ("施工图设计审查", "前期工作"),
                  ("项目招投标", "前期工作"), ("合同管理", "前期工作"), ("项目实施", "实施阶段"),
                  ("竣工验收", "后期工作")]
    for i, p in enumerate(PROJECTS):
        lib, name, year, prov, ptype, pcat, city, budget, contract, paid, node, status = p
        pid = ts["spec_project"].add(
            unit_id=i % 14 + 2, unit_name=CITY_UNIT.get(city, city), plan_name=lib, name=name, year=year,
            is_province=prov, project_type=PTYPE_MAP.get(ptype, ptype),
            project_category=PCAT_MAP.get(pcat, pcat),
            build_unit=CITY_UNIT.get(city, city), establish_date=d(i * 10 + 20), tender_date=d(i * 10 + 12),
            construct_unit="%s航道建设工程有限公司" % city, supervise_unit="%s工程监理有限公司" % city,
            start_date=d(i * 8 + 10), end_date=d(max(0, i * 8 - 30)), accept_date=d(i * 5 - 20) if node == "3" else None,
            overview="本项目为%s，主要建设内容包括航道疏浚、护岸修复、航标改造及配套设施完善。" % name,
            budget=budget, contract_amount=contract, drawing_budget=round(budget * 0.98, 2),
            settle_amount=round(paid * 1.02, 2) if node == "3" else 0,
            balance_amount=round(contract - paid, 2), paid_amount=paid,
            node_status={"1": "项目立项", "2": "项目实施", "3": "竣工验收"}[node],
            status={"1": "1", "2": "2", "3": "3"}[node],
            create_time=dt(i), update_time=dt(i))
        rank = {"0": 0, "1": 2, "2": 5, "3": 6}[node]
        for j, (nname, nphase) in enumerate(NODE_SEEDS):
            ts["spec_project_node"].add(
                project_id=pid, node_code="QZ%04d" % (j + 1), node_name=nname,
                node_date=(d(i * 10 + 20) if j == 0 else (d(i * 4 + 30) if j < rank else None)),
                phase=nphase, status="2" if j < rank else ("1" if j == rank else "0"),
                suggestion_file="项目建议书.pdf" if j == 0 and node != "0" else None,
                basis_file="立项依据文件.pdf" if j == 0 and node != "0" else None,
                remark="备注%d" % (j + 1),
                create_time=dt(i), update_time=dt(i))
        for m in range(6, 0, -1):
            ts["spec_project_month"].add(project_id=pid, month="2025-%02d" % m,
                                         progress=round(min(100, m * 16.5), 1),
                                         finish_rate=round(min(100, m * 15 + 5), 1),
                                         pay_amount=round(paid / 12, 2) if node != "0" else 0,
                                         pay_item="支付%d" % (7 - m),
                                         remark="本月完成计划进度", create_time=dt(i), update_time=dt(i))

    # 2026 年度专项养护（参考截图的三行数据）
    SPEC_NEW = [
        dict(name="海口湾航道（K2+300-K6+800）专项养护护岸改造",
             unit="海口市航道养护中心", ptype="航道专项养护", pcat="护岸项目",
             budget=1350.0, establish="2025-09-24", end="2026-03-29", accept="2026-05-27",
             construct="海口海航航道工程有限公司", supervise="海南华建工程监理咨询有限公司",
             update_time="2026-11-03 13:49:47"),
        dict(name="琼州海峡主航道（K0+000-K12+500）专项养护疏浚",
             unit="儋州市航道养护中心", ptype="航道专项养护", pcat="疏浚项目",
             budget=2650.0, establish="2025-09-18", end="2026-02-25", accept="2026-04-26",
             construct="洋浦航道工程有限公司", supervise="儋州海通工程监理有限公司",
             update_time="2026-11-03 12:31:25"),
        dict(name="海安港航道专项养护机电改造",
             unit="徐闻县航道养护中心", ptype="船闸专项养护", pcat="船闸机电",
             budget=860.0, establish="2025-09-12", end="2026-05-18", accept="2026-06-30",
             construct="湛江海安机电工程有限公司", supervise="湛江华通工程监理咨询有限公司",
             update_time="2026-11-03 11:36:41"),
    ]
    for i, p in enumerate(SPEC_NEW):
        pid = ts["spec_project"].add(
            unit_id=i + 2, unit_name=p["unit"], plan_name="2026年度专项养护项目库", name=p["name"],
            year=2026, is_province="Y", project_type=p["ptype"], project_category=p["pcat"],
            build_unit=p["unit"], establish_date=p["establish"], tender_date=None,
            construct_unit=p["construct"], supervise_unit=p["supervise"], start_date=None,
            end_date=p["end"], accept_date=p["accept"], overview=None,
            budget=p["budget"], contract_amount=0, drawing_budget=round(p["budget"] * 0.98, 2),
            settle_amount=None, balance_amount=0, paid_amount=None, attachment=None,
            node_status="项目立项", status="1")
        sp = ts["spec_project"].rows[pid - 1]
        sp["create_time"] = p["update_time"]
        sp["update_time"] = p["update_time"]
        for j, (nname, nphase) in enumerate(NODE_SEEDS):
            nid = ts["spec_project_node"].add(
                project_id=pid, node_code="QZ%04d" % (j + 1), node_name=nname,
                node_date=p["establish"] if j == 0 else None, phase=nphase,
                status="1" if j == 0 else "0",
                suggestion_file=None, basis_file=None, remark=None)
            nd = ts["spec_project_node"].rows[nid - 1]
            nd["create_time"] = p["update_time"]
            nd["update_time"] = p["update_time"]

    # 例行养护
    for i, (name, city, year, amount, status) in enumerate(ROUTINE):
        rid = ts["routine_project"].add(unit_id=i + 2, unit_name=CITY_UNIT[city], name=name,
                                        year=year, budget=amount, plan_amount=round(amount * 1.05, 2),
                                        used_amount=round(amount * 0.62, 2), status=status,
                                        duty_unit=CITY_UNIT[city],
                                        content="按月度计划开展航道巡查、清障打捞、航标维护。",
                                        create_time=dt(i), update_time=dt(i))
        for m in range(1, 7):
            ts["routine_month"].add(project_id=rid, month="2025-%02d" % m, plan_amount=round(amount / 12, 2),
                                    finish_amount=round(amount / 12 * (0.8 + (m % 3) * 0.1), 2),
                                    progress=m * 16, create_time=dt(i), update_time=dt(i))
    for i, (name, city, ptype, year, start, end, status) in enumerate(PATROLS):
        ts["patrol_task"].add(unit_id=i + 2, unit_name=CITY_UNIT[city], name=name, patrol_type=ptype,
                              year=year, plan_start=start, plan_end=end, status=status,
                              exec_user="巡查员%d" % (i + 1), finish_time=end if status == "2" else None,
                              create_time=dt(i), update_time=dt(i))
    for i in range(20):
        ch = CHANNELS[i % len(CHANNELS)]
        ts["patrol_record"].add(task_id=i % 10 + 1, patrol_type=PATROLS[i % 10][2],
                                unit_name=CITY_UNIT[ch[9]], channel_name=ch[0],
                                patrol_date=d(i * 2), patrol_user="巡查员%d" % (i % 8 + 1),
                                event_category=["航标失常", "碍航物", "航道淤积", "护岸损坏", "其他"][i % 5],
                                content="巡查发现%s，已按要求登记并安排处置。" % ["航标灯不亮", "水面漂浮物", "局部淤积", "护岸局部破损", "无异常"][i % 5],
                                status="1", create_time=dt(i), update_time=dt(i))
    for i in range(10):
        ts["patrol_track"].add(task_id=i + 1, point_index=i * 3 + 1, lng=round(110.30 + i * 0.03, 6),
                               lat=round(20.05 - i * 0.02, 6), speed=round(8.5 + i * 0.4, 1),
                               track_time=dt(i), create_time=dt(i), update_time=dt(i))

    # 尺度管理
    for i in range(6):
        pid = ts["scale_plan"].add(unit_id=i + 2, unit_name=UNITS[i + 1][0],
                                   name="%s2025年度航道养护计划尺度" % UNITS[i + 1][1], year=2025,
                                   report_dept=UNITS[i + 1][0], report_time=dt(i * 2),
                                   audit_status=["1", "0", "1"][i % 3], report_status="1" if i % 2 == 0 else "0",
                                   audit_user="审核员%d" % (i + 1), audit_time=dt(i * 2 - 1),
                                   create_time=dt(i), update_time=dt(i))
        for j in range(2):
            ch = CHANNELS[(i * 2 + j) % len(CHANNELS)]
            ts["scale_plan_detail"].add(plan_id=pid, channel_name=ch[0], section_start="K%d" % (j * 20),
                                        section_end="K%d" % (j * 20 + 20), level_name=ch[3],
                                        length=round(ch[5] / 2, 2), nav_width=ch[6] - 10,
                                        min_depth=ch[8], bottom_width=ch[7], bend_radius=480,
                                        design_level=round(5.2 + j * 0.2, 2), bottom_elevation=round(0.8 - j * 0.1, 2),
                                        guarantee_rate=95.0, manage_unit=CITY_UNIT[ch[9]],
                                        water_station="%s水位站" % ch[9], collect_time=dt(i * 2),
                                        create_time=dt(i), update_time=dt(i))
    for i in range(16):
        ch = CHANNELS[i % len(CHANNELS)]
        ts["scale_actual"].add(unit_id=i % 14 + 2, unit_name=CITY_UNIT[ch[9]], channel_name=ch[0],
                               section_start="K0", section_end="K20", year=2025, quarter=str(i % 4 + 1),
                               nav_width=ch[6] - 12, min_depth=round(ch[8] - (i % 3) * 0.15, 2),
                               bottom_width=ch[7] - 5, bend_radius=460,
                               design_level=round(5.2 - (i % 3) * 0.1, 2),
                               bottom_elevation=round(0.75 - (i % 3) * 0.05, 2),
                               collect_time=dt(i * 3), create_time=dt(i), update_time=dt(i))
    for i in range(8):
        ch = CHANNELS[i % len(CHANNELS)]
        ts["scale_compare"].add(unit_id=i + 2, unit_name=CITY_UNIT[ch[9]], year=2025,
                                quarter=str(i % 4 + 1),
                                abnormal_content="%s最小水深低于计划值 0.%d m" % (ch[0], i % 3 + 1),
                                plan_value="%.2f" % ch[8], actual_value="%.2f" % (ch[8] - 0.2),
                                threshold=0.15, handle_status=["0", "1", "2"][i % 3],
                                handle_user="处理人%d" % (i + 1), handle_time=dt(i * 2),
                                create_time=dt(i), update_time=dt(i))

    # 知识库
    for i, (title, no, dtype, unit, ptime, downloads) in enumerate(DOCS):
        ts["kb_doc"].add(title=title, doc_no=no, doc_type=dtype, publish_unit=unit,
                         publish_time=ptime, download_count=downloads, file_id=i % 4 + 1,
                         content="本文件规定了航道养护的相关技术要求与管理要求。",
                         create_time=dt(i), update_time=dt(i))
    for i, (name, mtype, std, spec, material) in enumerate(MODELS):
        ts["kb_model"].add(name=name, model_type=mtype, standard_no=std, spec=spec, material=material,
                           image_url="/images/model/%d.png" % (i + 1), model_url="/models/%d.gltf" % (i + 1),
                           intro="标准航标模型，用于航标识别与养护培训。", create_time=dt(i), update_time=dt(i))

    # 应急
    for i in range(8):
        ts["em_plan"].add(unit_id=i + 2, unit_name=UNITS[i + 1][0], dept="养护科",
                          name="%s航道突发事件应急预案" % UNITS[i + 1][1],
                          creator="admin", create_time2=dt(i * 3),
                          drill_status="1" if i % 2 == 0 else "0",
                          level=["I级", "II级", "III级", "IV级"][i % 4],
                          content="针对航道突发事件制定应急处置流程。", file_id=i % 4 + 1,
                          create_time=dt(i), update_time=dt(i))
    for i in range(8):
        ts["em_task"].add(unit_id=i + 2, unit_name=UNITS[i + 1][0],
                          name="%s航道应急抢通工程%d" % (UNITS[i + 1][1], i + 1), duty_dept="养护科",
                          actual_amount=round(45.5 + i * 18.2, 2),
                          status=["0", "1", "2"][i % 3], node_status=["前期工作", "实施阶段", "后期工作"][i % 3],
                          start_time=d(i * 5), end_time=d(i * 5 - 20),
                          content="组织抢通队伍、机械设备与物资，尽快恢复通航。",
                          create_time=dt(i), update_time=dt(i))
    for i, (name, stype, spec, qty, unit, warn) in enumerate(SPARES):
        sid = ts["em_spare"].add(unit_id=i % 14 + 2, unit_name=UNITS[i % 14][0], name=name,
                                 spare_type=stype, spec=spec, quantity=qty, unit=unit,
                                 warn_quantity=warn, location="%s应急物资仓库" % UNITS[i % 14][1],
                                 create_time=dt(i), update_time=dt(i))
        for j in range(2):
            ts["em_spare_record"].add(spare_id=sid, spare_name=name,
                                      biz_type="in" if j == 0 else "out", quantity=5 + j * 3,
                                      unit=unit, operate_time=dt(i * 2 - j), operator="库管员%d" % (i % 5 + 1),
                                      remark="应急调拨" if j else "日常入库",
                                      create_time=dt(i), update_time=dt(i))

    # 船舶智能机务管理（FR-01~FR-09）：设备档案 / 隐患知识库 / 检查台账 /
    # 维保计划 / 能耗对标 / 挖泥效率 / 技术状态 / 备件预测 / 技改建议 / 生命周期 / 故障
    dev_systems = [("主机系统", "SB01"), ("辅机设备", "SB02"), ("导航设备", "SB03"),
                   ("助航设施", "SB04"), ("船体结构", "SB05")]
    dev_names = {
        "主机系统": [("船用柴油主机", "YC6K-330", "广西玉柴"), ("主机齿轮箱", "HC120", "杭州前进")],
        "辅机设备": [("柴油发电机组", "CCFJ-64", "无锡斯坦福"), ("空压机组", "WW-0.9/8", "上海压缩机")],
        "导航设备": [("AIS船载终端", "AT-100", "上海埃威航电"), ("北斗定位终端", "BD-2000", "北京北斗星通")],
        "助航设施": [("航行信号灯", "CXH-1", "宁波航标器材"), ("雷达应答器", "RES-300", "青岛海信")],
        "船体结构": [("船体外板", "10mm CCSB", "中船黄埔文冲"), ("锚机与锚链", "M16-80", "江苏锚链厂")],
    }
    vbm = ts["biz_vessel"].rows
    vtypes = [r.get("vessel_type") for r in vbm]
    vdevices = {}   # 船名 -> [(device_id, device_name, system)]
    dseq = 0
    for vi, v in enumerate(vvessels):
        j, nm, uu = v["j"], v["name"], v["unit"]
        use_date = v["fd"]
        picked = [dev_systems[j % 5], dev_systems[(j + 2) % 5], dev_systems[(j + 1) % 5]]
        vdevices[nm] = []
        for k, (sysname, syscode) in enumerate(picked):
            dname, dmodel, dmaker = dev_names[sysname][(j + k) % 2]
            dseq += 1
            life = 20.0 if sysname == "船体结构" else 15.0
            runtime = round(1200 + (j * 37 + k * 210) % 9000, 1)
            did = ts["mro_device"].add(
                device_no="%s%04d" % (syscode, dseq), ship_id=v["id"], ship_name=nm,
                vessel_no=v["no"], unit_name=uu, device_system=sysname, device_name=dname,
                model_spec=dmodel, manufacturer=dmaker, factory_date=use_date, use_date=use_date,
                rated_param={"主机系统": "额定功率 242kW / 额定转速 2100r/min",
                             "辅机设备": "额定功率 64kW / 400V 50Hz",
                             "导航设备": "AIS Class B / 北斗二号",
                             "助航设施": "12V 55W 白环照灯",
                             "船体结构": "总长 %.1fm / 型宽 %.2fm" % (40 + j, 9.5 + j % 4)}[sysname],
                design_life=life, life_unit="年", total_runtime=runtime,
                maintain_cycle=500.0 if k == 0 else 250.0, cycle_unit="小时",
                status=["正常", "正常", "关注", "正常", "故障"][(j + k) % 5],
                doc_no="资料-%s-%02d.pdf" % (v["no"], k + 1), remark="按船检要求建立设备档案",
                create_time=mdt(200), update_time=mdt(30))
            vdevices[nm].append((did, dname, sysname))

    # FR-01 安全隐患知识库
    hazards = [
        ("设备故障", "主机冷却水温异常", "中", "主机冷却水温度超过 95℃ 或波动超过 ±5℃，冷却系统无法稳定运行。",
         "每班巡查膨胀水箱液位与水温表，淡水冷却器每季度清洗除垢。",
         "立即降速运行，检查节温器与水泵，24 小时内完成排查并更换失效件。",
         "2026-08 琼港航海口101 主机高温报警，节温器卡滞导致停航 4 小时。", "工作保障艇,航标管理船"),
        ("设备故障", "舵机液压系统渗漏", "高", "舵机液压油管、接头及油缸出现渗油，舵角响应滞后或打舵不到位。",
         "每航次检查舵机舱油位与管路，发现油渍立即记录并检测压力。",
         "禁止开航，更换密封件与受损油管，压力试验合格后报船检确认。",
         "2026-06 某航标管理船因舵机渗漏失去操纵，险情被及时处置。", "航标管理船,疏浚船,打捞船"),
        ("设备故障", "发电机组起动困难", "中", "起动马达连续两次无法带动柴油机，或起动后怠速不稳、冒黑烟。",
         "起动机每月空载试运转一次，蓄电池电压低于 24V 即充电或更换。",
         "检查起动马达、蓄电池与燃油供给，48 小时内完成修复并记录。",
         "2026-05 应急抢险船停航待命期间发电机组无法起动，延误出动。", "应急抢险船,趸船,工程船"),
        ("设备故障", "锚机刹车失灵", "高", "抛锚作业中锚机刹车无法保持锚链张力，锚链自行滑出。",
         "作业前检查刹车带磨损量与油污，每半年调整刹车间隙。",
         "更换刹车带并调整间隙，经空载与负载试验合格后方可作业。",
         "2026-04 疏浚船抛锚时锚链滑出 15m，未造成人员伤亡。", "疏浚船,工程船,打捞船"),
        ("设备故障", "AIS 信号丢失", "中", "AIS 终端连续 10 分钟以上无船舶动态输出，监控平台显示离线。",
         "每日核对平台在线状态，天线馈线接头每季度检查紧固与防水。",
         "24 小时内查明原因；硬件损坏的报修，软件参数错误的现场重置。",
         "2026-09 两艘船舶 AIS 天线馈线进水导致离线 2 天。", "港航管理船,工作保障艇,测量船"),
        ("设备故障", "船舶电站绝缘降低", "高", "配电板绝缘监测报警，绝缘电阻低于 0.5MΩ。",
         "每月测量主配电板绝缘电阻，潮湿季节增加烘干除湿。",
         "立即排查受潮回路与破损电缆，绝缘恢复至 1MΩ 以上并经轮机长确认。",
         "2026-03 某船机舱进水受潮导致全船失电。", "ship_all"),
        ("设备故障", "螺旋桨缠绕异物", "高", "航速明显下降、主机负荷升高、船体异常振动。",
         "避免在漂浮物密集水域低速航行，作业后检查尾轴密封与振动。",
         "停航检查、清除缠绕物，检查尾轴密封与螺旋桨有无变形。",
         "2026-07 疏浚船在回旋水域吸入渔网，主机超负荷保护停机。", "疏浚船,打捞船,工程船"),
        ("设备故障", "消防泵无法启动", "高", "应急启动消防泵后无出水或压力低于 0.25MPa。",
         "每月试运转消防泵，检查吸入口滤器与出口阀位。",
         "立即修复或启用备用泵，48 小时内完成检修并复试出水压力。",
         "2026-10 检查发现消防泵出口阀锈死，应急出水失效。", "ship_all"),
        ("操作风险", "靠离泊未落实船岸联系", "中", "靠离泊前未与码头确认泊位、缆绳与带缆人员，未执行联系确认制。",
         "靠离泊前 30 分钟完成船岸联系并填写联系确认单。",
         "组织船员重新学习靠离泊操作规程，责任人书面检讨。",
         "2026-05 靠泊过程中缆绳崩断，因联系不畅延误处置。", "ship_all"),
        ("操作风险", "疏浚作业未按分层开挖", "中", "施工中一次开挖厚度超过设计分层厚度，边坡出现坍塌。",
         "按设计分层厚度与走向施工，质检员每班复核开挖断面。",
         "立即停工整改，回填坍塌部位，重新交底后方可复工。",
         "2026-06 某疏浚区边坡坍塌约 120m³，返工增加成本 3.6 万元。", "疏浚船,工程船"),
        ("操作风险", "值班人员脱岗", "高", "航行值班期间驾驶台无人值守或值班人员从事与值班无关事务。",
         "严格执行值班交接班制度，船舶动态监控抽查值班情况。",
         "对责任人进行安全考核扣分，全船通报并加强夜间抽查。",
         "2026-08 夜航抽查发现驾驶台无人，船舶偏离计划航线。", "ship_all"),
        ("操作风险", "有限空间作业未检测", "高", "进入空舱、油舱等有限空间前未进行氧含量与有害气体检测。",
         "有限空间作业实行审批制，进入前 30 分钟内检测并保持通风。",
         "立即停止作业，补充检测与监护人员，重新审批后作业。",
         "2026-02 油舱清舱作业未检测，作业人员出现缺氧症状。", "ship_all"),
        ("操作风险", "防污染措施不到位", "中", "加油、驳油作业未布设围油栏，油污水未按规定收集。",
         "加油作业前布设围油栏并填写防污染检查表。",
         "补齐防污染设施，油污水交有资质单位接收并留存凭证。",
         "2026-07 加油时滴漏约 2L 柴油入水，被海事部门警示。", "ship_all"),
        ("航行隐患", "夜间航标灯光失常", "高", "航标灯夜间不发光或闪光周期与公布参数不符。",
         "遥测系统每 2 小时轮询灯质，夜间巡航目视核对灯质。",
         "24 小时内更换灯具或蓄电池，恢复后核查灯质参数并上报。",
         "2026-09 琼州海峡 3 号灯浮连续两夜不亮，影响夜航船舶。", "航标管理船"),
        ("航行隐患", "航道内非法渔网碍航", "中", "航道范围内存在渔网、渔具等碍航物，通航宽度受影响。",
         "每日巡航并联合渔业部门清理，重点水域加密巡查。",
         "即时清除碍航物，登记位置并纳入重点巡查清单。",
         "2026-08 主航道发现延绳钓 200m，码头调度临时调整航线。", "ship_all"),
        ("航行隐患", "浅点水深不足", "高", "实测水深小于维护水深，富裕水深不足 0.5m。",
         "按月测量重点浅区，汛期加密至每周一次。",
         "立即发布航行通告，安排疏浚或设标警示，跟踪复测。",
         "2026-07 回旋水域浅点实测 4.1m，低于维护水深 0.6m。", "疏浚船,测量船"),
        ("航行隐患", "能见度不良未降速", "高", "能见度小于 1000m 时未按规定降速、鸣放声号或未加强瞭望。",
         "雾季每日接收气象预警，能见度不良时执行雾航规定。",
         "组织雾航专项培训，加装雷达与雾笛，落实船长负责制。",
         "2026-01 大雾期间两船险些碰撞，被通报批评。", "ship_all"),
        ("航行隐患", "船舶超载航行", "高", "实际载货量或载客数超过证书核定，吃水超过核定干舷。",
         "开航前核对载重线与核定载量，装货作业由大副复核。",
         "立即减载至核定载量，责任人停职学习，纳入船舶黑名单考核。",
         "2026-04 某工作船超载 12% 出港被查。", "ship_all"),
        ("维修缺陷", "维保记录缺失", "中", "设备维保后未记录项目、工时、更换件与验收人，台账不闭环。",
         "维保完成当日录入系统，纸质记录与系统一致。",
         "7 日内补齐记录并追溯验收，责任班组纳入月度考核。",
         "2026-09 抽查 10 台设备，3 台维保记录空白。", "ship_all"),
        ("维修缺陷", "备件以次充好", "高", "更换的备件无合格证、型号与图纸不符或为非原厂件。",
         "备件入库验收核对合格证与型号，关键件留存质保书。",
         "立即更换合格备件，追责采购环节，供货方列入不良名单。",
         "2026-06 主机高压油泵更换非原厂件，2 个月后再次损坏。", "ship_all"),
        ("维修缺陷", "轴系对中偏差", "中", "维修后轴系对中偏差超过 0.05mm，运行中出现异常振动。",
         "轴系拆装后按工艺要求做对中检查并记录数据。",
         "重新对中并做系泊试验，振动值合格后方可投入运行。",
         "2026-05 尾轴修理后振动超标，返工对中两次。", "疏浚船,工作保障艇"),
        ("维修缺陷", "防腐涂层修补不合格", "低", "除锈等级未达 Sa2.5 或涂装间隔时间不足，涂层出现起泡脱落。",
         "按涂装工艺控制除锈等级、温湿度与涂装间隔。",
         "15 日内铲除缺陷漆膜重新涂装，留存过程影像。",
         "2026-10 船体外板局部涂层起泡，面积约 6m²。", "ship_all"),
        ("维修缺陷", "电气接线错误", "高", "检修后接线相序错误、接地缺失或标识与实际不符。",
         "电气检修执行工作票与双人复核，送电前测量绝缘与相序。",
         "立即断电纠正接线，重新送电试验并完善回路标识。",
         "2026-03 发电机组检修后相序接反，辅机无法并车。", "ship_all"),
    ]
    hz_cat_code = {"设备故障": "01", "操作风险": "02", "航行隐患": "03", "维修缺陷": "04"}
    hz_judge = {
        "设备故障": "运行参数超出设备说明书允许范围，或设备无法完成规定功能，现场检查与监测数据可复现即判定为存在。",
        "操作风险": "作业记录、现场观察或监控抽查发现与操作规程不符的行为，且未采取有效补救措施即判定为存在。",
        "航行隐患": "实测或巡航数据与航道维护标准、通航规定不符，且可能影响船舶正常通航即判定为存在。",
        "维修缺陷": "维保验收记录、过程影像或复验数据不满足工艺与标准要求即判定为存在。",
    }
    for i, (cat, name, lvl, desc, prev, rect, case, ships) in enumerate(hazards):
        code = "HZ%s%04d" % (hz_cat_code[cat], i + 1)
        judge = hz_judge[cat]
        ts["mro_hazard_kb"].add(
            hazard_code=code, hazard_category=cat, hazard_name=name, hazard_desc=desc,
            risk_level=lvl, judge_criteria=judge, prevention=prev, rectify_requirement=rect,
            typical_case=case,
            applicable_ship_type="全部船型" if ships == "ship_all" else ships,
            version="v1.%d" % (i % 3), use_count=2 + (i * 3) % 17,
            status="有效" if i % 11 != 9 else "停用", remark="来源于历年检查与故障复盘",
            create_time=mdt(240 - i), update_time=mdt(60 - i % 50))

    # FR-02 安全检查模板（检查类型 × 船型）
    tpls = [("日常检查", "工作保障艇", 12), ("日常检查", "航标管理船", 14),
            ("专项检查", "疏浚船", 18), ("专项检查", "测量船", 16),
            ("年度检查", "航标管理船", 26), ("年度检查", "应急抢险船", 24)]
    for i, (ct, vt, cnt) in enumerate(tpls):
        ts["mro_check_tpl"].add(
            tpl_no="MB%02d" % (i + 1), tpl_name="%s%s检查表" % (vt, ct),
            check_type=ct, vessel_type=vt, item_count=cnt,
            standard_ref="《内河船舶法定检验技术规则》(2023) 及企业机务管理细则",
            version="v2.%d" % (i % 2), effective_date=md(300 - i * 10),
            status="启用" if i != 5 else "停用", remark="按检查类型与船型唯一启用",
            create_time=mdt(320), update_time=mdt(80))

    # FR-02 检查单 + 检查项
    item_pool = ["主机运行工况", "辅机与电站", "舵机与操舵装置", "锚泊设备", "消防救生设备",
                 "航行信号灯与号型", "AIS 与北斗终端", "船体结构与水密", "防污染设备",
                 "值班与记录", "应急演练落实", "证书与船员配备"]
    cseq = 0
    for ci in range(60):
        v = vvessels[ci % len(vvessels)]
        j, nm, uu = v["j"], v["name"], v["unit"]
        vt = vtypes[ci % len(vtypes)] or "工作保障艇"
        ctype = ["日常检查", "专项检查", "年度检查"][ci % 3]
        chk_date = md(ci * 5 + (ci % 4))
        cseq += 1
        total = 10 + (ci % 5) * 2
        issues = (ci * 3) % 5
        passed = total - issues
        if passed == total:
            concl = "合格"
        elif passed >= total - 2:
            concl = "基本合格"
        else:
            concl = "不合格"
        st = ["已闭环", "待整改", "待复查", "已闭环", "草稿", "已作废"][ci % 6]
        high = 1 if issues >= 3 and ci % 2 == 0 else 0
        check_no = "SC%s%s%03d" % (v["no"], chk_date.replace("-", ""), (ci % 900) + 1)
        cid = ts["mro_safety_check"].add(
            check_no=check_no, ship_id=v["id"], ship_name=nm, vessel_no=v["no"],
            vessel_type=vt, unit_name=uu, check_type=ctype, check_date=chk_date,
            check_org=["海口航标处机务科", "省中心船舶管理科", "第三方船检机构"][ci % 3],
            checkers=["陈海生、林志远", "王德发、李振华", "周文斌、黄海涛"][ci % 3],
            standard_ref="《内河船舶法定检验技术规则》(2023)",
            total_items=total, pass_items=passed, issue_count=issues, high_risk_count=high,
            conclusion=concl, status=st,
            overdue_days=(ci % 4) * 3 if st in ("待整改", "待复查") else 0,
            duplicate_flag="否",
            close_date=md(ci * 5 - 6) if st == "已闭环" else None,
            attachment="检查表-%s.pdf" % check_no[-6:], remark="按模板逐项检查",
            create_time=mdt(ci * 5 + 2), update_time=mdt(max(0, ci * 5 - 3)))
        n_items = min(6, issues + 2)
        for k in range(n_items):
            iname = item_pool[(ci + k) % len(item_pool)]
            failed = k < issues
            rl = ["高", "中", "低"][(ci + k) % 3] if failed else None
            deadline = None
            if failed:
                deadline = (datetime.date.fromisoformat(chk_date) + datetime.timedelta(
                    days={"高": 3, "中": 7, "低": 15}[rl])).isoformat()
            ires = "不合格" if failed else ("不适用" if k == n_items - 1 and ci % 7 == 0 else "合格")
            if failed:
                ist = {"已闭环": "复查通过", "待复查": "已整改", "待整改": "待整改",
                       "草稿": "待整改", "已作废": "待整改"}[st]
                rc = {"复查通过": "通过", "已整改": "未复查", "待整改": "未复查"}[ist]
            else:
                ist, rc = None, "未复查"
            overdue = "是" if (failed and st == "待整改" and ci % 3 == 0) else "否"
            ts["mro_safety_check_item"].add(
                check_id=cid, check_no=check_no, ship_id=v["id"], ship_name=nm,
                item_name=iname, hazard_id=(hash(iname) % 24) + 1,
                hazard_name=hazards[(ci + k) % len(hazards)][1],
                check_result=ires,
                issue_desc=("实测与标准不符，存在安全隐患。" if failed else None),
                risk_level=rl, rectify_deadline=deadline,
                rectify_owner=("轮机长 " + ["张伟", "李强", "王磊", "刘洋"][k % 4]) if failed else None,
                overdue_flag=overdue,
                rectify_result=("已更换失效部件并试验合格。" if failed and ist in ("已整改", "复查通过") else None),
                rectify_date=((datetime.date.fromisoformat(deadline) - datetime.timedelta(days=1)).isoformat()
                              if failed and ist in ("已整改", "复查通过") else None),
                recheck_result=rc,
                rechecker="机务科复查员" if rc == "通过" else None,
                recheck_at=mdt(max(0, ci * 5 - 4)) if rc == "通过" else None,
                item_status=ist, remark="按检查表逐项记录",
                create_time=mdt(ci * 5 + 2), update_time=mdt(max(0, ci * 5 - 3)))

    # FR-05 维保项目配置 + 维保计划
    plan_types = [("保养", "按运行小时", 250.0), ("保养", "按日历天", 90.0),
                  ("维修", "按日历天", 180.0), ("大修", "按运行小时", 6000.0)]
    mseq = 0
    mi_seq = 0
    for vi, v in enumerate(vvessels):
        j, nm, uu = v["j"], v["name"], v["unit"]
        for k, (did, dname, dsys) in enumerate(vdevices[nm][:2]):
            mtype, ctype, cval = plan_types[(j + k) % len(plan_types)]
            mi_seq += 1
            item_name = {"保养": "%s定期保养" % dname, "维修": "%s故障检修" % dname,
                         "大修": "%s大修" % dname}[mtype]
            last_date = md(20 + (j * 13 + k * 40) % 260)
            ts["mro_maint_item"].add(
                item_no="WB%s%02d" % (v["no"], mi_seq), ship_id=v["id"], ship_name=nm,
                vessel_no=v["no"], device_id=did, device_name=dname, item_name=item_name,
                maint_type=mtype, cycle_type=ctype, cycle_value=cval,
                vendor_cycle=cval * 1.1, last_date=last_date,
                last_runtime=round(600 + (j * 71 + k * 300) % 5200, 1),
                duty_team="%s轮机组" % uu, std_hours=4.0 + (k % 3) * 2,
                est_cost=round(1800 + (j % 6) * 950 + k * 600, 2),
                spare_name=["机油滤芯", "海水泵叶轮", "高压油管", "刹车带"][(j + k) % 4],
                advise_cycle=round(cval * (0.85 if j % 3 == 0 else 1.0), 1),
                advise_reason="近 12 个月故障频次偏高，建议缩短周期" if j % 3 == 0 else "按厂家周期执行",
                status="启用", remark="维保计划自动生成的配置来源",
                create_time=mdt(280), update_time=mdt(120))
            # 每个配置生成 2 条计划
            for p in range(2):
                mseq += 1
                planned = md(-(p * 20) + (j % 15) - 10)  # 部分未来、部分已过期
                pd = datetime.date.fromisoformat(planned)
                if pd < MRO_NOW_DATE:
                    pst = ["已完成", "已完成", "已逾期", "已取消"][(j + p) % 4]
                else:
                    pst = ["待执行", "待执行", "执行中"][(j + p) % 3]
                ts["mro_maint_plan"].add(
                    plan_no="MP%s%s%03d" % (v["no"], planned.replace("-", "")[:6], mseq),
                    ship_id=v["id"], ship_name=nm, vessel_no=v["no"], unit_name=uu,
                    device_id=did, device_name=dname, device_system=dsys,
                    maint_type=mtype, item_name=item_name, planned_date=planned,
                    cycle_days=int(cval) if ctype == "按日历天" else 0,
                    basis=["厂家周期", "运行时长", "故障频次"][(j + p) % 3],
                    source="系统自动" if j % 3 else "人工创建", status=pst,
                    remind_date=(pd - datetime.timedelta(days=7)).isoformat(),
                    exec_user="轮机长 %s" % ["张伟", "李强", "王磊"][(j + p) % 3],
                    actual_date=(pd + datetime.timedelta(days=1)).isoformat() if pst == "已完成" else None,
                    work_content="%s：%s，更换耗材并试验运转。" % (dname, item_name),
                    cost=round(1600 + (j % 7) * 800 + p * 300, 2) if pst == "已完成" else None,
                    req_no=("LY%04d" % (mseq % 40 + 1)) if pst == "已完成" else None,
                    approve_status="已审批" if pst in ("已完成", "执行中") else "待审批",
                    remark="按维保周期自动排程",
                    create_time=mdt(120 - p * 20), update_time=mdt(max(0, 60 - p * 15)))

    # FR-08 能耗记录（按船按月）+ 能耗标杆
    for vi, v in enumerate(vvessels):
        j, nm, uu = v["j"], v["name"], v["unit"]
        vt = vtypes[vi] or "工作保障艇"
        for m in range(4):
            work_type = "疏浚作业" if vt in ("疏浚船", "工程船") else (
                "测量" if vt == "测量船" else ("航行" if m % 3 else "待命"))
            fuel = round(1200 + (j * 97 + m * 260) % 5200, 2)
            power = round(80 + (j * 17 + m * 30) % 620, 2)
            dist = round(180 + (j * 23 + m * 70) % 900, 2)
            hours = round(60 + (j * 7 + m * 11) % 150, 2)
            vol = round(0 if work_type != "疏浚作业" else 4000 + (j * 311 + m * 900) % 16000, 2)
            fprice, eprice = 7.35, 0.78
            etotal = round(fuel * 1.224 + power * 0.1229, 2)
            ts["mro_energy"].add(
                record_no="NL%s%d%02d" % (v["no"], 2026, m + 1), ship_id=v["id"], ship_name=nm,
                vessel_no=v["no"], unit_name=uu, stat_date=md(m * 30 + 5),
                voyage_no="HC2026%03d" % (m * 7 + j % 6 + 1), work_type=work_type,
                fuel_type="0#柴油", fuel_qty=fuel, power_qty=power,
                fuel_price=fprice, power_price=eprice, voyage_distance=dist,
                work_hours=hours, work_volume=vol, energy_total=etotal,
                navigate_unit=round(fuel / dist, 3) if dist else None,
                volume_unit=round(fuel / vol, 4) if vol else None,
                data_source=["人工填报", "加油记录", "批量导入"][(j + m) % 3],
                status="已归档" if m >= 1 else "草稿", remark="按月汇总填报",
                create_time=mdt(m * 30 + 3), update_time=mdt(m * 30))
    for i, (vt, wt, pv) in enumerate([
            ("疏浚船", "疏浚作业", 0.34), ("疏浚船", "航行", 5.50), ("工程船", "疏浚作业", 0.42),
            ("航标管理船", "航行", 6.50), ("工作保障艇", "航行", 5.60),
            ("测量船", "测量", 6.20), ("应急抢险船", "待命", 5.40),
            ("打捞船", "航行", 6.80), ("港航管理船", "航行", 5.90), ("趸船", "待命", 5.20)]):
        ts["mro_energy_benchmark"].add(
            benchmark_no="BZ%02d" % (i + 1), ship_type=vt, work_type=wt, period="年度",
            stat_year=2026, benchmark_value=pv, unit="L/n mile" if wt != "疏浚作业" else "kgce/m³",
            source=["上级指标", "历史均值", "人工配置"][i % 3],
            effective_date="2026-01-01", status="启用", remark="按船型与作业类型分档",
            create_time=mdt(330), update_time=mdt(300))

    # FR-03 挖泥作业统计（疏浚/工程船，按班次）
    dredgers = [(v, vtypes[i]) for i, v in enumerate(vvessels)
                if vtypes[i] in ("疏浚船", "工程船")]
    if not dredgers:
        dredgers = [(vvessels[0], "疏浚船")]
    stat_seq = 0
    for di, (v, vt) in enumerate(dredgers):
        j, nm, uu = v["j"], v["name"], v["unit"]
        for day in range(12):
            for shift in ("白班", "夜班"):
                stat_seq += 1
                work_h = round(8.0 if shift == "夜班" else 10.0, 2)
                standby = round((di * 0.3 + day * 0.25) % 3.2, 2)
                run_h = round(work_h - standby, 2)
                vol = round(run_h * (240 + (j + day) % 90), 2)
                fuel = round(run_h * (58 + (di + day) % 22), 2)
                power = round(run_h * (26 + day % 12), 2)
                fprice, eprice = 7.35, 0.78
                cost = round(fuel * fprice + power * eprice, 2)
                prod = round(vol / run_h, 2)
                level = "优" if prod >= 300 else ("良" if prod >= 240 else
                                                  ("一般" if prod >= 180 else "偏低"))
                ts["mro_dredge_efficiency"].add(
                    stat_no="WD%s%02d%02d" % (v["no"], day + 1, 1 if shift == "白班" else 2),
                    ship_id=v["id"], ship_name=nm, vessel_no=v["no"], unit_name=uu,
                    task_name="琼州海峡%s疏浚工程" % ["主航道", "回旋水域", "浅点"][(j + day) % 3],
                    stat_date=md(day), shift=shift, work_hours=work_h, running_hours=run_h,
                    standby_hours=standby, volume=vol, fuel_qty=fuel, power_qty=power,
                    fuel_price=fprice, power_price=eprice,
                    time_util=round(run_h / work_h * 100, 2),
                    stop_rate=round(standby / work_h * 100, 2),
                    hour_productivity=prod, productivity=round(vol / work_h, 2),
                    ship_productivity=round(vol / work_h * 24, 2),
                    unit_energy=round((fuel * 1.224 + power * 0.1229) / vol, 4),
                    cost=cost, efficiency_level=level,
                    status="已归档" if day > 1 else "草稿", remark="按班次填报，含停工等待时间",
                    create_time=mdt(day + 1), update_time=mdt(day))

    # FR-04 技术状态评估
    for vi, v in enumerate(vvessels):
        j, nm, uu = v["j"], v["name"], v["unit"]
        age = 1 + (j * 3) % 12
        base_score = 96 - age * 2.4 - (j % 5) * 1.6
        scores = [round(max(52, base_score + dlt), 2) for dlt in
                  ((j % 5) - 2, (j % 3) - 1, ((j * 2) % 5) - 2, ((j * 3) % 5) - 2, ((j * 4) % 5) - 2)]
        health = round(sum(scores) / 5, 2)
        aging = round(min(95, age * 6.2 + (j % 4) * 1.8), 2)
        risk = "良好" if health >= 85 else ("关注" if health >= 72 else
                                            ("预警" if health >= 60 else "严重"))
        st = ["已确认", "已确认", "待确认", "已替代", "已过期"][(j + 2) % 5]
        ts["mro_tech_status_eval"].add(
            eval_no="TE%s%s" % (v["no"], md(30 + j % 20).replace("-", "")),
            ship_id=v["id"], ship_name=nm, vessel_no=v["no"], unit_name=uu,
            eval_date=md(30 + j % 20), model_version="mro-ts-v1.%d" % (j % 3 + 1),
            main_score=scores[0], aux_score=scores[1], nav_score=scores[2],
            aid_score=scores[3], hull_score=scores[4], health_index=health, aging_degree=aging,
            risk_level=risk,
            eval_conclusion="全船健康指数 %.2f，%s；%s" % (
                health, risk,
                "主机得分偏低，建议结合年度维保安排检修" if scores[0] < 80 else "各系统技术状态均衡，可正常使用"),
            maint_advice=("建议 3 个月内安排主机大修，同步更换高压油泵与喷油器。"
                          if risk in ("预警", "严重") else
                          "按厂家周期执行定期保养，重点关注冷却与润滑系统。"),
            status=st, eval_user="机务工程师 周文斌",
            confirm_user="机务科科长" if st == "已确认" else None,
            report_file="评估报告-%s.pdf" % v["no"], remark="模型输出，已人工复核",
            create_time=mdt(30 + j % 20), update_time=mdt(25 + j % 15))

    # FR-06 备件消耗预测
    parts = [("海水泵叶轮", "橡胶 Φ120", "辅机设备", "易损件"), ("高压油管", "DN8 L=1.2m", "主机系统", "常用件"),
             ("机油滤芯", "YC-3316", "主机系统", "易损件"), ("刹车带", "M16-80", "船体结构", "易损件"),
             ("航行灯泡", "12V 55W", "助航设施", "易损件"), ("AIS天线", "VHF 1.2m", "导航设备", "关键备件"),
             ("起动马达", "24V 4.5kW", "辅机设备", "关键备件"), ("尾轴密封圈", "Φ90", "船体结构", "常用件"),
             ("发电机调压板", "AVR-64", "辅机设备", "关键备件"), ("液压油缸密封件", "Φ63", "主机系统", "常用件")]
    fseq = 0
    for vi, v in enumerate(vvessels):
        j, nm, uu = v["j"], v["name"], v["unit"]
        for k in range(2):
            pname, pspec, psys, ptype = parts[(j * 2 + k) % len(parts)]
            hist = round(4 + (j + k * 3) % 26, 2)
            fc = round(hist * (0.75 + (j % 5) * 0.08), 2)
            stock = round((j * 3 + k * 5) % 30, 2)
            fseq += 1
            period = ["未来1个月", "未来3个月", "未来6个月", "未来12个月"][(j + k) % 4]
            conf = "高" if hist >= 18 else ("中" if hist >= 9 else "低")
            cst = ["待确认", "已采纳", "已采纳", "待确认", "已忽略", "已过期"][(j + k) % 6]
            ts["mro_spare_part_forecast"].add(
                forecast_no="PF2026%04d" % fseq, ship_id=v["id"], ship_name=nm,
                vessel_no=v["no"], part_name=pname, part_spec=pspec, device_system=psys,
                part_type=ptype, forecast_period=period, history_qty=hist, forecast_qty=fc,
                qty_unit="件",
                replace_node=md(-((j + k) % 60)),
                confidence=conf, stock_qty=stock,
                suggest_qty=max(0.0, round(fc - stock, 2)),
                model_version="mro-sp-v1.%d" % (j % 3 + 1), gen_time=mdt(7 + j % 10),
                confirm_status=cst,
                ignore_reason="库存充足，暂不采购" if cst == "已忽略" else None,
                remark="基于近 24 个月消耗与运行时长推算",
                create_time=mdt(7 + j % 10), update_time=mdt(5 + j % 5))

    # FR-09 维修技改建议
    advices = [
        ("主机系统", "大修", "高", "2027年汛前", "主机累计运行超过 12000h，缸套磨损接近极限，建议整机大修并更换缸套、活塞环与轴瓦。",
         86.0, "按同类机型大修定额测算"),
        ("辅机设备", "更新改造", "中", "2027年下半年", "柴油发电机组已使用 12 年，备件停产且故障频次上升，建议更换为新型电控机组。",
         62.0, "含机组采购、安装调试与旧机处置"),
        ("导航设备", "更新改造", "中", "2027年一季度", "AIS 终端协议版本偏旧，建议升级为支持北斗三号的 Class A 双模终端。",
         18.5, "按省中心统一采购单价测算"),
        ("助航设施", "维修", "低", "2026年12月", "航行信号灯灯质衰减超标，建议更换 LED 光源并校核闪光周期。",
         3.2, "含灯具与安装工时"),
        ("船体结构", "维修", "高", "2026年12月", "船体外板测厚接近换新极限，建议进坞除锈、换板并整体涂装。",
         128.0, "按坞修报价与测厚结果测算"),
        ("主机系统", "维修", "中", "2027年3月", "齿轮箱异响并伴随油温升高，建议解体检查齿面点蚀情况。",
         24.0, "含解体、备件与试验"),
        ("船体结构", "更新改造", "中", "2028年", "船舶服役年限接近 25 年，建议开展延寿评估或启动更新计划。",
         980.0, "按新建同型船造价 60% 估算"),
        ("辅机设备", "维修", "低", "2027年5月", "空压机排气压力不足，建议更换活塞环与气阀组件。",
         6.8, "含备件与调试"),
        ("导航设备", "维修", "低", "2026年12月", "北斗终端定位漂移，建议更换天线并做静态比对。",
         4.5, "含天线与检定费"),
        ("助航设施", "更新改造", "低", "2027年三季度", "雷达应答器响应距离不足，建议整体更换并纳入年度检验。",
         12.0, "按设备报价测算"),
    ]
    for i, (dsys, ftype, nec, timing, content, budget, note) in enumerate(advices):
        v = vvessels[i % len(vvessels)]
        st = ["待审核", "已采纳", "待审核", "已否决", "已过期"][i % 5]
        ts["mro_repair_forecast"].add(
            advice_no="RF%s2026%03d" % (v["no"], i + 1), ship_id=v["id"], ship_name=v["name"],
            vessel_no=v["no"], unit_name=v["unit"], device_system=dsys,
            forecast_type=ftype, necessity=nec, best_timing=timing, content=content,
            budget_value=budget, budget_note=note,
            plan_desc="纳入下一年度维修改造项目库，按预算审批流程实施。" if ftype != "维修"
            else "结合年度维保计划同步实施，减少停航时间。",
            basis_desc="依据技术状态评估结果、故障统计与设备寿命曲线综合判定。",
            model_version="mro-rf-v1.%d" % (i % 3 + 1), gen_time=mdt(15 + i),
            audit_status=st, audit_user="机务科科长" if st in ("已采纳", "已否决") else None,
            audit_time=mdt(10 + i) if st in ("已采纳", "已否决") else None,
            reject_reason="本年度预算不安排" if st == "已否决" else None,
            remark="模型建议仅供参考，需人工审核", create_time=mdt(15 + i), update_time=mdt(8 + i))

    # 生命周期事件 + FR-07 全生命周期台账
    stages = ["购置", "登记注册", "运行使用", "维护保养", "故障维修", "技术改造", "退役报废"]
    for vi, v in enumerate(vvessels):
        j, nm, uu = v["j"], v["name"], v["unit"]
        seq = 0
        # 购置
        seq += 1
        ts["mro_lifecycle"].add(
            event_no="LC%s%s%03d" % (v["no"], v["fd"].replace("-", ""), seq), ship_id=v["id"],
            ship_name=nm, vessel_no=v["no"], unit_name=uu, stage="购置", event_date=v["fd"],
            event_type="船舶购置交付", event_desc="%s 由 %s 建造交付，落实船检证书与船舶登记。" % (
                nm, ["中船黄埔文冲", "江苏金陵船厂", "上海沪东中华"][j % 3]),
            cost=round((1200 + (j % 9) * 380) * 10000, 2), doc_no="交付验收单-%s.pdf" % v["no"],
            operator="船舶管理科 李振华", related_biz="船舶台账", data_source="人工补录",
            source_flag="是", remark="历史资料补录", create_time=mdt(700), update_time=mdt(690))
        # 登记注册
        seq += 1
        ts["mro_lifecycle"].add(
            event_no="LC%s%s%03d" % (v["no"], v["fd"].replace("-", ""), seq), ship_id=v["id"],
            ship_name=nm, vessel_no=v["no"], unit_name=uu, stage="登记注册",
            event_date=md(600 - j % 40), event_type="船舶登记与证书签发",
            event_desc="完成船舶所有权登记、国籍证书与最低安全配员证书签发。",
            cost=round((3.6 + (j % 5) * 0.8) * 10000, 2), doc_no="登记证书-%s.pdf" % v["no"],
            operator="船舶管理科 陈海生", related_biz="船舶台账", data_source="人工补录",
            source_flag="是", remark="证书到期前 3 个月提醒", create_time=mdt(600), update_time=mdt(590))
        # 维护保养（近两年每季度）
        for q in range(6):
            seq += 1
            ts["mro_lifecycle"].add(
                event_no="LC%s%s%03d" % (v["no"], md(30 + q * 90).replace("-", ""), seq),
                ship_id=v["id"], ship_name=nm, vessel_no=v["no"], unit_name=uu,
                stage="维护保养", event_date=md(30 + q * 90), event_type="定期保养",
                event_desc="按维保计划完成主机、辅机与电气系统定期保养，更换易损件。",
                cost=round((1.2 + (j % 7) * 0.6 + q * 0.15) * 10000, 2),
                doc_no="保养记录-%s-%d.pdf" % (v["no"], q + 1),
                operator="轮机长 %s" % ["张伟", "李强", "王磊"][(j + q) % 3],
                related_biz="MP%s%s%03d" % (v["no"], md(30 + q * 90).replace("-", "")[:6], 1),
                data_source="系统自动", source_flag="否", remark="维保计划完成后自动写入",
                create_time=mdt(30 + q * 90), update_time=mdt(30 + q * 90))

    # FR-07 故障记录
    fault_items = [("主机系统", "主机冷却水温过高报警", "重大", "是", 6.5),
                   ("辅机设备", "发电机组起动失败", "一般", "是", 3.0),
                   ("导航设备", "AIS 终端离线", "一般", "否", 0.0),
                   ("助航设施", "航行信号灯不亮", "一般", "否", 0.0),
                   ("船体结构", "舵机液压油渗漏", "重大", "是", 11.5),
                   ("主机系统", "主机异响伴振动超标", "重大", "是", 18.0),
                   ("辅机设备", "空压机排气压力不足", "一般", "否", 0.0),
                   ("船体结构", "锚机刹车打滑", "重大", "是", 4.5)]
    fz_seq = 0
    for vi, v in enumerate(vvessels):
        j, nm, uu = v["j"], v["name"], v["unit"]
        did, dname, dsys = vdevices[nm][0]
        for k in range(2):
            fz_seq += 1
            sysname, desc, lvl, stop, hours = fault_items[(j + k * 3) % len(fault_items)]
            disc = 5 + (j * 3 + k * 11) % 200
            fst = ["已关闭", "已修复", "处理中", "待处理", "已关闭", "误报"][(j + k) % 6]
            fix = None if fst in ("处理中", "待处理", "误报") else mdt(max(0, disc - 1))
            ts["mro_fault"].add(
                fault_no="GZ%s%s%02d" % (v["no"], md(disc).replace("-", ""), k + 1),
                ship_id=v["id"], ship_name=nm, vessel_no=v["no"], unit_name=uu,
                device_id=did, device_name=dname, discover_time=mdt(disc),
                fault_desc=desc + "，值班人员发现后立即报告轮机长并采取应急措施。",
                fault_level=lvl, stop_flag=stop, stop_hours=hours,
                handle_way=("更换失效部件并试验合格" if fst in ("已关闭", "已修复")
                            else ("已联系厂家到场排查" if fst == "处理中" else None)),
                fix_time=fix,
                fault_cost=round(800 + (j % 6) * 1300 + k * 700, 2) if fix else None,
                related_plan_no=("MP%s%s%03d" % (v["no"], md(disc).replace("-", "")[:6], 1)
                                 if fst in ("已关闭", "已修复") else None),
                status=fst, register_user="轮机长 %s" % ["张伟", "李强", "王磊"][(j + k) % 3],
                repeat_flag="是" if (j + k) % 7 == 0 else "否",
                attachment="故障照片-%s.jpg" % v["no"], remark="误报不计入故障统计" if fst == "误报" else "已纳入故障统计",
                create_time=mdt(disc), update_time=mdt(max(0, disc - 1)))

    # ---- 养护物资管理（FR-01~FR-09）：分类 / 品规 / 批次 / 身份码 / 库存台账 /
    # 库存流水 / 入库 / 采购 / 领用 / 审核留痕 / 出库 / 核销 / 盘点 / 预测 / 异常线索 /
    # 成本统计 / 预警
    MAT_CAT1 = [("01", "航标器材"), ("02", "船用物资"), ("03", "养护耗材"),
                ("04", "应急器材"), ("05", "安全消防器材"), ("06", "维修工具")]
    MAT_CAT2 = {
        "01": [("01", "灯器"), ("02", "浮标"), ("03", "锚链"), ("04", "电池")],
        "02": [("01", "缆绳"), ("02", "油品"), ("03", "船用备件")],
        "03": [("01", "涂料"), ("02", "焊材"), ("03", "紧固件"), ("04", "清洁用品")],
        "04": [("01", "救生设备"), ("02", "堵漏器材")],
        "05": [("01", "消防器材"), ("02", "防护用品")],
        "06": [("01", "电动工具"), ("02", "量具")],
    }
    # (一级码, 二级码, 名称, 规格型号, 单位, 管理粒度, 有效期管理, ABC, 安全库存, 参考单价, 仓库, 生产厂家)
    MAT_SPECS = [
        ("01", "01", "LED航标灯器", "LT-200，射程 10 海里", "台", "单件管理", "否", "A", 2, 8600, "海口仓库", "上海航标仪器厂"),
        ("01", "01", "灯器太阳能板", "100W 单晶硅", "套", "单件管理", "否", "B", 4, 1280, "海口仓库", "晶科能源"),
        ("01", "01", "灯器蓄电池", "12V/100Ah 胶体", "个", "批次管理", "是", "A", 6, 1560, "海口仓库", "理士电池"),
        ("01", "02", "钢质浮标", "φ1.8m，红色", "套", "单件管理", "否", "A", 1, 26800, "秀英仓库", "广州航标厂"),
        ("01", "02", "浮标顶标", "十字形，反光膜", "个", "批次管理", "否", "B", 6, 420, "秀英仓库", "广州航标厂"),
        ("01", "02", "浮标链节", "φ28mm", "米", "批次管理", "否", "B", 50, 86, "秀英仓库", "青岛锚链公司"),
        ("01", "03", "锚链", "φ28mm，AM2 级", "米", "批次管理", "否", "A", 60, 128, "秀英仓库", "青岛锚链公司"),
        ("01", "03", "沉石", "2.5t 混凝土", "个", "单件管理", "否", "B", 2, 1800, "洋浦仓库", "海口预制构件厂"),
        ("01", "04", "锂电池组", "24V/200Ah", "套", "批次管理", "是", "A", 4, 6800, "海口仓库", "宁德时代"),
        ("01", "04", "碱性干电池", "5 号", "个", "批次管理", "是", "C", 200, 2.5, "海口仓库", "南孚电池"),
        ("02", "01", "尼龙缆绳", "φ20mm，三股", "米", "批次管理", "否", "B", 100, 32, "海口仓库", "泰州缆绳厂"),
        ("02", "01", "钢丝绳", "φ12mm，6×19", "米", "批次管理", "否", "B", 80, 26, "秀英仓库", "南通钢丝绳厂"),
        ("02", "02", "抗磨液压油", "46#", "升", "批次管理", "是", "A", 300, 18.6, "洋浦仓库", "中石化"),
        ("02", "02", "齿轮油", "85W/90", "升", "批次管理", "是", "B", 120, 22.4, "洋浦仓库", "中石化"),
        ("02", "02", "锂基润滑脂", "3# 15kg/桶", "千克", "批次管理", "是", "B", 60, 26, "洋浦仓库", "长城润滑油"),
        ("02", "03", "柴油滤芯", "MAN B&W 配套", "个", "批次管理", "否", "A", 12, 320, "海口仓库", "曼恩原厂"),
        ("02", "03", "海水泵叶轮", "φ120", "个", "批次管理", "否", "B", 6, 860, "海口仓库", "上海船用泵厂"),
        ("02", "03", "发电机组皮带", "B 型 2000mm", "条", "批次管理", "否", "B", 10, 145, "海口仓库", "盖茨"),
        ("03", "01", "环氧富锌底漆", "20kg/桶，灰", "千克", "批次管理", "是", "A", 200, 38, "海口仓库", "海虹老人"),
        ("03", "01", "氯化橡胶面漆", "20kg/桶，白", "千克", "批次管理", "是", "B", 150, 42, "海口仓库", "海虹老人"),
        ("03", "01", "涂料稀释剂", "X-7 型 18L", "升", "批次管理", "是", "C", 80, 16, "海口仓库", "海虹老人"),
        ("03", "02", "碳钢焊条", "J422 φ3.2", "千克", "批次管理", "否", "B", 100, 9.8, "秀英仓库", "天津大桥"),
        ("03", "02", "不锈钢焊条", "A102 φ3.2", "千克", "批次管理", "否", "C", 50, 32, "秀英仓库", "天津大桥"),
        ("03", "03", "不锈钢螺栓", "M12×60，304", "个", "批次管理", "否", "C", 1000, 2.8, "秀英仓库", "宁波紧固件"),
        ("03", "03", "六角螺母", "M12，镀锌", "个", "批次管理", "否", "C", 1200, 0.6, "秀英仓库", "宁波紧固件"),
        ("03", "03", "平垫圈", "φ12，镀锌", "个", "批次管理", "否", "C", 1500, 0.2, "秀英仓库", "宁波紧固件"),
        ("03", "04", "除锈剂", "500ml 喷罐", "个", "批次管理", "是", "C", 60, 18, "海口仓库", "回天新材"),
        ("03", "04", "工业抹布", "25kg/包", "千克", "批次管理", "否", "C", 80, 12, "海口仓库", "本地采购"),
        ("04", "01", "救生衣", "成人款，含哨子", "件", "单件管理", "否", "A", 20, 120, "海口仓库", "上海救生设备厂"),
        ("04", "01", "救生圈", "φ720mm，带绳", "个", "单件管理", "否", "B", 12, 180, "海口仓库", "上海救生设备厂"),
        ("04", "01", "气胀式救生筏", "6 人", "套", "单件管理", "是", "A", 2, 12800, "秀英仓库", "青岛海鸥"),
        ("04", "02", "堵漏木楔", "多规格套装", "套", "批次管理", "否", "B", 8, 320, "洋浦仓库", "宁波堵漏器材"),
        ("04", "02", "吸油毡", "400×500mm", "包", "批次管理", "否", "B", 30, 45, "洋浦仓库", "青岛中集"),
        ("04", "02", "围油栏", "600mm×100m", "套", "单件管理", "否", "A", 2, 8600, "洋浦仓库", "青岛中集"),
        ("05", "01", "手提式干粉灭火器", "MFZ/ABC4", "个", "单件管理", "是", "A", 12, 168, "海口仓库", "江荆消防"),
        ("05", "01", "灭火器箱", "双联装", "个", "单件管理", "否", "C", 6, 220, "海口仓库", "江荆消防"),
        ("05", "01", "消防水带", "φ65mm，20m", "条", "批次管理", "是", "B", 10, 260, "秀英仓库", "福建水带厂"),
        ("05", "02", "安全帽", "ABS，红色", "个", "单件管理", "否", "B", 30, 45, "海口仓库", "梅思安"),
        ("05", "02", "救生绳", "φ12mm，30m", "条", "批次管理", "否", "B", 12, 140, "海口仓库", "上海救生设备厂"),
        ("05", "02", "防护手套", "浸胶耐磨", "双", "批次管理", "否", "C", 60, 12, "海口仓库", "代尔塔"),
        ("06", "01", "手电钻", "13mm 750W", "台", "单件管理", "否", "B", 2, 680, "海口仓库", "博世"),
        ("06", "01", "角磨机", "100mm 850W", "台", "单件管理", "否", "B", 2, 420, "海口仓库", "博世"),
        ("06", "01", "电动扳手", "1/2 寸 18V", "台", "单件管理", "否", "B", 1, 1680, "海口仓库", "牧田"),
        ("06", "02", "游标卡尺", "0-150mm 0.02", "台", "单件管理", "否", "C", 1, 260, "海口仓库", "三丰"),
        ("06", "02", "红外测温仪", "-50~600℃", "台", "单件管理", "否", "C", 1, 760, "海口仓库", "福禄克"),
        ("06", "02", "数字万用表", "DT9205", "台", "单件管理", "否", "C", 2, 320, "海口仓库", "优利德"),
    ]
    MAT_WH_CODE = {"海口仓库": "H", "秀英仓库": "X", "洋浦仓库": "Y"}

    for c1, c1n in MAT_CAT1:
        ts["mat_category"].add(category_code=c1, category_name=c1n, parent_code=None, level=1,
                               status="启用", sort_no=int(c1),
                               remark="一级分类取自 PRD 3.2.1 默认分类，可增补不可删除")
        for c2, c2n in MAT_CAT2[c1]:
            ts["mat_category"].add(category_code=c1 + c2, category_name=c2n, parent_code=c1, level=2,
                                   status="启用", sort_no=int(c2),
                                   remark="%s下属二级分类，用于报表下钻" % c1n)

    mmats = []          # 品规快照，供后续单据引用
    for i, (c1, c2, name, spec, unit, gran, exp, abc, safe, ref, wh, mfr) in enumerate(MAT_SPECS):
        code = "%s%s%04d" % (c1, c2, i + 1)
        c1n = dict(MAT_CAT1)[c1]
        c2n = dict(MAT_CAT2[c1])[c2]
        if gran == "单件管理":
            qty = 6 + (i * 3) % 14           # 6~19 件
        else:
            qty = round(60 + (i * 47) % 520, 2)
        price = round(ref * (0.94 + (i % 5) * 0.02), 2)
        amount = round(qty * price, 2)
        locked = round(qty * 0.08, 2) if i % 3 == 0 else 0
        avail = round(qty - locked, 2)
        if avail < safe * 0.5:
            alert = "缺货"
        elif exp == "是" and i % 4 == 0:
            alert = "临期"
        else:
            alert = "正常"
        loc = "%s-%02d-%02d" % (MAT_WH_CODE[wh], 1 + (i % 3), 1 + (i % 6))
        mmats.append(dict(code=code, name=name, spec=spec, unit=unit, gran=gran, exp=exp, abc=abc,
                          safe=safe, ref=ref, price=price, wh=wh, mfr=mfr, loc=loc, cat1=c1n, cat2=c2n,
                          c1=c1, c2=c2, qty=qty, locked=locked, avail=avail, amount=amount, alert=alert,
                          idx=i))
        ts["mat_material"].add(
            material_code=code, material_name=name, spec_model=spec, unit=unit, cat1=c1n, cat2=c2n,
            manage_granularity=gran, expiry_manage=exp, abc_class=abc, safety_stock=safe,
            ref_price=ref, warehouse=wh, location=loc, default_supplier=mfr + "（海南代理）",
            manufacturer=mfr, qty_on_hand=qty, qty_locked=locked, qty_available=avail,
            book_price=price, book_amount=amount,
            last_in_date=md(3 + i % 40), last_out_date=md(1 + i % 25),
            alert_flag=alert, status="启用" if i % 17 else "停用",
            remark="一物一码（身份码）" if gran == "单件管理" else "批次追溯（近效期先出）")

    # 批次 / 身份码 / 库位台账 / 流水
    for m in mmats:
        i = m["idx"]
        if m["gran"] == "批次管理":
            for b in range(2):
                bno = "%s%s%03d" % (m["code"], md(60 - b * 25 - i % 20).replace("-", ""), b + 1)
                qin = round(m["qty"] * (0.45 if b == 0 else 0.55), 2)
                ts["mat_batch"].add(
                    batch_no=bno, material_code=m["code"], material_name=m["name"], spec_model=m["spec"],
                    manufacturer=m["mfr"], produce_date=md(200 - b * 40 - i % 30),
                    expiry_date=(md(-400 + b * 120 - i % 60) if m["exp"] == "是" else None),
                    qty_in=qin, qty_left=round(qin * (0.62 if b else 0.38), 2),
                    warehouse=m["wh"], location=m["loc"],
                    inbound_no="WZCG-RK%s%04d" % (md(60 - b * 25 - i % 20).replace("-", ""), i + 1),
                    status="在库" if b == 0 else ("已过期" if m["exp"] == "是" and i % 4 == 0 else "在库"))
                ts["mat_stock"].add(
                    material_code=m["code"], material_name=m["name"], warehouse=m["wh"], location=m["loc"],
                    batch_no=bno, qty_on_hand=round(m["qty"] * (0.45 if b == 0 else 0.55), 2),
                    qty_locked=round(m["locked"] * (0.45 if b == 0 else 0.55), 2),
                    qty_available=round(m["avail"] * (0.45 if b == 0 else 0.55), 2),
                    book_price=m["price"], book_amount=round(m["qty"] * m["price"] * (0.45 if b == 0 else 0.55), 2),
                    stock_age_days=(60 - b * 25 - i % 20) + 12,
                    last_in_at=mdt(60 - b * 25 - i % 20), last_out_at=mdt(1 + i % 25))
        else:
            for n in range(min(int(m["qty"]), 6)):
                st = ["在库", "在库", "已发放", "在库", "已核销", "已发放"][(i + n) % 6]
                ts["mat_instance"].add(
                    instance_code="%s%s%04d" % (m["code"], md(60 - i % 20).replace("-", ""), n + 1),
                    material_code=m["code"], material_name=m["name"], spec_model=m["spec"],
                    batch_no="%s%s%03d" % (m["code"], md(60 - i % 20).replace("-", ""), 1),
                    warehouse=m["wh"], location=m["loc"], status=st,
                    holder=(["张伟", "李强", "王磊", "陈明", "林涛"][(i + n) % 5] if st != "在库" else None),
                    holder_org=(["航标班组", "养护一班", "养护二班"][(i + n) % 3] if st != "在库" else None),
                    grant_date=(md(10 + n * 6 + i % 30) if st != "在库" else None),
                    return_date=(md(3 + i % 9) if (i + n) % 11 == 0 else None),
                    writeoff_no=("WZHX%s%04d" % (md(5 + i % 20).replace("-", ""), i + 1) if st == "已核销" else None),
                    label_printed="是" if n % 3 else "否")
            ts["mat_stock"].add(
                material_code=m["code"], material_name=m["name"], warehouse=m["wh"], location=m["loc"],
                batch_no="%s%s%03d" % (m["code"], md(60 - i % 20).replace("-", ""), 1),
                qty_on_hand=m["qty"], qty_locked=m["locked"], qty_available=m["avail"],
                book_price=m["price"], book_amount=m["amount"], stock_age_days=(60 - i % 20) + 10,
                last_in_at=mdt(60 - i % 20), last_out_at=mdt(1 + i % 25))
        # 库存流水：一笔入库 + 一笔出库，变动前后数量首尾相接
        before_in = round(m["qty"] * 0.42, 2)
        ts["mat_stock_flow"].add(
            flow_no="WZLS%04d%01d" % (i + 1, 1), material_code=m["code"], material_name=m["name"],
            batch_no=None if m["gran"] == "单件管理" else "%s%s%03d" % (m["code"], md(60 - i % 20).replace("-", ""), 1),
            instance_code=None, change_type="入库", change_qty=round(m["qty"] * 0.58, 2),
            qty_before=before_in, qty_after=m["qty"], bill_no="WZCG-RK%s%04d" % (md(60 - i % 20).replace("-", ""), i + 1),
            warehouse=m["wh"], operator=["王海", "陈立", "黄强"][i % 3], op_at=mdt(60 - i % 20),
            remark="采购到货验收入库")
        out_qty = round(m["qty"] * 0.12, 2)
        ts["mat_stock_flow"].add(
            flow_no="WZLS%04d%01d" % (i + 1, 2), material_code=m["code"], material_name=m["name"],
            batch_no=None, instance_code=None, change_type="出库", change_qty=-out_qty,
            qty_before=round(m["qty"] + out_qty, 2), qty_after=round(m["qty"], 2),
            bill_no="WZCK%s%04d" % (md(1 + i % 25).replace("-", ""), i + 1),
            warehouse=m["wh"], operator=["王海", "陈立", "黄强"][(i + 1) % 3], op_at=mdt(1 + i % 25),
            remark="按已批准领用单发放")

    # 入库单（FR-01）
    for m in mmats:
        i = m["idx"]
        for k in range(2):
            qty = round(m["qty"] * (0.58 if k == 0 else 0.24), 2)
            ts["mat_inbound"].add(
                inbound_no="WZCG-RK%s%04d" % (md(60 - k * 25 - i % 20).replace("-", ""), i + 1 + k * 50),
                inbound_type="采购入库" if k == 0 else "期初入库", material_code=m["code"],
                material_name=m["name"], spec_model=m["spec"],
                batch_no=("%s%s%03d" % (m["code"], md(60 - k * 25 - i % 20).replace("-", ""), k + 1)
                          if m["gran"] == "批次管理" else None),
                qty=qty, unit=m["unit"], unit_price=m["price"], amount=round(qty * m["price"], 2),
                manufacturer=m["mfr"], produce_date=md(200 - k * 40 - i % 30),
                expiry_date=(md(-400 + k * 120 - i % 60) if m["exp"] == "是" else None),
                warehouse=m["wh"], location=m["loc"],
                purchase_no=("WZCG%s%04d" % (md(70 - i % 30).replace("-", ""), i + 1) if k == 0 else None),
                supplier=m["mfr"] + "（海南代理）", inbound_at=mdt(60 - k * 25 - i % 20),
                operator=["王海", "陈立", "黄强"][(i + k) % 3], status="已入库",
                remark="期初存量导入（不计入当期采购成本）" if k == 1 else "采购到货，随货附合格证与检验报告")

    # 采购申请单 + 明细（FR-03）
    MAT_REASON = ["补库", "计划需求", "应急", "更新替换"]
    MAT_PUR_STATUS = ["已完成", "已完成", "采购执行中", "部分到货", "待复核", "待终审",
                      "已批准", "草稿", "已驳回", "待初审"]
    for i in range(24):
        m = mmats[(i * 2) % len(mmats)]
        st = MAT_PUR_STATUS[i % len(MAT_PUR_STATUS)]
        qty = m["safe"] * 2 + 4
        amt = round(qty * m["ref"], 2)
        arrive = {"已完成": 100.0, "部分到货": 60.0, "采购执行中": 0.0, "已批准": 0.0}.get(st, 0.0)
        ts["mat_purchase_apply"].add(
            apply_no="WZCG%s%04d" % (md(75 - i * 2).replace("-", ""), i + 1),
            apply_org=["航道养护中心", "海口航标处", "秀英养护站", "洋浦养护站"][i % 4],
            applicant=["物资管理员 吴敏", "物资管理员 何静", "物资管理员 吴敏"][i % 3],
            reason_type=MAT_REASON[i % 4],
            reason="%s库存降至安全库存以下，结合近 12 个月消耗与下季度养护计划工作量测算，申请补充采购以保障航标维护与应急处置需要。"
                   % m["name"],
            plan_task_no=("YH2026%03d" % (i + 1) if i % 3 else None),
            expect_date=md(-(10 + i % 20)), item_count=2, total_amount=amt,
            approved_amount=(round(amt * 0.92, 2) if st not in ("草稿", "待初审", "已驳回") else None),
            supplier_suggest="%s（海南代理）；海南海通物资有限公司" % m["mfr"],
            arrive_rate=arrive, status=st, apply_date=md(75 - i * 2),
            finish_date=(md(20 - i % 10) if st == "已完成" else None),
            remark="复核节点核减 8%" if st in ("已完成", "部分到货", "采购执行中", "已批准") else "待审批")
        for k in range(2):
            mm = mmats[(i * 2 + k) % len(mmats)]
            q = round(qty / (k + 1), 2)
            ts["mat_purchase_apply_item"].add(
                apply_no="WZCG%s%04d" % (md(75 - i * 2).replace("-", ""), i + 1),
                material_code=mm["code"], material_name=mm["name"], spec_model=mm["spec"],
                unit=mm["unit"], apply_qty=q, ref_price=mm["ref"], amount=round(q * mm["ref"], 2),
                arrive_qty=(round(q * arrive / 100, 2) if arrive else 0),
                purpose="航标器材更换与日常养护耗材补充")

    # 领用申请单 + 明细 + 审核留痕（FR-05）
    MAT_USE = ["航标作业", "船舶养护", "日常保洁", "应急抢修", "安全消防", "其他"]
    MAT_REQ_STATUS = ["已完成", "已完成", "待出库", "部分出库", "已批准", "待审批",
                      "待用量校核", "待资格审核", "草稿", "已驳回", "已取消", "待补审"]
    MAT_ORGS = ["海口航标处", "秀英养护站", "洋浦养护站", "航道养护中心"]
    MAT_USERS = ["张伟", "李强", "王磊", "陈明", "林涛", "黄强"]
    for i in range(60):
        m = mmats[(i * 3) % len(mmats)]
        st = MAT_REQ_STATUS[i % len(MAT_REQ_STATUS)]
        qty = round(max(1, m["safe"] * 0.3 + (i % 5)), 2)
        issued = qty if st == "已完成" else (round(qty * 0.6, 2) if st == "部分出库" else 0)
        roff = (i * 5) % 48 + 2
        ts["mat_requisition"].add(
            req_no="WZLY%s%04d" % (md(roff).replace("-", ""), i + 1),
            req_org=MAT_ORGS[i % 4], requisitioner=MAT_USERS[i % 6],
            real_user=(MAT_USERS[(i + 2) % 6] if i % 7 == 0 else None),
            use_type=MAT_USE[i % 6],
            use_desc="用于%s的%s作业，按班组实际工作量领用，作业完成后按实核销。"
                     % (MAT_ORGS[i % 4], MAT_USE[i % 6]),
            plan_task_no=("YH2026%03d" % (i % 40 + 1) if MAT_USE[i % 6] in ("航标作业", "船舶养护") else None),
            item_count=2, total_qty=qty, approved_qty=(qty if st not in ("草稿", "待资格审核", "待用量校核", "待审批", "已驳回") else None),
            issued_qty=issued, expect_date=md(max(0, roff - 7)), emergency_flag="是" if i % 13 == 0 else "否",
            status=st, apply_date=md(roff),
            finish_date=(md(10 - i % 8) if st == "已完成" else None),
            remark="应急先出库后补审" if st == "待补审" else "按审批链完成三级审核")
        for k in range(2):
            mm = mmats[(i * 3 + k) % len(mmats)]
            q = round(qty / (k + 1), 2)
            ts["mat_requisition_item"].add(
                req_no="WZLY%s%04d" % (md(roff).replace("-", ""), i + 1),
                material_code=mm["code"], material_name=mm["name"], spec_model=mm["spec"],
                unit=mm["unit"], apply_qty=q,
                approved_qty=(q if st not in ("草稿", "待资格审核", "待用量校核", "待审批", "已驳回") else None),
                issued_qty=(q if st == "已完成" else (round(q * 0.6, 2) if st == "部分出库" else 0)),
                use_location=MAT_ORGS[i % 4] + "作业水域", expect_use_date=md(max(0, roff - 5)))
        nodes = [("部门负责人初审", "部门负责人 周涛"), ("物资部门复核", "物资部长 郑楠"), ("分管领导终审", "分管领导 刘建")]
        for k, (node, who) in enumerate(nodes):
            done = st not in ("草稿", "待资格审核") if k == 0 else (st not in ("草稿", "待资格审核", "待用量校核") if k == 1 else st in ("已批准", "待出库", "部分出库", "已完成", "待补审"))
            ts["mat_requisition_audit"].add(
                req_no="WZLY%s%04d" % (md(roff).replace("-", ""), i + 1), node_name=node,
                auditor=who, post_name=node.replace("部门负责人", "部门负责人").split(" ")[0],
                audit_result=("驳回" if st == "已驳回" and k == 0 else ("通过" if done else None)),
                audit_opinion=("用量偏高，核减后同意" if k == 1 and i % 5 == 0 and done else
                               ("领用单位与用途不匹配，驳回" if st == "已驳回" and k == 0 else
                                ("符合资格与业务范围" if done else None))),
                before_qty=(qty if done else None),
                after_qty=(round(qty * 0.9, 2) if k == 1 and i % 5 == 0 and done else (qty if done else None)),
                cost_hours=round(1.5 + (i + k) % 9 * 0.8, 1) if done else None,
                audit_at=mdt(max(0, roff - 4 + k)) if done else None)

    # 出库单（FR-04）
    MAT_OUT_STATUS = ["已签收", "已签收", "已出库", "待出库", "已作废"]
    for i in range(48):
        m = mmats[(i * 3) % len(mmats)]
        st = MAT_OUT_STATUS[i % len(MAT_OUT_STATUS)]
        qty = round(max(1, m["safe"] * 0.3 + (i % 5)), 2)
        ooff = (i * 7) % 31
        ts["mat_outbound"].add(
            outbound_no="WZCK%s%04d" % (md(ooff).replace("-", ""), i + 1),
            req_no="WZLY%s%04d" % (md(roff).replace("-", ""), i + 1),
            outbound_type=("应急出库" if i % 13 == 0 else "正常出库"), warehouse=m["wh"],
            requisitioner=MAT_USERS[i % 6], req_org=MAT_ORGS[i % 4], item_count=2, total_qty=qty,
            total_amount=round(qty * m["price"], 2), emergency_flag="是" if i % 13 == 0 else "否",
            sign_status=("已签收" if st == "已签收" else "未签收"),
            signer=(MAT_USERS[i % 6] if st == "已签收" else None),
            sign_at=(mdt(max(0, ooff - 1)) if st == "已签收" else None),
            issued_at=(mdt(ooff) if st in ("已出库", "已签收", "已作废") else None),
            operator=["王海", "陈立", "黄强"][i % 3], status=st,
            remark="已作废：领用人未签收，库存已回滚" if st == "已作废" else "凭证已打印")

    # 消耗核销单（FR-09）
    MAT_WO_TYPE = ["使用消耗", "损坏", "报废", "遗失", "归还入库"]
    MAT_WO_STATUS = ["已确认", "已确认", "已确认", "待确认", "待审核", "已红冲", "草稿"]
    for i in range(40):
        m = mmats[(i * 5) % len(mmats)]
        wt = MAT_WO_TYPE[i % 5]
        st = MAT_WO_STATUS[i % len(MAT_WO_STATUS)]
        qty = round(max(1, m["safe"] * 0.12), 2)
        woff = (i * 5) % 35
        ts["mat_consume_writeoff"].add(
            writeoff_no="WZHX%s%04d" % (md(woff).replace("-", ""), i + 1),
            writeoff_type=wt, material_code=m["code"], material_name=m["name"],
            batch_no=None if m["gran"] == "单件管理" else "%s%s%03d" % (m["code"], md(60 - m["idx"] % 20).replace("-", ""), 1),
            instance_code=("%s%s%04d" % (m["code"], md(60 - m["idx"] % 20).replace("-", ""), 1) if m["gran"] == "单件管理" else None),
            qty=qty, amount=round(qty * m["price"], 2),
            reason={"使用消耗": "作业过程中正常消耗用尽，凭领用单核销",
                    "损坏": "作业中受撞击变形，无法继续使用，附现场照片",
                    "报废": "达到设计寿命或检测不合格，附技术鉴定意见",
                    "遗失": "车辆运输途中遗失，已出具情况说明与责任认定",
                    "归还入库": "可回收物资用毕归还，状态完好入回原库位"}[wt],
            evidence={"使用消耗": "领用单与工单", "损坏": "现场照片-1.jpg",
                      "报废": "技术鉴定意见.pdf", "遗失": "情况说明.pdf", "归还入库": "归还验收单.pdf"}[wt],
            req_no="WZLY%s%04d" % (md(50 - (i * 2) % 45).replace("-", ""), (i * 2) % 45 + 1),
            outbound_no="WZCK%s%04d" % (md(45 - (i * 2) % 40).replace("-", ""), (i * 2) % 40 + 1),
            apply_by=["王海", "陈立", "黄强"][i % 3], audit_by="部门负责人 周涛",
            confirm_by=("物资部长 郑楠" if st in ("已确认", "已红冲") else None),
            confirm_at=(mdt(max(0, woff - 2)) if st in ("已确认", "已红冲") else None),
            red_flag=("是" if st == "已红冲" else "否"), status=st,
            remark="红冲后库存已回补，原单只读" if st == "已红冲" else "核销是废弃成本的唯一数据来源")

    # 盘点单 + 明细
    for i in range(6):
        wh = ["海口仓库", "秀英仓库", "洋浦仓库"][i % 3]
        st = ["已确认", "已确认", "待确认", "盘点中", "草稿", "已作废"][i]
        diff = 0 if i in (3, 4) else round(-1.5 - i, 2)
        ts["mat_inventory_check"].add(
            check_no="WZPD%s%04d" % (md(20 - i * 3).replace("-", ""), i + 1), warehouse=wh,
            check_date=md(20 - i * 3),
            check_type=["按仓库盘点", "按分类盘点"][i % 2],
            checker="仓库管理员 王海；盘点人 陈立", item_count=12 + i * 3,
            book_total=round(1200 + i * 260, 2), actual_total=round(1200 + i * 260 + diff, 2),
            diff_total=diff, status=st,
            confirm_at=(mdt(18 - i * 3) if st == "已确认" else None),
            remark="盘点差异按原因生成盘盈/盘亏调整流水" if st != "已作废" else "重复建单，已作废")
        for k in range(3):
            mm = mmats[(i * 4 + k) % len(mmats)]
            book = round(60 + ((i * 4 + k) * 37) % 300, 2)
            diffk = diff if k == 0 else 0
            ts["mat_inventory_check_item"].add(
                check_no="WZPD%s%04d" % (md(20 - i * 3).replace("-", ""), i + 1),
                material_code=mm["code"], material_name=mm["name"],
                batch_no=("%s%s%03d" % (mm["code"], md(60 - mm["idx"] % 20).replace("-", ""), 1)
                          if mm["gran"] == "批次管理" else None),
                book_qty=book, actual_qty=round(book + diffk, 2), diff_qty=diffk,
                diff_type=("盘亏" if diffk < 0 else ("盘盈" if diffk > 0 else None)),
                diff_reason=("单据未及时登记，实物已出库" if diffk < 0 else None))

    # 需求预测（FR-06）
    for i, m in enumerate(mmats):
        hist = round(max(1, m["safe"] * 0.55), 2)
        season = round(0.92 + (i % 7) * 0.04, 3)
        planq = round(hist * 0.3, 2)
        fc = round(hist * season + planq, 2)
        onway = round(m["safe"] * 0.4, 2) if i % 4 == 0 else 0
        sug = round(max(0, fc + m["safe"] - m["avail"] - onway), 2)
        if m["unit"] in ("个", "件", "台", "套", "条", "双", "包"):
            sug = float(int(sug + 0.999))
        manual = round(sug * 1.1, 2) if i % 9 == 0 else None
        ts["mat_demand_forecast"].add(
            forecast_no="WZPF202611%04d" % (i + 1), forecast_period="未来1个月",
            material_code=m["code"], material_name=m["name"], cat1=m["cat1"],
            history_avg=hist, season_factor=season, plan_qty=planq, forecast_qty=fc,
            lower_qty=round(fc * 0.82, 2), upper_qty=round(fc * 1.18, 2),
            safety_stock=m["safe"], available_qty=m["avail"], onway_qty=onway,
            suggest_qty=sug, manual_qty=manual,
            adjust_reason=("结合台风季应急储备定额上浮 10%" if manual else None),
            model_version="v1.2-移动平均12月×季节因子",
            data_status="数据不足" if i % 17 == 0 else "数据充足",
            status="已调整" if manual else "已生成", generated_at=mdt(2, 2, 10))

    # 异常领用线索（FR-07）
    MAT_RULE = ["领用频次异常", "领用数量异常", "领用时间异常", "领用用途存疑", "跨周期集中领用", "领后未归还"]
    MAT_CLUE_STATUS = ["待核实", "核实中", "确认异常", "误报关闭", "已处置"]
    for i in range(18):
        m = mmats[(i * 4) % len(mmats)]
        rule = MAT_RULE[i % 6]
        base = round(2 + i % 4, 2)
        act = round(base * (2.6 + (i % 5) * 0.4), 2)
        st = MAT_CLUE_STATUS[i % 5]
        ts["mat_abnormal_usage"].add(
            clue_no="WZYC202611%04d" % (i + 1), req_no="WZLY%s%04d" % (md(10 + i).replace("-", ""), i + 1),
            outbound_no="WZCK%s%04d" % (md(9 + i).replace("-", ""), i + 1),
            material_code=m["code"], material_name=m["name"],
            user_name=MAT_USERS[i % 6], org_name=MAT_ORGS[i % 4], rule_type=rule,
            risk_level=["高", "中", "低"][i % 3], base_value=base, actual_value=act,
            deviation=round(act / base, 2),
            evidence="领用单 WZLY、出库单 WZCK、审批链 3 节点；窗口期 30 天；历史均值 %.2f，单次最高 %.2f"
                     % (base, base * 1.8),
            status=st, identify_at=mdt(8 + i, 22, 10),
            handler=("审计员 赵敏" if st not in ("待核实",) else None),
            verify_result=("确认异常" if st in ("确认异常", "已处置") else ("误报关闭" if st == "误报关闭" else None)),
            handle_way=("追回物资" if st == "已处置" and i % 2 == 0 else ("通报单位" if st == "已处置" else None)),
            handle_result=("已追回并补办手续，纳入单位考核" if st == "已处置" else None),
            close_at=(mdt(3 + i) if st in ("已处置", "误报关闭") else None))

    # 全生命周期成本统计（FR-08）
    for i, m in enumerate(mmats):
        for p, factor in (("2026-10", 0.9), ("2026-11", 1.0)):
            pur = round(m["amount"] * 0.35 * factor, 2)
            con = round(m["amount"] * 0.22 * factor, 2)
            hold = round(m["amount"] * 0.08 / 12 * 0.9, 2)
            scrap = round(m["amount"] * 0.01, 2) if i % 5 == 0 else 0
            ts["mat_cost_stat"].add(
                period=p, material_code=m["code"], material_name=m["name"], cat1=m["cat1"],
                org_name=MAT_ORGS[i % 4], purchase_cost=pur, consume_cost=con, holding_cost=hold,
                scrap_cost=scrap, life_cycle_cost=round(pur + hold + scrap, 2),
                unit_use_cost=round((pur + hold + scrap) / max(1, con / m["price"]), 2),
                snapshot_at=mdt(1, 1, 30), status="已生成" if p == "2026-11" else "已归档")

    # 库存预警（5.6）
    for i, m in enumerate(mmats):
        if m["alert"] == "正常" and i % 6:
            continue
        at = "缺货预警" if m["alert"] == "缺货" else ("临期预警" if m["alert"] == "临期" else "待签收超时")
        ts["mat_alert"].add(
            alert_no="WZYJ202611%04d" % (i + 1), alert_type=at, material_code=m["code"],
            material_name=m["name"], warehouse=m["wh"],
            level=("高" if at == "缺货预警" else ("中" if at == "临期预警" else "低")),
            content=("可用量 %.2f 低于安全库存 %.2f，建议发起采购申请" % (m["avail"], m["safe"])
                     if at == "缺货预警" else
                     ("距有效期至不足 30 天，请按近效期先出安排使用" if at == "临期预警"
                      else "出库后超过 48 小时未签收，请提醒领用人签收")),
            target_role=("物资管理员、部门负责人" if at == "缺货预警" else "物资管理员、仓库管理员"),
            status=["待处理", "已处理", "待处理", "已忽略"][i % 4],
            fired_at=mdt(i % 20, 8, 30),
            handled_at=(mdt(i % 15, 15, 10) if i % 4 in (1, 3) else None))

    # 技术核查 / 报表
    for i, (name, city, year, status, score) in enumerate(TECHS):
        ts["tech_check"].add(unit_id=i + 2, unit_name=CITY_UNIT[city], dept="养护科", name=name,
                             year=year, create_user="admin", status=status,
                             report_time=dt(i) if status != "0" else None, score=score,
                             remark="按考核表完成核查", create_time=dt(i), update_time=dt(i))
    for i, (name, biz) in enumerate([("船舶台账统计报表", "vessel"), ("航道台账统计报表", "channel"),
                                     ("专项项目进度报表", "project"), ("巡查任务完成情况报表", "patrol"),
                                     ("养护资金执行报表", "project")]):
        ts["report_custom"].add(name=name, biz_type=biz, columns_json="[]", creator="admin",
                                status="0", create_time=dt(i), update_time=dt(i))

    for key in mods:
        sql = ts[key].sql()
        if sql:
            stmts.append("-- %s %s" % (mods[key]["cn"], mods[key]["key"]))
            stmts.append(sql)
    return "\n\n".join(stmts)


def main():
    body = build()
    header = ("-- 琼州海峡航道养护 演示数据（由 tools/gen_seed.py 生成，请勿手工修改）\n"
              "-- 账号：admin / admin123\n\n")
    text = header + body + "\n"
    # 生成器里有历史转义残留（反斜杠+反引号），MySQL/H2 都不接受，统一去掉
    text = text.replace(chr(92) + chr(96), chr(96))
    os.makedirs(OUT_DB, exist_ok=True)
    with open(os.path.join(OUT_DB, "data.sql"), "w", encoding="utf-8", newline="\n") as fp:
        fp.write(text)
    os.makedirs(RES, exist_ok=True)
    import shutil
    shutil.copyfile(os.path.join(OUT_DB, "data.sql"), os.path.join(RES, "data.sql"))
    shutil.copyfile(os.path.join(OUT_DB, "schema-h2.sql"), os.path.join(RES, "schema-h2.sql"))
    print("data.sql bytes=%d" % len(text.encode("utf-8")))


if __name__ == "__main__":
    main()
