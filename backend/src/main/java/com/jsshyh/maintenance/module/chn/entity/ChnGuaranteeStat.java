package com.jsshyh.maintenance.module.chn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 尺度保证率统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("chn_guarantee_stat")
public class ChnGuaranteeStat extends BaseEntity {
    /** 周期类型 */
    private String periodType;

    /** 周期值 */
    private String period;

    /** 区域 */
    private String regionCode;

    /** 机构 */
    private Long orgId;

    /** 航段 */
    private Long segmentId;

    /** 统计总次数 */
    private Integer totalCount;

    /** 达标次数 */
    private Integer qualifiedCount;

    /** 保证率 */
    private BigDecimal guaranteeRate;

    /** 达标率 */
    private BigDecimal reachingRate;

    /** 优良率 */
    private BigDecimal excellentRate;

    /** 排名 */
    private String rankNo;

    /** 得分 */
    private String score;

}
