package com.jsshyh.maintenance.module.pub.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 养护尺度数据
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pub_scale_data")
public class PubScaleData extends BaseEntity {
    /** 所属数据目录 */
    private Long catalogId;

    /** 所属航段 */
    private Long segmentId;

    /** plan/actual/forecast */
    private String scaleType;

    /** 水深 */
    private BigDecimal depth;

    /** 宽度 */
    private BigDecimal width;

    /** 弯曲半径 */
    private BigDecimal bendRadius;

    /** 障碍物说明 */
    private String obstacle;

    /** 限制条件 */
    private String limitCondition;

    /** 有效时段 */
    private LocalDateTime validFrom;

    /** 有效时段 */
    private LocalDateTime validTo;

    /** auto/system/manual */
    private String dataSource;

    /** 待审核/已审核/退回 */
    private String auditStatus;

    /** 未发布/已发布/已下线 */
    private String publishStatus;

    /** 数据版本 */
    private String dataVersion;

    /** 编辑人 */
    private Long editorId;

    /** 编辑时间 */
    private LocalDateTime editAt;

}
