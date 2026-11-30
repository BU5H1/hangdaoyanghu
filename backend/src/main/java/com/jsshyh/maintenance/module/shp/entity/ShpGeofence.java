package com.jsshyh.maintenance.module.shp.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 电子围栏
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("shp_geofence")
public class ShpGeofence extends BaseEntity {
    /** 围栏编号 */
    private String fenceNo;

    /** 围栏名称 */
    private String name;

    /** 围栏类型 */
    private String fenceType;

    /** 区域形状 */
    private String shape;

    /** 管控规则 */
    private String ruleMode;

    /** 作业区域 */
    private String workArea;

    /** 区域顶点(JSON) */
    private String points;

    /** 中心经度 */
    private BigDecimal centerLng;

    /** 中心纬度 */
    private BigDecimal centerLat;

    /** 走廊半宽(m) */
    private Integer corridorM;

    /** 区域面积(km²) */
    private BigDecimal areaSqkm;

    /** 告警等级 */
    private String alertLevel;

    /** 生效日期 */
    private LocalDate validFrom;

    /** 失效日期 */
    private LocalDate validTo;

    /** 状态 */
    private String status;

    /** 管理单位 */
    private String unitName;

    /** 备注 */
    private String remark;

}
