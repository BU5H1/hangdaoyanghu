package com.jsshyh.maintenance.module.chn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 航道断面
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("chn_section")
public class ChnSection extends BaseEntity {
    /** survey_id */
    private Long surveyId;

    /** segment_id */
    private Long segmentId;

    /** 里程 */
    private BigDecimal mileage;

    /** 断面号 */
    private String sectionNo;

    /** 水位 */
    private String waterLevel;

    /** JSON 断面点列 */
    private String sectionPoints;

    /** 断面宽度 */
    private BigDecimal width;

    /** 断面面积 */
    private BigDecimal area;

    /** GEO_LINE 断面线 */
    private BigDecimal geom;

}
