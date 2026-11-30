package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 回淤决策成果
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_decision_report")
public class SilDecisionReport extends BaseEntity {
    /** 类型 */
    private String reportType;

    /** 周期 */
    private String period;

    /** 涉及航段 */
    private String segmentIds;

    /** TEXT 报告正文 */
    private String content;

    /** 图表集合 */
    private String chartIds;

    /** JSON 一张图配置 */
    private String mapConfig;

    /** 导出文件 */
    private Long fileId;

    /** 导出时间 */
    private LocalDateTime exportAt;

    /** 编制人 */
    private String reportBy;

}
