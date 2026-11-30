package com.jsshyh.maintenance.module.sys.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 附件
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_file")
public class SysFile extends BaseEntity {
    /** 存储名称 */
    private String fileName;

    /** 原始名称 */
    private String originalName;

    /** 存储路径 */
    private String filePath;

    /** 大小(字节) */
    private Long fileSize;

    /** 类型 */
    private String fileType;

    /** 业务类型 */
    private String bizType;

    /** 业务ID */
    private Long bizId;

    /** 上传人 */
    private String uploadBy;

}
