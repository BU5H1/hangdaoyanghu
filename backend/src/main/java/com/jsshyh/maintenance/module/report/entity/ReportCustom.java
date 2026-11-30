package com.jsshyh.maintenance.module.report.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 自定义报表
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("report_custom")
public class ReportCustom extends BaseEntity {
    /** 报表名称 */
    private String name;

    /** 业务类型 */
    private String bizType;

    /** 列定义 */
    private String columnsJson;

    /** 创建人 */
    private String creator;

    /** 状态 */
    private String status;

}
