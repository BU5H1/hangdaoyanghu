package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 养护方案建议
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_maint_scheme")
public class SilMaintScheme extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** 预报依据 */
    private String forecastRef;

    /** 养护内容 */
    private String maintContent;

    /** 作业方式 */
    private String workMethod;

    /** JSON 资源配置 */
    private String resourceConfig;

    /** 工期安排 */
    private String schedule;

    /** 费用估算 */
    private BigDecimal costEstimate;

    /** 版本 */
    private String dataVersion;

    /** 状态 */
    private String status;

}
