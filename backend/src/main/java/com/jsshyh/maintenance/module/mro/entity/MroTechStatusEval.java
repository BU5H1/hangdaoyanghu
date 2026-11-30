package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 技术状态评估
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_tech_status_eval")
public class MroTechStatusEval extends BaseEntity {
    /** 评估编号 */
    private String evalNo;

    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 管理单位 */
    private String unitName;

    /** 评估日期 */
    private LocalDate evalDate;

    /** 模型版本 */
    private String modelVersion;

    /** 主机得分 */
    private BigDecimal mainScore;

    /** 辅机得分 */
    private BigDecimal auxScore;

    /** 导航得分 */
    private BigDecimal navScore;

    /** 助航得分 */
    private BigDecimal aidScore;

    /** 船体得分 */
    private BigDecimal hullScore;

    /** 健康指数 */
    private BigDecimal healthIndex;

    /** 老化程度(%) */
    private BigDecimal agingDegree;

    /** 风险等级 */
    private String riskLevel;

    /** 评估结论 */
    private String evalConclusion;

    /** 维修建议 */
    private String maintAdvice;

    /** 状态 */
    private String status;

    /** 评估人 */
    private String evalUser;

    /** 确认人 */
    private String confirmUser;

    /** 报告文件 */
    private String reportFile;

    /** 备注 */
    private String remark;

}
