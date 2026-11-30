package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 终端在线状态统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_terminal_online")
public class RptTerminalOnline extends BaseEntity {
    /** 周期 */
    private String period;

    /** 终端 */
    private Long terminalId;

    /** 终端分组 */
    private String terminalGroup;

    /** 总数 */
    private String totalCount;

    /** 在线数 */
    private String onlineCount;

    /** 离线数 */
    private String offlineCount;

    /** 故障数 */
    private String faultCount;

    /** 在线率 */
    private BigDecimal onlineRate;

    /** 通信合格率 */
    private BigDecimal commQualifiedRate;

    /** 数据完好率 */
    private BigDecimal dataIntegrityRate;

}
