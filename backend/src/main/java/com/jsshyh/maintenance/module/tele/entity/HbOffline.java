package com.jsshyh.maintenance.module.tele.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 离线航标处理
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("hb_offline")
public class HbOffline extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 终端序列号 */
    private String terminalNo;

    /** 航标名称 */
    private String beaconName;

    /** 所属航道 */
    private String channelName;

    /** 航标分类 */
    private String category;

    /** 航标类型 */
    private String beaconType;

    /** 最后上报时间 */
    private LocalDateTime lastReportTime;

    /** 行政区划 */
    private String district;

    /** 终端厂商 */
    private String vendor;

    /** 处理情况 */
    private String handleStatus;

    /** 处理日期 */
    private LocalDate handleDate;

    /** 处理结果 */
    private String handleResult;

    /** 处理人 */
    private String handleUser;

}
