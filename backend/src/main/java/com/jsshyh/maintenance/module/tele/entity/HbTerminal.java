package com.jsshyh.maintenance.module.tele.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 航标终端
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("hb_terminal")
public class HbTerminal extends BaseEntity {
    /** 遥测号 */
    private String telemetryNo;

    /** 终端厂商 */
    private String vendor;

    /** SIM卡号 */
    private String simNo;

    /** 航标ID */
    private Long beaconId;

    /** 航标名称 */
    private String beaconName;

    /** 绑定时间 */
    private LocalDateTime bindTime;

    /** 最后上报时间 */
    private LocalDateTime lastReportTime;

    /** 状态 */
    private String status;

}
