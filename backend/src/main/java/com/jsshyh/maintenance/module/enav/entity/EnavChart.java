package com.jsshyh.maintenance.module.enav.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 电子航道图数据
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("enav_chart")
public class EnavChart extends BaseEntity {
    /** chart_code */
    private String chartCode;

    /** 海图名称 */
    private String chartName;

    /** 格式 */
    private String chartFormat;

    /** 比例尺 */
    private BigDecimal chartScale;

    /** 版本 */
    private String chartVersion;

    /** 发布日期 */
    private LocalDate publishDate;

    /** 范围 */
    private String bbox;

    /** 数据文件 */
    private Long fileId;

    /** 状态 */
    private String status;

}
