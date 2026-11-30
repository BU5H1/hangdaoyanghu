package com.jsshyh.maintenance.module.sys.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 角色
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_role")
public class SysRole extends BaseEntity {
    /** 角色名称 */
    private String roleName;

    /** 权限字符 */
    private String roleKey;

    /** 排序 */
    private Integer sort;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
