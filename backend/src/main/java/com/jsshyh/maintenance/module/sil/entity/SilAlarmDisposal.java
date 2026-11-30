package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 淤积预警处置
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_alarm_disposal")
public class SilAlarmDisposal extends BaseEntity {
    /** alarm_id */
    private Long alarmId;

    /** 接收人 */
    private Long receiverId;

    /** 接收时间 */
    private LocalDateTime receiveAt;

    /** 处置时间 */
    private LocalDateTime handleAt;

    /** 处理措施 */
    private String measure;

    /** 复核结果 */
    private String reviewResult;

    /** 复核人 */
    private String reviewBy;

    /** 销号状态 */
    private String closeStatus;

}
