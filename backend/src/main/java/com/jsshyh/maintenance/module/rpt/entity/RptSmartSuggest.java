package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 智能编制建议
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_smart_suggest")
public class RptSmartSuggest extends BaseEntity {
    /** 类型 */
    private String suggestType;

    /** 依据 */
    private String basis;

    /** 建议内容 */
    private String content;

    /** 置信度 */
    private String confidence;

    /** 是否采纳 */
    private String adoptedFlag;

}
