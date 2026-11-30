package com.jsshyh.maintenance.module.plan.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 重点项目库
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("plan_project_lib")
public class PlanProjectLib extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 项目库名称 */
    private String name;

    /** 立项单位 */
    private String orgName;

    /** 开始年份 */
    private Integer yearStart;

    /** 结束年份 */
    private Integer yearEnd;

    /** 数量 */
    private Integer itemCount;

    /** 经费(万) */
    private BigDecimal budget;

    /** 项目库状态 */
    private String status;

    /** 汇总状态 */
    private String summaryStatus;

    /** 时间 */
    private LocalDateTime reportTime;

    /** 备注 */
    private String remark;

}
