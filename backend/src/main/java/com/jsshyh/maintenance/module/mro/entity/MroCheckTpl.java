package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;

/**
 * 安全检查模板
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_check_tpl")
public class MroCheckTpl extends BaseEntity {
    /** 模板编号 */
    private String tplNo;

    /** 模板名称 */
    private String tplName;

    /** 检查类型 */
    private String checkType;

    /** 适用船型 */
    private String vesselType;

    /** 检查项数 */
    private Integer itemCount;

    /** 标准依据 */
    private String standardRef;

    /** 版本号 */
    private String version;

    /** 生效日期 */
    private LocalDate effectiveDate;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
