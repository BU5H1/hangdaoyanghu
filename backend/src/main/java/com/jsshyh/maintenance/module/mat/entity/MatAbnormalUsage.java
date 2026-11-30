package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 异常领用线索
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_abnormal_usage")
public class MatAbnormalUsage extends BaseEntity {
    /** 线索编号 */
    private String clueNo;

    /** 领用单号 */
    private String reqNo;

    /** 出库单号 */
    private String outboundNo;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 涉及人员 */
    private String userName;

    /** 所属单位 */
    private String orgName;

    /** 触发规则 */
    private String ruleType;

    /** 风险等级 */
    private String riskLevel;

    /** 基准值 */
    private BigDecimal baseValue;

    /** 实际值 */
    private BigDecimal actualValue;

    /** 偏离倍数 */
    private BigDecimal deviation;

    /** 证据快照 */
    private String evidence;

    /** 线索状态 */
    private String status;

    /** 识别时间 */
    private LocalDateTime identifyAt;

    /** 核实人 */
    private String handler;

    /** 核实结论 */
    private String verifyResult;

    /** 处置方式 */
    private String handleWay;

    /** 处置结果 */
    private String handleResult;

    /** 关闭时间 */
    private LocalDateTime closeAt;

}
