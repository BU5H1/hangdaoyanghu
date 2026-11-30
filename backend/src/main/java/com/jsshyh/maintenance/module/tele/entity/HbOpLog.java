package com.jsshyh.maintenance.module.tele.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 运行统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("hb_op_log")
public class HbOpLog extends BaseEntity {
    /** 养护单位 */
    private String unitName;

    /** 当月养护 */
    private Integer monthMaintain;

    /** 上月养护 */
    private Integer lastMonthMaintain;

    /** 年度养护 */
    private Integer yearMaintain;

    /** 账号 */
    private String account;

    /** 姓名 */
    private String userName;

    /** 状态 */
    private String status;

    /** IP */
    private String ip;

    /** 日志信息 */
    private String content;

}
