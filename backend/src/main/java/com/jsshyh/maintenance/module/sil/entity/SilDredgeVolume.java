package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 疏浚工程量
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_dredge_volume")
public class SilDredgeVolume extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** priority_id */
    private Long priorityId;

    /** 疏浚面积 */
    private BigDecimal siltArea;

    /** 平均厚度 */
    private BigDecimal avgThickness;

    /** 疏浚方量 */
    private BigDecimal dredgeVolume;

    /** 作业区段 */
    private String workZone;

    /** 计算方式 */
    private String calcMethod;

    /** 工程量清单 */
    private String listJson;

}
