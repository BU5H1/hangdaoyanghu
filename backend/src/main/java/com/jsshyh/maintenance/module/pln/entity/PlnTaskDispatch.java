package com.jsshyh.maintenance.module.pln.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 任务指派执行
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pln_task_dispatch")
public class PlnTaskDispatch extends BaseEntity {
    /** task_id */
    private Long taskId;

    /** 指派对象类型 */
    private String dispatchTarget;

    /** 对象主键 */
    private Long targetId;

    /** 指派时间 */
    private LocalDateTime dispatchAt;

    /** 指派人 */
    private Long dispatcherId;

    /** 推送渠道 */
    private String pushChannel;

    /** 接收时间 */
    private LocalDateTime receiveAt;

    /** 执行进度 */
    private String progress;

    /** 完成时间 */
    private LocalDateTime finishAt;

    /** 反馈内容 */
    private String feedback;

    /** 状态 */
    private String status;

}
