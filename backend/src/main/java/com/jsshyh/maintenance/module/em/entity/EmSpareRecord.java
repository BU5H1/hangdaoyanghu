package com.jsshyh.maintenance.module.em.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 备品出入库记录
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("em_spare_record")
public class EmSpareRecord extends BaseEntity {
    /** 备品ID */
    private Long spareId;

    /** 备品名称 */
    private String spareName;

    /** 出入库类型 */
    private String bizType;

    /** 数量 */
    private Integer quantity;

    /** 单位 */
    private String unit;

    /** 操作时间 */
    private LocalDateTime operateTime;

    /** 操作人 */
    private String operator;

    /** 备注 */
    private String remark;

}
