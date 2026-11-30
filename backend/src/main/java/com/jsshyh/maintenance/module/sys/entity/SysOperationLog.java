package com.jsshyh.maintenance.module.sys.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 操作审计日志
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_operation_log")
public class SysOperationLog extends BaseEntity {
    /** user_id */
    private Long userId;

    /** user_name */
    private String userName;

    /** 模块 */
    private String module;

    /** 操作 */
    private String operation;

    /** 方法 */
    private String method;

    /** 请求地址 */
    private String requestUri;

    /** 请求参数 */
    private String params;

    /** 结果码 */
    private String resultCode;

    /** ip */
    private String ip;

    /** user_agent */
    private String userAgent;

    /** 耗时 */
    private Integer duration;

}
