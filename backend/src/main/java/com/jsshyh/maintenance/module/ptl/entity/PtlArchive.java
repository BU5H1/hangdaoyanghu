package com.jsshyh.maintenance.module.ptl.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 巡查成果归档
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("ptl_archive")
public class PtlArchive extends BaseEntity {
    /** record_id */
    private Long recordId;

    /** plan_id */
    private Long planId;

    /** 类型 */
    private String archiveType;

    /** 文件 */
    private Long fileId;

    /** 关联测量成果 */
    private Long surveyId;

    /** 归档时间 */
    private LocalDateTime archiveAt;

    /** 归档人 */
    private String archiveBy;

    /** 保存期限 */
    private String retention;

}
