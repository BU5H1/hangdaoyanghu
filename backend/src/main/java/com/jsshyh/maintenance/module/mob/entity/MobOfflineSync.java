package com.jsshyh.maintenance.module.mob.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 离线同步日志
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mob_offline_sync")
public class MobOfflineSync extends BaseEntity {
    /** user_id */
    private Long userId;

    /** 设备 */
    private Long deviceId;

    /** 数据类型 */
    private String dataType;

    /** 本地标识 */
    private Long localId;

    /** 记录数 */
    private String recordCount;

    /** 同步时间 */
    private LocalDateTime syncAt;

    /** 状态 */
    private String syncStatus;

    /** 失败数 */
    private String failCount;

    /** 错误信息 */
    private String errorMsg;

}
