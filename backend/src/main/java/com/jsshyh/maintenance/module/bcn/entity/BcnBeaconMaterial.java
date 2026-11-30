package com.jsshyh.maintenance.module.bcn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;

/**
 * 航标器材配置
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("bcn_beacon_material")
public class BcnBeaconMaterial extends BaseEntity {
    /** beacon_id */
    private Long beaconId;

    /** material_id */
    private Long materialId;

    /** 配置数量 */
    private String configQty;

    /** 安装日期 */
    private LocalDate installDate;

    /** 更换周期 */
    private String replaceCycle;

    /** 最近更换日期 */
    private LocalDate lastReplaceDate;

    /** 状态 */
    private String status;

}
