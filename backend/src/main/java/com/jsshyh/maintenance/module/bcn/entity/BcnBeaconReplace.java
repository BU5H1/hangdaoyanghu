package com.jsshyh.maintenance.module.bcn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 航标更换
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("bcn_beacon_replace")
public class BcnBeaconReplace extends BaseEntity {
    /** replace_no */
    private String replaceNo;

    /** beacon_id */
    private Long beaconId;

    /** 更换原因 */
    private String replaceReason;

    /** JSON 旧标信息 */
    private String oldSnapshot;

    /** 新标信息 */
    private String newBeaconCode;

    /** 新标信息 */
    private String newBeaconType;

    /** 新标信息 */
    private String newLightChar;

    /** 新标信息 */
    private BigDecimal newGeom;

    /** 申请人 */
    private Long applyUserId;

    /** 审批实例 */
    private Long approvalInstanceId;

    /** 派工任务 */
    private Long dispatchTaskId;

    /** 物资领用出库 */
    private Long materialOutboundId;

    /** 旧标回收状态 */
    private String oldRecoverStatus;

    /** 新标布设日期 */
    private LocalDate newSetDate;

    /** 验收结果 */
    private String acceptanceResult;

    /** 归档时间 */
    private LocalDateTime archiveAt;

    /** 状态 */
    private String status;

}
