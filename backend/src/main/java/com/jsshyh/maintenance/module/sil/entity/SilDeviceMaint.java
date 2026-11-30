package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;

/**
 * 回淤终端运维
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_device_maint")
public class SilDeviceMaint extends BaseEntity {
    /** device_id */
    private Long deviceId;

    /** 类型 */
    private String maintType;

    /** 维护日期 */
    private LocalDate maintDate;

    /** 故障描述 */
    private String faultDesc;

    /** 处理说明 */
    private String handleDesc;

    /** 维护人 */
    private String operator;

    /** 下次维护 */
    private String nextDate;

    /** 附件 */
    private String attachmentIds;

}
