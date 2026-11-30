package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 回淤监测感知数据
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_monitor_data")
public class SilMonitorData extends BaseEntity {
    /** device_id */
    private Long deviceId;

    /** 关联监测站 */
    private Long stationId;

    /** 要素 */
    private String metricCode;

    /** 观测时间 */
    private LocalDateTime obsTime;

    /** 观测值 */
    private String value;

    /** 位置 */
    private BigDecimal lon;

    /** 位置 */
    private BigDecimal lat;

    /** 质量标记 */
    private String qualityFlag;

    /** 来源 */
    private String dataSource;

}
