package com.jsshyh.maintenance.module.pub.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 尺度数据编辑日志
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pub_edit_log")
public class PubEditLog extends BaseEntity {
    /** scale_id */
    private Long scaleId;

    /** 类型 */
    private String editType;

    /** JSON */
    private String beforeSnapshot;

    /** JSON */
    private String afterSnapshot;

    /** 编辑人 */
    private Long editorId;

    /** 编辑时间 */
    private LocalDateTime editAt;

}
