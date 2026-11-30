package com.jsshyh.maintenance.module.mob.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 消息接收
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mob_message_receiver")
public class MobMessageReceiver extends BaseEntity {
    /** msg_id */
    private Long msgId;

    /** receiver_id */
    private Long receiverId;

    /** 是否已读 */
    private String readFlag;

    /** 阅读时间 */
    private LocalDateTime readAt;

}
