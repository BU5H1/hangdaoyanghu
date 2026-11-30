package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 安全隐患知识库
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_hazard_kb")
public class MroHazardKb extends BaseEntity {
    /** 隐患编码 */
    private String hazardCode;

    /** 隐患分类 */
    private String hazardCategory;

    /** 隐患名称 */
    private String hazardName;

    /** 隐患描述 */
    private String hazardDesc;

    /** 风险等级 */
    private String riskLevel;

    /** 判定标准 */
    private String judgeCriteria;

    /** 防范措施 */
    private String prevention;

    /** 整改要求 */
    private String rectifyRequirement;

    /** 典型案例 */
    private String typicalCase;

    /** 适用船型 */
    private String applicableShipType;

    /** 版本号 */
    private String version;

    /** 引用次数 */
    private Integer useCount;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
