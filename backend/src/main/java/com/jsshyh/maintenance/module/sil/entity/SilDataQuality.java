package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 回淤数据质控
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_data_quality")
public class SilDataQuality extends BaseEntity {
    /** data_id */
    private Long dataId;

    /** 来源批次 */
    private String sourceBatch;

    /** 类型 */
    private String issueType;

    /** 描述 */
    private String description;

    /** 诊断结果 */
    private String diagnoseResult;

    /** 处理方式 */
    private String handleMethod;

    /** 处理结果 */
    private String handleResult;

    /** 状态 */
    private String status;

}
