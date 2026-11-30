package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 水下地形重构
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_terrain_model")
public class SilTerrainModel extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** 类型 */
    private String modelType;

    /** 数据来源 */
    private String surveyIds;

    /** 分辨率 */
    private BigDecimal resolution;

    /** 成果文件 */
    private Long fileId;

    /** 构建日期 */
    private LocalDate buildDate;

    /** 状态 */
    private String status;

}
