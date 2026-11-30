package com.jsshyh.maintenance.module.em.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 应急预案
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("em_plan")
public class EmPlan extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 单位 */
    private String unitName;

    /** 部门 */
    private String dept;

    /** 预案名称 */
    private String name;

    /** 创建帐号 */
    private String creator;

    /** 创建时间 */
    private LocalDateTime createTime2;

    /** 演习状态 */
    private String drillStatus;

    /** 预案等级 */
    private String level;

    /** 预案内容 */
    private String content;

    /** 附件 */
    private Long fileId;

}
