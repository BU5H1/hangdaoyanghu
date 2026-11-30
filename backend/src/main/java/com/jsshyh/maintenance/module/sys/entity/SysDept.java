package com.jsshyh.maintenance.module.sys.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 单位/行政区划
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_dept")
public class SysDept extends BaseEntity {
    /** 上级 */
    private Long parentId;

    /** 单位名称 */
    private String deptName;

    /** 祖级列表 */
    private String ancestors;

    /** 排序 */
    private Integer sort;

    /** 负责人 */
    private String leader;

    /** 联系电话 */
    private String phone;

    /** 层级 */
    private String levelType;

    /** 状态 */
    private String status;

}
