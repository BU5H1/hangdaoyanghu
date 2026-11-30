package com.jsshyh.maintenance.module.pub.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 数据更新策略
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pub_update_policy")
public class PubUpdatePolicy extends BaseEntity {
    /** catalog_id */
    private Long catalogId;

    /** 数据类型 */
    private String dataType;

    /** 更新频率 */
    private BigDecimal updateFreq;

    /** 方式 */
    private String updateMode;

    /** 来源系统 */
    private String sourceSystem;

    /** 是否启用 */
    private String enabled;

}
