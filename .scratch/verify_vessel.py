# -*- coding: utf-8 -*-
import json, urllib.request, urllib.parse
base = "http://127.0.0.1:8088/api"
def post(p, d):
    req = urllib.request.Request(base + p, json.dumps(d).encode(), {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req))
def get(p, tok):
    req = urllib.request.Request(base + p, headers={"Authorization": "Bearer " + tok})
    return json.load(urllib.request.urlopen(req))
tok = post("/auth/login", {"username": "admin", "password": "admin123"})["data"]["token"]
def page(params):
    q = "pageNum=1&pageSize=2&" + urllib.parse.urlencode({k: v for k, v in params.items() if v is not None})
    return get("/base/vessel/page?" + q, tok)["data"]
d = page({})
print("total", d["total"])
r = d["records"][0]
print({k: r.get(k) for k in ["name", "vesselType", "workStatus", "sailingArea", "certStatus", "maintenanceCycle", "energyLevel", "certExpire", "lng", "lat"]})
cases = [
    ("作业状态", {"workStatus": "在航作业"}), ("作业状态", {"workStatus": "维修保养"}),
    ("航行区域", {"sailingArea": "琼州海峡"}), ("航行区域", {"sailingArea": "三亚湾"}),
    ("证书状态", {"certStatus": "有效"}), ("证书状态", {"certStatus": "即将到期"}), ("证书状态", {"certStatus": "已过期"}),
    ("维保周期", {"maintenanceCycle": "季度"}), ("能耗等级", {"energyLevel": "一级"}),
    ("空间范围", {"lng_start": 109.0, "lng_end": 110.2, "lat_start": 19.0, "lat_end": 20.5}),
    ("组合", {"vesselType": "港航管理船", "certStatus": "有效", "energyLevel": "一级"}),
]
for label, p in cases:
    print(label, json.dumps(p, ensure_ascii=False), "->", page(p)["total"])
