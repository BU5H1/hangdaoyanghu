package com.jsshyh.maintenance.module.scale.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 航道实际维护尺度
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("scale_actual")
public class ScaleActual extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 航道名称 */
    private String channelName;

    /** 区段起点里程 */
    private String sectionStart;

    /** 区段讫点里程 */
    private String sectionEnd;

    /** 年份 */
    private Integer year;

    /** 季度 */
    private String quarter;

    /** 通航宽度(m) */
    private BigDecimal navWidth;

    /** 最小水深(m) */
    private BigDecimal minDepth;

    /** 底宽(m) */
    private BigDecimal bottomWidth;

    /** 弯曲半径(m) */
    private BigDecimal bendRadius;

    /** 设计最低通航水位(m) */
    private BigDecimal designLevel;

    /** 底标高(m) */
    private BigDecimal bottomElevation;

    /** 采集时间 */
    private LocalDateTime collectTime;

}
