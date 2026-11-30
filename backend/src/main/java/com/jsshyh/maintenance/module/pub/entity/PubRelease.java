package com.jsshyh.maintenance.module.pub.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 尺度发布记录
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pub_release")
public class PubRelease extends BaseEntity {
    /** release_no */
    private String releaseNo;

    /** 类型 */
    private String releaseType;

    /** 发布数据集合 */
    private String scaleIds;

    /** 发布周期 */
    private String period;

    /** 发布渠道 */
    private String channelIds;

    /** 发布标题 */
    private String releaseTitle;

    /** 发布内容 */
    private String content;

    /** 审批实例 */
    private Long approvalInstanceId;

    /** 发布时间 */
    private LocalDateTime releaseAt;

    /** 发布人 */
    private Long releaserId;

    /** 状态 */
    private String status;

}
