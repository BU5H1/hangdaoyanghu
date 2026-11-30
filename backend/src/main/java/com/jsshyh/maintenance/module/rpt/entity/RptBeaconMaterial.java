package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 航标器材使用统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_beacon_material")
public class RptBeaconMaterial extends BaseEntity {
    /** 周期 */
    private String period;

    /** material_id */
    private Long materialId;

    /** 消耗量 */
    private String consumeQty;

    /** 更换频次 */
    private String replaceFreq;

    /** 使用效率 */
    private BigDecimal useEfficiency;

    /** 库存变化 */
    private String stockChange;

    /** 趋势 */
    private String trendJson;

}
