package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 航标异动统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_beacon_change")
public class RptBeaconChange extends BaseEntity {
    /** 周期 */
    private String period;

    /** 机构 */
    private Long orgId;

    /** 异动类型 */
    private String changeType;

    /** 数量 */
    private Integer count;

    /** 明细 */
    private String detailJson;

}
