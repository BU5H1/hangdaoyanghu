package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 计划执行考评
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_evaluation")
public class RptEvaluation extends BaseEntity {
    /** 考评周期 */
    private String period;

    /** 被考评机构 */
    private Long orgId;

    /** 计划执行率 */
    private BigDecimal planExecRate;

    /** 任务完成率 */
    private BigDecimal taskCompletionRate;

    /** 尺度保证率 */
    private BigDecimal scaleGuaranteeRate;

    /** 隐患整改率 */
    private BigDecimal hazardRectifyRate;

    /** 综合得分 */
    private BigDecimal score;

    /** 排名 */
    private String rankNo;

    /** 优秀/良好/合格/不合格 */
    private String resultLevel;

    /** 考评报告 */
    private Long reportFileId;

}
