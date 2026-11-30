package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 养护资源配置建议
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_resource")
public class SilResource extends BaseEntity {
    /** task_id */
    private Long taskId;

    /** segment_id */
    private Long segmentId;

    /** JSON 船舶配置 */
    private String shipConfig;

    /** JSON 人员配置 */
    private String personConfig;

    /** JSON 物资配置 */
    private String materialConfig;

    /** 依据 */
    private String basis;

    /** 费用估算 */
    private BigDecimal costEstimate;

}
