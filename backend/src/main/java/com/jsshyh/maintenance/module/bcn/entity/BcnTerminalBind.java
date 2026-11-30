package com.jsshyh.maintenance.module.bcn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 航标终端绑定
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("bcn_terminal_bind")
public class BcnTerminalBind extends BaseEntity {
    /** beacon_id */
    private Long beaconId;

    /** terminal_id */
    private Long terminalId;

    /** 绑定类型 */
    private String bindType;

    /** 绑定时间 */
    private LocalDateTime bindAt;

    /** 解绑时间 */
    private LocalDateTime unbindAt;

    /** 绑定 解绑原因 */
    private String bindReason;

    /** 操作人 */
    private String operator;

    /** 审批实例 */
    private Long approvalInstanceId;

    /** 状态 */
    private String status;

    /** 附件 */
    private String attachmentIds;

}
