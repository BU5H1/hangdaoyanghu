package com.jsshyh.maintenance.module.base.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 维护记录
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("biz_maintain_record")
public class BizMaintainRecord extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 维护单位 */
    private String unitName;

    /** 对象类型 */
    private String objectType;

    /** 对象ID */
    private Long objectId;

    /** 对象名称 */
    private String objectName;

    /** 维护记录名称 */
    private String recordName;

    /** 维护日期 */
    private LocalDate maintainDate;

    /** 经费(元) */
    private BigDecimal cost;

    /** 维护内容 */
    private String content;

    /** 附件 */
    private Long fileId;

}
