package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;

/**
 * 多源测量数据汇聚
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_multisource")
public class SilMultisource extends BaseEntity {
    /** 类型 */
    private String dataType;

    /** 来源系统 */
    private String sourceSystem;

    /** survey_task_id */
    private Long surveyTaskId;

    /** 测量日期 */
    private LocalDate surveyDate;

    /** 空间基准 */
    private String spatialRef;

    /** 点数 */
    private String pointCount;

    /** 数据文件 */
    private Long fileId;

    /** 对齐状态 */
    private String alignStatus;

    /** 质量状态 */
    private String qualityStatus;

}
