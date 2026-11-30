package com.jsshyh.maintenance.module.shp.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 船舶实时状态
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("shp_realtime_status")
public class ShpRealtimeStatus extends BaseEntity {
    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶唯一编码 */
    private String vesselNo;

    /** 管理单位 */
    private String unitName;

    /** 定位终端编号 */
    private String terminalNo;

    /** 采集时间 */
    private LocalDateTime collectAt;

    /** 经度 */
    private BigDecimal lon;

    /** 纬度 */
    private BigDecimal lat;

    /** 坐标串(经度,纬度) */
    private String geom;

    /** 航速(kn) */
    private BigDecimal speed;

    /** 航向(°) */
    private BigDecimal course;

    /** 船艏向(°) */
    private BigDecimal heading;

    /** 航行状态 */
    private String navStatus;

    /** 作业状态 */
    private String workStatus;

    /** 作业区域 */
    private String workArea;

    /** 当前任务ID */
    private Long currentTaskId;

    /** 当前任务 */
    private String currentTask;

    /** 数据来源 */
    private String dataSource;

}
