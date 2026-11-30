package com.jsshyh.maintenance.module.kb.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;

/**
 * 养护资料库
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("kb_doc")
public class KbDoc extends BaseEntity {
    /** 资料标题 */
    private String title;

    /** 文号 */
    private String docNo;

    /** 资料类型 */
    private String docType;

    /** 发布单位 */
    private String publishUnit;

    /** 发布时间 */
    private LocalDate publishTime;

    /** 下载次数 */
    private Integer downloadCount;

    /** 附件 */
    private Long fileId;

    /** 摘要 */
    private String content;

}
