package com.jsshyh.maintenance.module.bcn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 航标周边水深
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("bcn_beacon_waterdepth")
public class BcnBeaconWaterdepth extends BaseEntity {
    /** beacon_id */
    private Long beaconId;

    /** 关联尺度探测 */
    private Long surveyId;

    /** 测量日期 */
    private LocalDate surveyDate;

    /** 水深 */
    private BigDecimal depthValue;

    /** 淤积厚度 */
    private BigDecimal siltThickness;

    /** 地形变化 */
    private String terrainChange;

    /** 是否浅点 */
    private String shallowFlag;

    /** 监测位置 */
    private BigDecimal geom;

    /** 数据来源 */
    private String dataSource;

}
