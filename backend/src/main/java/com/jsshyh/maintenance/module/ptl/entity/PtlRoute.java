package com.jsshyh.maintenance.module.ptl.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 巡查路线
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("ptl_route")
public class PtlRoute extends BaseEntity {
    /** 路线名称 */
    private String routeName;

    /** channel_id */
    private Long channelId;

    /** 类型 */
    private String routeType;

    /** JSON 路径点 */
    private String waypoints;

    /** GEO_LINE 路线 */
    private BigDecimal geom;

    /** 里程 */
    private BigDecimal distance;

    /** 预计时长 */
    private Integer estDuration;

    /** 状态 */
    private String status;

}
