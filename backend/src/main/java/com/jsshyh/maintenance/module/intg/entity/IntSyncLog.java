package com.jsshyh.maintenance.module.intg.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 数据交换日志
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("int_sync_log")
public class IntSyncLog extends BaseEntity {
    /** interface_id */
    private Long interfaceId;

    /** 批次号 */
    private String batchNo;

    /** 类型 */
    private String syncType;

    /** 数据量 */
    private String dataCount;

    /** 成功数 */
    private String successCount;

    /** 失败数 */
    private String failCount;

    /** 起止时间 */
    private LocalDateTime startAt;

    /** 起止时间 */
    private LocalDateTime endAt;

    /** 结果 */
    private String result;

    /** 错误信息 */
    private String errorMsg;

    /** 报文样例 */
    private String payloadSample;

}
