package com.jsshyh.maintenance.module.viz.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 可视化图层
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("viz_layer")
public class VizLayer extends BaseEntity {
    /** scene_id */
    private Long sceneId;

    /** 图层名称 */
    private String layerName;

    /** 类型 */
    private String layerType;

    /** 数据源 */
    private String dataSource;

    /** JSON 样式 */
    private String styleConfig;

    /** 层级 */
    private Integer zIndex;

    /** 默认显示 */
    private String defaultVisible;

}
