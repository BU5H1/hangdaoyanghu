package com.jsshyh.maintenance.module.scale.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 计划尺度明细
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("scale_plan_detail")
public class ScalePlanDetail extends BaseEntity {
    /** 计划ID */
    private Long planId;

    /** 航道名称 */
    private String channelName;

    /** 区段起点里程 */
    private String sectionStart;

    /** 区段讫点里程 */
    private String sectionEnd;

    /** 航道等级 */
    private String levelName;

    /** 长度(km) */
    private BigDecimal length;

    /** 通航宽度(m) */
    private BigDecimal navWidth;

    /** 最小水深(m) */
    private BigDecimal minDepth;

    /** 底宽(m) */
    private BigDecimal bottomWidth;

    /** 弯曲半径(m) */
    private BigDecimal bendRadius;

    /** 设计最低通航水位(m) */
    private BigDecimal designLevel;

    /** 底标高(m) */
    private BigDecimal bottomElevation;

    /** 保证率(%) */
    private BigDecimal guaranteeRate;

    /** 管理单位 */
    private String manageUnit;

    /** 关联水位站 */
    private String waterStation;

    /** 采集时间 */
    private LocalDateTime collectTime;

}
