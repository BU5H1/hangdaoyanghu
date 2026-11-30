package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 养护时机推荐
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_maint_timing")
public class SilMaintTiming extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** 淤积趋势 */
    private String siltTrend;

    /** 气象窗口 */
    private String weatherWindow;

    /** 潮汐窗口 */
    private String tideWindow;

    /** 通航压力 */
    private String navPressure;

    /** 推荐时段 */
    private String recommendStart;

    /** 推荐时段 */
    private String recommendEnd;

    /** 推荐理由 */
    private String reason;

    /** 推荐分值 */
    private String score;

}
