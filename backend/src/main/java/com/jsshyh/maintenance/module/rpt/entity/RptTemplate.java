package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 报模板
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_template")
public class RptTemplate extends BaseEntity {
    /** template_code */
    private BigDecimal templateCode;

    /** 模板名称 */
    private BigDecimal templateName;

    /** 类型 */
    private String reportType;

    /** 业务域 */
    private String bizDomain;

    /** JSON 内容配置 */
    private String contentConfig;

    /** 状态 */
    private String status;

}
