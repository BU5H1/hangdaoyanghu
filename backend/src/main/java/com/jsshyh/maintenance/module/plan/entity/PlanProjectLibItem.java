package com.jsshyh.maintenance.module.plan.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 项目库明细
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("plan_project_lib_item")
public class PlanProjectLibItem extends BaseEntity {
    /** 项目库ID */
    private Long libId;

    /** 项目类型 */
    private String maintainType;

    /** 项目年度 */
    private Integer year;

    /** 项目名称 */
    private String projectName;

    /** 项目预算(万元) */
    private BigDecimal budget;

    /** 项目类别 */
    private String category;

    /** 疏浚(万方) */
    private BigDecimal dredgeAmount;

    /** 护岸(米) */
    private BigDecimal revetmentLength;

    /** 航标(座) */
    private Integer beaconCount;

    /** 其他工程量 */
    private String otherQuantity;

    /** 航道名称 */
    private String channelName;

    /** 航道编号 */
    private String channelCode;

    /** 项目起点桩号 */
    private String startStake;

    /** 项目终点桩号 */
    private String endStake;

    /** 建设单位 */
    private String buildUnit;

    /** 必要性 */
    private String necessity;

    /** 实施内容 */
    private String implementContent;

    /** 附件 */
    private String attachment;

    /** 备注 */
    private String remark;

}
