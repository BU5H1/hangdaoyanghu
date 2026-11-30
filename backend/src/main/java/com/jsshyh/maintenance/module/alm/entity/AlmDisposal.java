package com.jsshyh.maintenance.module.alm.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 告警处置
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alm_disposal")
public class AlmDisposal extends BaseEntity {
    /** alarm_id */
    private Long alarmId;

    /** 派单编号 */
    private String dispatchNo;

    /** 派单方式 */
    private String dispatchType;

    /** 处置人 */
    private Long assigneeId;

    /** 处置机构 */
    private Long assigneeOrgId;

    /** 处置时限 */
    private String deadline;

    /** 接收时间 */
    private LocalDateTime receiveAt;

    /** 处置时间 */
    private LocalDateTime handleAt;

    /** 处置措施 */
    private String measure;

    /** 处置结果 */
    private String result;

    /** 复核状态 */
    private String reviewStatus;

    /** 复核人 */
    private Long reviewerId;

    /** review_at */
    private String reviewAt;

    /** 销号时间 */
    private LocalDateTime closeAt;

    /** 附件 */
    private String attachmentIds;

}
