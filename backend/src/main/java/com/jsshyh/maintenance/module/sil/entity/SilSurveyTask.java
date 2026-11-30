package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 水文测量任务
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_survey_task")
public class SilSurveyTask extends BaseEntity {
    /** 任务编号 */
    private String taskNo;

    /** 任务名称 */
    private String taskName;

    /** hydro_survey/depth_survey/sediment_surve */
    private String taskType;

    /** 航道 */
    private Long channelId;

    /** 涉及航段 */
    private String segmentIds;

    /** 计划工期 */
    private LocalDate planStart;

    /** 计划工期 */
    private LocalDate planEnd;

    /** 作业船舶 */
    private Long shipId;

    /** 测量设备 */
    private String deviceIds;

    /** 负责人 */
    private Long leaderId;

    /** 执行进度 */
    private BigDecimal progress;

    /** planned/doing/done/archived */
    private String status;

    /** 未归档/已归档 */
    private String archiveStatus;

}
