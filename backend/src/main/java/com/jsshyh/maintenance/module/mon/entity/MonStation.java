package com.jsshyh.maintenance.module.mon.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 监测站点
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mon_station")
public class MonStation extends BaseEntity {
    /** 站点编号 */
    private String stationCode;

    /** 站点名称 */
    private String stationName;

    /** 水位站/流速站/水文泥沙站/气象站/雷达站/视频监控点 */
    private String stationType;

    /** 经度、纬度 */
    private BigDecimal lon;

    /** 经度、纬度 */
    private BigDecimal lat;

    /** 空间点位 */
    private String geom;

    /** 所属区域 */
    private String regionCode;

    /** 里程位置 */
    private BigDecimal mileage;

    /** 所属航道 */
    private Long channelId;

    /** 监测要素汇总 */
    private String monitorElements;

    /** 设备型号 */
    private String deviceModel;

    /** 默认基准 */
    private String defaultDatum;

    /** 通信方式 */
    private String commMode;

    /** 维护单位 */
    private Long maintOrgId;

    /** 投用时间 */
    private LocalDate useDate;

    /** 在线/离线/故障/停用 */
    private String runStatus;

    /** 视频流地址 */
    private String videoStreamUrl;

    /** 启用/停用 */
    private String status;

}
