package com.jsshyh.maintenance.module.tele.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 航标动态管理
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("hb_work_order")
public class HbWorkOrder extends BaseEntity {
    /** 工单编号 */
    private String code;

    /** 工单名称 */
    private String name;

    /** 工单类别 */
    private String category;

    /** 航标ID */
    private Long beaconId;

    /** 航标名称 */
    private String beaconName;

    /** 工单状态 */
    private String status;

    /** 工单内容 */
    private String content;

    /** 创建人 */
    private String creator;

    /** 提交时间 */
    private LocalDateTime submitTime;

    /** 完成时间 */
    private LocalDateTime finishTime;

}
