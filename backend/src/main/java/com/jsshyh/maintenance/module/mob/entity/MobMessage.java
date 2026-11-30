package com.jsshyh.maintenance.module.mob.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 消息中心
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mob_message")
public class MobMessage extends BaseEntity {
    /** alarm/task/progress/notice/audit */
    private String msgType;

    /** 消息标题 */
    private String title;

    /** 消息内容 */
    private String content;

    /** 业务类型 */
    private String bizType;

    /** 业务主键 */
    private Long bizId;

    /** 提示/警告/严重 */
    private String level;

    /** 发送人 */
    private Long senderId;

    /** 发送时间 */
    private LocalDateTime sendTime;

    /** 推送渠道 */
    private String pushChannel;

    /** all/org/role/user */
    private String targetScope;

}
