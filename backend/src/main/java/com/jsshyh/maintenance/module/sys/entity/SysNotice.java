package com.jsshyh.maintenance.module.sys.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 公告通知
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_notice")
public class SysNotice extends BaseEntity {
    /** 标题 */
    private String title;

    /** 正文 */
    private String content;

    /** 类型 */
    private String noticeType;

    /** 发布机构 */
    private Long publishOrgId;

    /** 发布时间 */
    private LocalDateTime publishAt;

    /** 状态 */
    private String status;

}
