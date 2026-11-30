package com.jsshyh.maintenance.module.mob.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 周边设施检索
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mob_nearby_search")
public class MobNearbySearch extends BaseEntity {
    /** user_id */
    private Long userId;

    /** 检索类型集合 */
    private String bizTypes;

    /** 检索中心 */
    private BigDecimal centerLon;

    /** 检索中心 */
    private BigDecimal centerLat;

    /** 检索中心 */
    private BigDecimal centerGeom;

    /** 检索半径 */
    private BigDecimal radius;

    /** 关键词 */
    private String keyword;

    /** 结果数 */
    private String resultCount;

    /** 检索时间 */
    private LocalDateTime searchAt;

}
