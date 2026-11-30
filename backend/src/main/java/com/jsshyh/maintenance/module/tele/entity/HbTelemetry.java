package com.jsshyh.maintenance.module.tele.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 遥测数据
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("hb_telemetry")
public class HbTelemetry extends BaseEntity {
    /** 终端ID */
    private Long terminalId;

    /** 遥测号 */
    private String telemetryNo;

    /** 上报时间 */
    private LocalDateTime reportTime;

    /** 电压(V) */
    private BigDecimal voltage;

    /** 电流(A) */
    private BigDecimal current;

    /** 工作状态 */
    private String workStatus;

    /** 经度 */
    private BigDecimal lng;

    /** 纬度 */
    private BigDecimal lat;

    /** 偏移量(m) */
    private BigDecimal offsetValue;

    /** 信号强度 */
    private Integer signal;

}
