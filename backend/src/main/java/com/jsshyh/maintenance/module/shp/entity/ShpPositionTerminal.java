package com.jsshyh.maintenance.module.shp.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 船舶定位终端
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("shp_position_terminal")
public class ShpPositionTerminal extends BaseEntity {
    /** 终端编号 */
    private String terminalNo;

    /** 终端类型 */
    private String terminalType;

    /** 所属船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶唯一编码 */
    private String vesselNo;

    /** 管理单位 */
    private String unitName;

    /** 终端厂商 */
    private String vendor;

    /** 设备型号 */
    private String deviceModel;

    /** 通信方式 */
    private String commMode;

    /** SIM/北斗卡号 */
    private String cardNo;

    /** 安装日期 */
    private LocalDate installDate;

    /** 安装位置 */
    private String installPos;

    /** 上报间隔(s) */
    private Integer reportInterval;

    /** 最后心跳时间 */
    private LocalDateTime lastHeartbeat;

    /** 运行状态 */
    private String runStatus;

    /** 备注 */
    private String remark;

}
