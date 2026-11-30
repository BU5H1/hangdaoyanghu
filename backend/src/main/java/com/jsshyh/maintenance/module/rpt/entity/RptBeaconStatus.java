package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 航标运行状态统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_beacon_status")
public class RptBeaconStatus extends BaseEntity {
    /** 统计日期 */
    private LocalDate statDate;

    /** 周期类型 */
    private String periodType;

    /** 航标总数 */
    private String totalCount;

    /** 正常数 */
    private String normalCount;

    /** 异常数 */
    private String abnormalCount;

    /** 离线数 */
    private String offlineCount;

    /** 失常次数 */
    private Integer faultTimes;

    /** 恢复及时率 */
    private BigDecimal recoveryTimelyRate;

    /** 正常率 */
    private BigDecimal normalRate;

    /** 趋势数据 */
    private String trendJson;

}
