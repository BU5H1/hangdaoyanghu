package com.jsshyh.maintenance.module.check.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 养护技术核查
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("tech_check")
public class TechCheck extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 部门 */
    private String dept;

    /** 考核表名称 */
    private String name;

    /** 年度 */
    private Integer year;

    /** 创建人 */
    private String createUser;

    /** 状态 */
    private String status;

    /** 上报时间 */
    private LocalDateTime reportTime;

    /** 得分 */
    private BigDecimal score;

    /** 备注 */
    private String remark;

}
