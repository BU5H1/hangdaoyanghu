package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 台风后淤积评估
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_typhoon")
public class SilTyphoon extends BaseEntity {
    /** 台风名称 */
    private String typhoonName;

    /** 台风编号 */
    private String typhoonNo;

    /** 台风前测量 */
    private Long beforeSurveyId;

    /** 台风后测量 */
    private Long afterSurveyId;

    /** 淤积增量 */
    private String siltIncrement;

    /** 碍航情况 */
    private String obstructionDesc;

    /** 复航条件 */
    private String resumeCondition;

    /** 评估时间 */
    private LocalDateTime assessAt;

}
