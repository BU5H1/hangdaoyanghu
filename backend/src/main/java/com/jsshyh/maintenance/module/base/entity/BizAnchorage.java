package com.jsshyh.maintenance.module.base.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 锚地信息
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("biz_anchorage")
public class BizAnchorage extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 锚地名称 */
    private String name;

    /** 所在行政区划 */
    private String district;

    /** 所属航道名称 */
    private String channelName;

    /** 所属航段名称 */
    private String sectionName;

    /** 航道类型 */
    private String channelType;

    /** 岸别 */
    private String bank;

    /** 锚地类型 */
    private String anchorageType;

    /** 结构型式 */
    private String structure;

    /** 泊位个数 */
    private Integer berthCount;

    /** 岸线长度(m) */
    private BigDecimal shorelineLength;

    /** 锚地面积(万㎡) */
    private BigDecimal area;

    /** 水深(m) */
    private BigDecimal waterDepth;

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
