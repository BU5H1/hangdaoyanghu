package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 维保保养计划
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_maint_plan")
public class MroMaintPlan extends BaseEntity {
    /** 计划号 */
    private String planNo;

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

    /** 设备系统 */
    private String deviceSystem;

    /** 维保类型 */
    private String maintType;

    /** 维保项目 */
    private String itemName;

    /** 计划日期 */
    private LocalDate plannedDate;

    /** 周期天数 */
    private Integer cycleDays;

    /** 生成依据 */
    private String basis;

    /** 来源 */
    private String source;

    /** 状态 */
    private String status;

    /** 提醒时间 */
    private LocalDate remindDate;

    /** 执行人 */
    private String execUser;

    /** 实际完成日期 */
    private LocalDate actualDate;

    /** 工作内容 */
    private String workContent;

    /** 费用(元) */
    private BigDecimal cost;

    /** 关联领用单 */
    private String reqNo;

    /** 审批状态 */
    private String approveStatus;

    /** 备注 */
    private String remark;

}
