package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 淤积预报任务
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_forecast_task")
public class SilForecastTask extends BaseEntity {
    /** task_no */
    private String taskNo;

    /** model_id */
    private Long modelId;

    /** 类型 */
    private BigDecimal forecastType;

    /** 预报时效 */
    private String forecastRange;

    /** 预报期 */
    private String startDate;

    /** 预报期 */
    private String endDate;

    /** 预报航段 */
    private String segmentIds;

    /** 输入数据批次 */
    private String inputDataRef;

    /** 运行状态 */
    private String runStatus;

    /** 运行时间 */
    private LocalDateTime runAt;

    /** 操作人 */
    private String operator;

}
