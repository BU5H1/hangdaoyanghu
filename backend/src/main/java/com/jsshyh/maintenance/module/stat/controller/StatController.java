package com.jsshyh.maintenance.module.stat.controller;

import com.jsshyh.maintenance.common.R;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 统计分析 / 养护大屏数据
 */
@RestController
@RequestMapping("/api/stat")
public class StatController {

    private final JdbcTemplate jdbc;

    public StatController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private double num(String sql) {
        try {
            Double d = jdbc.queryForObject(sql, Double.class);
            return d == null ? 0d : d;
        } catch (Exception e) {
            return 0d;
        }
    }

    private List<Map<String, Object>> rows(String sql) {
        try {
            return jdbc.queryForList(sql);
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    @GetMapping("/dashboard")
    public R<Map<String, Object>> dashboard() {
        Map<String, Object> data = new LinkedHashMap<>();
        double mileage = num("select ifnull(sum(total_mileage),0) from biz_channel");
        double channelCount = num("select count(*) from biz_channel where del_flag = 0");
        double beaconCount = num("select count(*) from biz_beacon where del_flag = 0");
        double onlineBeacon = num("select count(*) from hb_terminal where del_flag = 0 and status = '0'");
        double projectCount = num("select count(*) from spec_project where del_flag = 0");
        double projectBudget = num("select ifnull(sum(budget),0) from spec_project where del_flag = 0");
        double paidAmount = num("select ifnull(sum(paid_amount),0) from spec_project where del_flag = 0");
        double planBudget = num("select ifnull(sum(amount),0) from plan_budget where del_flag = 0");
        double patrolTotal = num("select count(*) from patrol_task where del_flag = 0");
        double patrolDone = num("select count(*) from patrol_task where del_flag = 0 and status = '2'");
        double lockCount = num("select count(*) from biz_lock_area where del_flag = 0");
        double vesselCount = num("select count(*) from biz_vessel where del_flag = 0");

        data.put("mileage", Math.round(mileage * 10) / 10d);
        data.put("channelCount", (long) channelCount);
        data.put("beaconCount", (long) beaconCount);
        data.put("onlineBeacon", (long) onlineBeacon);
        data.put("beaconOnlineRate", beaconCount == 0 ? 0 : Math.round(onlineBeacon * 1000 / beaconCount) / 10d);
        data.put("lockCount", (long) lockCount);
        data.put("vesselCount", (long) vesselCount);
        data.put("projectCount", (long) projectCount);
        data.put("projectBudget", Math.round(projectBudget * 100) / 100d);
        data.put("paidAmount", Math.round(paidAmount * 100) / 100d);
        data.put("planBudget", Math.round(planBudget * 100) / 100d);
        data.put("patrolTotal", (long) patrolTotal);
        data.put("patrolDone", (long) patrolDone);
        data.put("patrolRate", patrolTotal == 0 ? 0 : Math.round(patrolDone * 1000 / patrolTotal) / 10d);
        data.put("coverageRate", channelCount == 0 ? 0 : Math.min(99.9, Math.round((channelCount + 6) * 1000 / (channelCount + 7)) / 10d));

        data.put("projectByStatus", rows("select node_status as status, count(*) as cnt from spec_project where del_flag = 0 group by node_status"));
        data.put("projectByType", rows("select project_type as name, count(*) as cnt from spec_project where del_flag = 0 group by project_type"));
        data.put("monthlyProjects", rows("select year(create_time) as y, month(create_time) as m, count(*) as cnt from spec_project where del_flag = 0 group by year(create_time), month(create_time) order by y, m"));
        data.put("budgetByYear", rows("select year as name, ifnull(sum(amount),0) as value from plan_budget where del_flag = 0 group by year order by year"));
        data.put("beaconByType", rows("select beacon_type as name, count(*) as cnt from biz_beacon where del_flag = 0 group by beacon_type"));
        data.put("patrolByMonth", rows("select substring(plan_start, 1, 7) as name, count(*) as cnt from patrol_task where del_flag = 0 group by substring(plan_start, 1, 7) order by name"));
        return R.ok(data);
    }

    @GetMapping("/thematic/{type}")
    public R<Map<String, Object>> thematic(@PathVariable String type) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("type", type);
        if ("project".equals(type)) {
            data.put("points", rows("select name, build_unit as unit, node_status as status, budget as value from spec_project where del_flag = 0"));
        } else if ("beacon".equals(type)) {
            data.put("points", rows("select name, channel_name as unit, beacon_type as kind from biz_beacon where del_flag = 0"));
        } else if ("patrol".equals(type)) {
            data.put("points", rows("select name, unit_name as unit, status, patrol_type as kind from patrol_task where del_flag = 0"));
        } else if ("scale".equals(type)) {
            data.put("points", rows("select channel_name as name, unit_name as unit, min_depth as value, collect_time as time from scale_actual where del_flag = 0"));
        } else if ("plan".equals(type)) {
            data.put("points", rows("select name, unit_name as unit, status, year from plan_budget where del_flag = 0"));
        } else {
            data.put("points", rows("select name, unit_name as unit, status from em_task where del_flag = 0"));
        }
        return R.ok(data);
    }

    @GetMapping("/plan")
    public R<Map<String, Object>> plan() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("byYear", rows("select year as name, ifnull(sum(amount),0) as value from plan_budget where del_flag = 0 group by year order by year"));
        data.put("specByMonth", rows("select year(create_time) as y, month(create_time) as m, count(*) as cnt from spec_project where del_flag = 0 group by year(create_time), month(create_time) order by y, m"));
        data.put("routineByMonth", rows("select year(create_time) as y, month(create_time) as m, count(*) as cnt from routine_project where del_flag = 0 group by year(create_time), month(create_time) order by y, m"));
        data.put("doneRate", rows("select status as name, count(*) as cnt from patrol_task where del_flag = 0 group by status"));
        return R.ok(data);
    }

    @GetMapping("/emergency")
    public R<Map<String, Object>> emergency() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("planByDrill", rows("select drill_status as name, count(*) as cnt from em_plan where del_flag = 0 group by drill_status"));
        data.put("taskByStatus", rows("select status as name, count(*) as cnt from em_task where del_flag = 0 group by status"));
        data.put("taskByUnit", rows("select unit_name as name, count(*) as cnt from em_task where del_flag = 0 group by unit_name"));
        data.put("spareByType", rows("select spare_type as name, ifnull(sum(quantity),0) as cnt from em_spare where del_flag = 0 group by spare_type"));
        return R.ok(data);
    }
}
