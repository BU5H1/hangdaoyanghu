package com.jsshyh.maintenance.module.mon.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 监测设备运行
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mon_device_runtime")
public class MonDeviceRuntime extends BaseEntity {
    /** station_id */
    private Long stationId;

    /** 上报时间 */
    private LocalDateTime reportTime;

    /** 在线状态 */
    private String onlineStatus;

    /** 信号强度 */
    private String signalStrength;

    /** 供电电压 */
    private BigDecimal supplyVoltage;

    /** 上报间隔 */
    private Integer dataInterval;

    /** 缺测条数 */
    private Integer missingCount;

    /** 是否告警 */
    private String alarmFlag;

}
