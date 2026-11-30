package com.jsshyh.maintenance.module.intg.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 接口定义
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("int_interface")
public class IntInterface extends BaseEntity {
    /** system_id */
    private Long systemId;

    /** interface_code */
    private String interfaceCode;

    /** 接口名称 */
    private String interfaceName;

    /** 数据内容 */
    private String dataContent;

    /** 方向 */
    private String direction;

    /** 协议 */
    private String protocol;

    /** 频率 */
    private BigDecimal frequency;

    /** 最近同步时间 */
    private LocalDateTime lastSyncAt;

    /** 状态 */
    private String status;

}
