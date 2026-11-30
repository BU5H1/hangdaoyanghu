package com.jsshyh.maintenance.module.base.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 船舶信息
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("biz_vessel")
public class BizVessel extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理权属单位 */
    private String unitName;

    /** 船名 */
    private String name;

    /** 船舶唯一编码 */
    private String vesselNo;

    /** 船舶种类 */
    private String vesselType;

    /** 作业状态 */
    private String workStatus;

    /** 航行区域 */
    private String sailingArea;

    /** 总长(m) */
    private BigDecimal length;

    /** 船宽(m) */
    private BigDecimal width;

    /** 型深(m) */
    private BigDecimal depth;

    /** 平均吃水(m) */
    private BigDecimal draft;

    /** 排水量(t) */
    private BigDecimal displacement;

    /** 总吨位(t) */
    private BigDecimal grossTonnage;

    /** 航速(kn) */
    private BigDecimal speed;

    /** 定员(人) */
    private Integer crew;

    /** 船质 */
    private String hullMaterial;

    /** 建造单位(出厂厂家) */
    private String buildUnit;

    /** 建造年月 */
    private LocalDate factoryDate;

    /** 作业能力 */
    private String workCapacity;

    /** 维护责任主体 */
    private String maintainUnit;

    /** 停靠基地 */
    private String berthBase;

    /** 维保周期 */
    private String maintenanceCycle;

    /** 能耗等级 */
    private String energyLevel;

    /** 证书编号 */
    private String certNo;

    /** 证书有效期 */
    private LocalDate certExpire;

    /** 证书状态 */
    private String certStatus;

    /** 主机型号 */
    private String engineModel;

    /** 主机台数 */
    private Integer engineCount;

    /** 主机功率(kW) */
    private BigDecimal enginePower;

    /** 主机转速(r/min) */
    private Integer engineSpeed;

    /** 主机制造单位 */
    private String engineMaker;

    /** 轴带发电机功率(kW) */
    private BigDecimal shaftGeneratorPower;

    /** 轴带发电机台数 */
    private Integer shaftGeneratorCount;

    /** 使用单位 */
    private String useUnit;

    /** 图片 */
    private String imageUrl;

    /** 状态 */
    private String status;

    /** 经度 */
    private BigDecimal lng;

    /** 纬度 */
    private BigDecimal lat;

    /** 备注 */
    private String remark;

}
