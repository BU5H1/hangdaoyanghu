package com.jsshyh.maintenance.module.mon.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 监测数据质控
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mon_data_quality")
public class MonDataQuality extends BaseEntity {
    /** station_id */
    private Long stationId;

    /** metric_code */
    private String metricCode;

    /** 检查时间 */
    private LocalDateTime checkTime;

    /** 问题 */
    private String issueType;

    /** 描述 */
    private String issueDesc;

    /** 数量 */
    private Integer issueCount;

    /** 处理方式 */
    private String handleMethod;

    /** 处理结果 */
    private String handleResult;

    /** 状态 */
    private String status;

}
