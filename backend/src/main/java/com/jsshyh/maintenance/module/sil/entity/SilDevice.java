package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 回淤监测终端
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_device")
public class SilDevice extends BaseEntity {
    /** device_code */
    private String deviceCode;

    /** 设备名称 */
    private String deviceName;

    /** 类型 */
    private String deviceType;

    /** 型号 */
    private String model;

    /** 序列号 */
    private String sn;

    /** 安装位置 */
    private String installPosition;

    /** 坐标 */
    private BigDecimal lon;

    /** 坐标 */
    private BigDecimal lat;

    /** 坐标 */
    private BigDecimal geom;

    /** 关联航道航段 */
    private Long channelId;

    /** 关联航道航段 */
    private Long segmentId;

    /** 投用时间 */
    private LocalDateTime useDate;

    /** 运行状态 */
    private String runStatus;

    /** 维护单位 */
    private Long maintOrgId;

    /** 状态 */
    private String status;

}
