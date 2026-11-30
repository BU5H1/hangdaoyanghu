package com.jsshyh.maintenance.module.base.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 整治建筑物
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("biz_regulation")
public class BizRegulation extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 整治建筑物类型 */
    private String buildType;

    /** 整治建筑物名称 */
    private String name;

    /** 所在行政区划 */
    private String district;

    /** 所属航道名称 */
    private String channelName;

    /** 所属航段名称 */
    private String sectionName;

    /** 航道类型 */
    private String channelType;

    /** 航段现状技术等级 */
    private String techLevel;

    /** 技术状况分类 */
    private String techCategory;

    /** 标志岸别 */
    private String bank;

    /** 岸线长度(m) */
    private BigDecimal shorelineLength;

    /** 建成时间 */
    private LocalDate buildDate;

    /** 设计顶标高(m) */
    private BigDecimal designTopElevation;

    /** 设计底标高(m) */
    private BigDecimal designBottomElevation;

    /** 建筑结构性质 */
    private String structureNature;

    /** 建筑结构形式 */
    private String structureForm;

    /** 经度 */
    private BigDecimal lng;

    /** 纬度 */
    private BigDecimal lat;

    /** 图片 */
    private String imageUrl;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
