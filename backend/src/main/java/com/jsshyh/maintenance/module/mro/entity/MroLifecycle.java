package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 机务全生命周期
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_lifecycle")
public class MroLifecycle extends BaseEntity {
    /** 事件编号 */
    private String eventNo;

    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 管理单位 */
    private String unitName;

    /** 阶段 */
    private String stage;

    /** 事件日期 */
    private LocalDate eventDate;

    /** 事件类型 */
    private String eventType;

    /** 事件描述 */
    private String eventDesc;

    /** 费用(元) */
    private BigDecimal cost;

    /** 技术资料 */
    private String docNo;

    /** 经办人 */
    private String operator;

    /** 关联业务 */
    private String relatedBiz;

    /** 数据来源 */
    private String dataSource;

    /** 补录标记 */
    private String sourceFlag;

    /** 备注 */
    private String remark;

}
