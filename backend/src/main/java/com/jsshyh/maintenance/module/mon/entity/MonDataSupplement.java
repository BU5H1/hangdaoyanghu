package com.jsshyh.maintenance.module.mon.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 监测数据补录
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mon_data_supplement")
public class MonDataSupplement extends BaseEntity {
    /** station_id */
    private Long stationId;

    /** 要素 */
    private String metricCode;

    /** 断线时段 */
    private String startTime;

    /** 断线时段 */
    private String endTime;

    /** 方式 */
    private BigDecimal method;

    /** 补录值 */
    private String fillValue;

    /** 补录条数 */
    private Integer fillCount;

    /** 操作人 */
    private String operator;

    /** 补录原因 */
    private String reason;

    /** 校验状态 */
    private String verifyStatus;

    /** 校验人 */
    private String verifyBy;

}
