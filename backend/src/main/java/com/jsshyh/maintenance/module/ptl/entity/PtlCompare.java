package com.jsshyh.maintenance.module.ptl.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 多期巡查对比
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("ptl_compare")
public class PtlCompare extends BaseEntity {
    /** 对比范围 */
    private Long channelId;

    /** 对比范围 */
    private Long segmentId;

    /** 对比期次 */
    private String periodA;

    /** 对比期次 */
    private String periodB;

    /** 对比维度 */
    private String compareDim;

    /** 对比结果 */
    private String resultJson;

    /** 趋势说明 */
    private String trendDesc;

    /** 对比图件 */
    private Long fileId;

}
