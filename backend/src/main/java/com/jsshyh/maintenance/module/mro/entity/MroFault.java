package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 故障记录
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_fault")
public class MroFault extends BaseEntity {
    /** 故障编号 */
    private String faultNo;

    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 管理单位 */
    private String unitName;

    /** 设备ID */
    private Long deviceId;

    /** 设备名称 */
    private String deviceName;

    /** 发现时间 */
    private LocalDateTime discoverTime;

    /** 故障现象 */
    private String faultDesc;

    /** 故障等级 */
    private String faultLevel;

    /** 是否停机 */
    private String stopFlag;

    /** 停机时长(h) */
    private BigDecimal stopHours;

    /** 处理方式 */
    private String handleWay;

    /** 修复时间 */
    private LocalDateTime fixTime;

    /** 维修费用(元) */
    private BigDecimal faultCost;

    /** 关联维保计划 */
    private String relatedPlanNo;

    /** 状态 */
    private String status;

    /** 登记人 */
    private String registerUser;

    /** 重复故障 */
    private String repeatFlag;

    /** 附件 */
    private String attachment;

    /** 备注 */
    private String remark;

}
