package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 库存预警记录
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_alert")
public class MatAlert extends BaseEntity {
    /** 预警编号 */
    private String alertNo;

    /** 预警类型 */
    private String alertType;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 仓库 */
    private String warehouse;

    /** 预警级别 */
    private String level;

    /** 预警内容 */
    private String content;

    /** 接收角色 */
    private String targetRole;

    /** 处理状态 */
    private String status;

    /** 触发时间 */
    private LocalDateTime firedAt;

    /** 处理时间 */
    private LocalDateTime handledAt;

}
