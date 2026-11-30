package com.jsshyh.maintenance.module.pub.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 尺度数据资源目录
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pub_data_catalog")
public class PubDataCatalog extends BaseEntity {
    /** catalog_code */
    private String catalogCode;

    /** 目录名称 */
    private String catalogName;

    /** 分类编码 */
    private String categoryCode;

    /** 数据类型 */
    private String dataType;

    /** 数据责任机构 */
    private Long ownerOrgId;

    /** JSON 元数据 */
    private String metaJson;

    /** 更新周期 */
    private String updateCycle;

    /** 发布状态 */
    private String publishStatus;

    /** 密级 */
    private String securityLevel;

}
