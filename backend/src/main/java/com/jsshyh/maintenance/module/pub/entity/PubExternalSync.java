package com.jsshyh.maintenance.module.pub.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 外部平台汇聚
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pub_external_sync")
public class PubExternalSync extends BaseEntity {
    /** 目标系统 */
    private BigDecimal targetSystem;

    /** 数据类型 */
    private String dataType;

    /** 批次号 */
    private String batchNo;

    /** 数据量 */
    private String dataCount;

    /** 同步时间 */
    private LocalDateTime syncAt;

    /** 结果 */
    private String result;

    /** 回执编号 */
    private String receiptNo;

    /** 错误信息 */
    private String errorMsg;

}
