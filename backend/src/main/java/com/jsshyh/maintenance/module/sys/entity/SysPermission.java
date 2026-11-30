package com.jsshyh.maintenance.module.sys.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 权限资源
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_permission")
public class SysPermission extends BaseEntity {
    /** 上级 */
    private Long parentId;

    /** 权限编码 */
    private String permCode;

    /** 名称 */
    private String permName;

    /** 类型 */
    private String permType;

    /** 前端路由 */
    private String path;

    /** 组件 */
    private String component;

    /** 接口地址 */
    private String api;

    /** 排序 */
    private Integer sortNo;

}
