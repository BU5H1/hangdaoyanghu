package com.jsshyh.maintenance.module.intg.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 外部系统
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("int_system")
public class IntSystem extends BaseEntity {
    /** 系统编码 */
    private String systemCode;

    /** 系统名称 */
    private String systemName;

    /** 监测/海图/生产/调度/政务/部级 */
    private String systemType;

    /** input/output/bidirectional */
    private String direction;

    /** MQTT/RESTful/WebSocket/SSE/Database/File */
    private String protocol;

    /** 接入地址 */
    private String endpoint;

    /** 责任单位 */
    private Long ownerOrgId;

    /** 启用/停用 */
    private String status;

}
