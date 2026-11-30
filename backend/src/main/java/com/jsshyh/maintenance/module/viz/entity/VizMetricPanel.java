package com.jsshyh.maintenance.module.viz.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 专题指标面板
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("viz_metric_panel")
public class VizMetricPanel extends BaseEntity {
    /** scene_id */
    private Long sceneId;

    /** 面板名称 */
    private String panelName;

    /** 指标集合 */
    private String metricCodes;

    /** 图表类型 */
    private String chartType;

    /** JSON 配置 */
    private String config;

}
