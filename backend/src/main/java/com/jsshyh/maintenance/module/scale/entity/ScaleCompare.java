package com.jsshyh.maintenance.module.scale.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 航道尺度对比分析
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("scale_compare")
public class ScaleCompare extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 责任单位 */
    private String unitName;

    /** 年份 */
    private Integer year;

    /** 季度 */
    private String quarter;

    /** 异常内容 */
    private String abnormalContent;

    /** 计划值 */
    private String planValue;

    /** 实际值 */
    private String actualValue;

    /** 告警阈值 */
    private BigDecimal threshold;

    /** 处理状态 */
    private String handleStatus;

    /** 处理人 */
    private String handleUser;

    /** 处理时间 */
    private LocalDateTime handleTime;

}
