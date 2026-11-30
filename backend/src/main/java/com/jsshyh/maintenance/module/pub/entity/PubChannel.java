package com.jsshyh.maintenance.module.pub.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 发布渠道配置
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pub_channel")
public class PubChannel extends BaseEntity {
    /** 渠道编码 */
    private String channelCode;

    /** 渠道名称 */
    private String channelName;

    /** 渠道类型 */
    private String channelType;

    /** 接口地址 */
    private String endpoint;

    /** JSON 鉴权配置 */
    private String authConfig;

    /** 是否启用 */
    private String enabled;

}
