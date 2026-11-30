package com.jsshyh.maintenance.module.viz.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 空间查询日志
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("viz_query_log")
public class VizQueryLog extends BaseEntity {
    /** user_id */
    private Long userId;

    /** 类型 */
    private String queryType;

    /** JSON 查询条件 */
    private String params;

    /** 结果数 */
    private String resultCount;

    /** 查询时间 */
    private LocalDateTime queryAt;

}
