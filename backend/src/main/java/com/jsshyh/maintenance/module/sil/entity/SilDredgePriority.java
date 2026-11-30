package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 疏浚优先级
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_dredge_priority")
public class SilDredgePriority extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** 风险等级 */
    private String riskLevel;

    /** 碍航程度 */
    private String obstructionDegree;

    /** 通航密度 */
    private String navDensity;

    /** 紧急程度 */
    private String urgency;

    /** 优先级得分 */
    private String priorityScore;

    /** 排序 */
    private Integer rankNo;

    /** 周期 */
    private String period;

}
