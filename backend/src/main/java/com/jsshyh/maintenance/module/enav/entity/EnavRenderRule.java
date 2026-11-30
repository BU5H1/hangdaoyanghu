package com.jsshyh.maintenance.module.enav.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 要素渲染规则
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("enav_render_rule")
public class EnavRenderRule extends BaseEntity {
    /** 要素编码 */
    private String featureCode;

    /** 渲染标准 */
    private String renderStandard;

    /** JSON 符号配置 */
    private String symbolConfig;

    /** JSON 注记配置 */
    private String labelConfig;

    /** 显示层级 */
    private Integer minZoom;

    /** 显示层级 */
    private Integer maxZoom;

    /** 状态 */
    private String status;

}
