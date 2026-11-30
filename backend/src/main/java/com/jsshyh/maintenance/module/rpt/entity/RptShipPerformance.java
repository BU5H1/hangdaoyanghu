package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 船舶运营绩效
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_ship_performance")
public class RptShipPerformance extends BaseEntity {
    /** 周期 */
    private String period;

    /** ship_id */
    private Long shipId;

    /** 出勤率 */
    private BigDecimal attendanceRate;

    /** 作业时长 */
    private Integer workHours;

    /** 作业效率 */
    private BigDecimal efficiency;

    /** 能耗水平 */
    private String energyLevel;

    /** 维保成本 */
    private BigDecimal maintCost;

    /** 任务完成率 */
    private BigDecimal taskCompletionRate;

    /** 绩效得分 */
    private String score;

}
