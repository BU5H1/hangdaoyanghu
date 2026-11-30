package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 预报成果归档
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_archive")
public class SilArchive extends BaseEntity {
    /** 类型 */
    private String resultType;

    /** task_id */
    private Long taskId;

    /** 关联报告 */
    private Long reportId;

    /** 版本 */
    private String dataVersion;

    /** 归档时间 */
    private LocalDateTime archiveAt;

    /** 归档人 */
    private Long archiverId;

    /** 保存期限 */
    private String retention;

    /** 成果文件 */
    private Long fileId;

    /** 状态 */
    private String status;

}
