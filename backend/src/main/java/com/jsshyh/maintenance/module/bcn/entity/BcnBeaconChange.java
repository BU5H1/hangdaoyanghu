package com.jsshyh.maintenance.module.bcn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 航标异动
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("bcn_beacon_change")
public class BcnBeaconChange extends BaseEntity {
    /** beacon_id */
    private Long beaconId;

    /** 类型 */
    private String changeType;

    /** JSON */
    private String beforeSnapshot;

    /** JSON */
    private String afterSnapshot;

    /** 变更时间 */
    private LocalDateTime changeAt;

    /** 变更原因 */
    private String reason;

    /** 操作人 */
    private String operator;

    /** 审批实例 */
    private Long approvalInstanceId;

    /** 关联业务 */
    private BigDecimal relatedBizId;

}
