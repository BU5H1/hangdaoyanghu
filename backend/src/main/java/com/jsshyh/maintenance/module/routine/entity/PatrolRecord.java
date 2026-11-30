package com.jsshyh.maintenance.module.routine.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 巡查记录
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("patrol_record")
public class PatrolRecord extends BaseEntity {
    /** 任务ID */
    private Long taskId;

    /** 单位 */
    private String unitName;

    /** 巡查名称 */
    private String name;

    /** 事件分类 */
    private String eventCategory;

    /** 巡查类型 */
    private String patrolType;

    /** 开始时间 */
    private LocalDateTime startTime;

    /** 结束时间 */
    private LocalDateTime endTime;

    /** 巡查里程(km) */
    private BigDecimal mileage;

    /** 状态 */
    private String status;

    /** 处理人 */
    private String handler;

    /** 处理结果 */
    private String result;

    /** 附件 */
    private Long fileId;

}
