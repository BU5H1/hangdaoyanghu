package com.jsshyh.maintenance.module.shp.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 围栏告警
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("shp_geofence_alarm")
public class ShpGeofenceAlarm extends BaseEntity {
    /** 告警编号 */
    private String alarmNo;

    /** 围栏ID */
    private Long fenceId;

    /** 围栏名称 */
    private String fenceName;

    /** 围栏类型 */
    private String fenceType;

    /** 告警类型 */
    private String alarmType;

    /** 告警等级 */
    private String alarmLevel;

    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 告警时间 */
    private LocalDateTime alarmTime;

    /** 经度 */
    private BigDecimal lon;

    /** 纬度 */
    private BigDecimal lat;

    /** 偏离/越界距离(m) */
    private BigDecimal distanceM;

    /** 航速(kn) */
    private BigDecimal speed;

    /** 作业区域 */
    private String workArea;

    /** 处置状态 */
    private String status;

    /** 处置人 */
    private String handler;

    /** 处置时间 */
    private LocalDateTime handleTime;

    /** 处置说明 */
    private String handleRemark;

    /** 备注 */
    private String remark;

}
