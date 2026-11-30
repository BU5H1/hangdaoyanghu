package com.jsshyh.maintenance.module.mob.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 语音记录
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mob_voice")
public class MobVoice extends BaseEntity {
    /** user_id */
    private Long userId;

    /** 关联业务 */
    private String bizType;

    /** 关联业务 */
    private Long bizId;

    /** 语音文件 */
    private Long voiceFileId;

    /** 时长 */
    private Integer duration;

    /** 转写文本 */
    private String transcript;

    /** 转写状态 */
    private String asrStatus;

}
