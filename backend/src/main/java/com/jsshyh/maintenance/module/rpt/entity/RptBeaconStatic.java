package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 航标静态信息统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_beacon_static")
public class RptBeaconStatic extends BaseEntity {
    /** 周期 */
    private String period;

    /** 维度 */
    private String dimension;

    /** 维度值 */
    private String dimensionValue;

    /** 数量 */
    private Integer count;

    /** 占比 */
    private BigDecimal ratio;

    /** 结构分析 */
    private String structureJson;

}
