package com.jsshyh.maintenance.module.routine.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 例行月度进展
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("routine_month")
public class RoutineMonth extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 项目ID */
    private Long projectId;

    /** 项目名称 */
    private String projectName;

    /** 月份 */
    private String month;

    /** 本月进度(%) */
    private BigDecimal progress;

    /** 实施资金(万) */
    private BigDecimal amount;

    /** 完成率(%) */
    private BigDecimal finishRate;

    /** 状态 */
    private String status;

}
