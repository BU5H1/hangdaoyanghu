package com.jsshyh.maintenance.module.mob.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 巡查路径规划
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mob_route_plan")
public class MobRoutePlan extends BaseEntity {
    /** user_id */
    private Long userId;

    /** task_id */
    private Long taskId;

    /** 类型 */
    private String planType;

    /** route_id */
    private Long routeId;

    /** JSON 路径 */
    private String waypoints;

    /** 里程 */
    private BigDecimal distance;

    /** 预计时长 */
    private Integer estDuration;

    /** 气象快照 */
    private String weatherSnapshot;

    /** 潮汐窗口 */
    private String tideWindow;

    /** 推荐理由 */
    private String recommendReason;

    /** 状态 */
    private String status;

}
