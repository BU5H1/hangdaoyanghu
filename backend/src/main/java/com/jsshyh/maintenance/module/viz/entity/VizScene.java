package com.jsshyh.maintenance.module.viz.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 可视化场景
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("viz_scene")
public class VizScene extends BaseEntity {
    /** 场景名称 */
    private String sceneName;

    /** 类型 */
    private String sceneType;

    /** JSON 布局 */
    private String layoutConfig;

    /** 机构 */
    private Long orgId;

    /** 状态 */
    private String status;

}
