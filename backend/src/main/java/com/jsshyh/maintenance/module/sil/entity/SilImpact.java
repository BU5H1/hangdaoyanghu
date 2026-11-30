package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 淤积影响范围
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_impact")
public class SilImpact extends BaseEntity {
    /** alarm_id */
    private Long alarmId;

    /** 影响航段 */
    private String segmentIds;

    /** 通航风险 */
    private String navRisk;

    /** 受限船型 */
    private String restrictedShipTypes;

    /** 影响范围 */
    private BigDecimal affectedArea;

    /** 风险等级 */
    private String riskLevel;

    /** 说明 */
    private String description;

    /** GEO_POLY */
    private BigDecimal geom;

}
