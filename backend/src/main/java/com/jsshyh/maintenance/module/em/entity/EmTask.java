package com.jsshyh.maintenance.module.em.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 应急任务
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("em_task")
public class EmTask extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 责任单位 */
    private String unitName;

    /** 工程名称 */
    private String name;

    /** 责任部门 */
    private String dutyDept;

    /** 实际经费(万) */
    private BigDecimal actualAmount;

    /** 状态 */
    private String status;

    /** 节点 */
    private String nodeStatus;

    /** 开始时间 */
    private LocalDate startTime;

    /** 结束时间 */
    private LocalDate endTime;

    /** 任务内容 */
    private String content;

}
