package com.jsshyh.maintenance.module.plan.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;

/**
 * 计划文件
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("plan_file")
public class PlanFile extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 单位名称 */
    private String unitName;

    /** 文件类别 */
    private String category;

    /** 文件名称 */
    private String fileName;

    /** 上传日期 */
    private LocalDate uploadDate;

    /** 附件 */
    private Long fileId;

    /** 备注 */
    private String remark;

}
