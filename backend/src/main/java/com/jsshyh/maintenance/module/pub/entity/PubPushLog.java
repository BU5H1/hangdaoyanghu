package com.jsshyh.maintenance.module.pub.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 渠道推送日志
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pub_push_log")
public class PubPushLog extends BaseEntity {
    /** release_id */
    private Long releaseId;

    /** channel_id */
    private Long channelId;

    /** 推送对象 */
    private String target;

    /** JSON 报文 */
    private String payload;

    /** 推送时间 */
    private LocalDateTime pushAt;

    /** 结果 */
    private String result;

    /** 响应 */
    private String response;

    /** 重试次数 */
    private Integer retryCount;

}
