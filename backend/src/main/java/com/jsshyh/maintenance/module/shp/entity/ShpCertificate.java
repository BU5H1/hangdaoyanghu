package com.jsshyh.maintenance.module.shp.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;

/**
 * 船舶证书
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("shp_certificate")
public class ShpCertificate extends BaseEntity {
    /** ship_id */
    private Long shipId;

    /** 证书类型 */
    private String certType;

    /** 证书编号 */
    private String certNo;

    /** 发证机构 */
    private String issueOrg;

    /** 发证日期 */
    private LocalDate issueDate;

    /** 有效期 */
    private String validFrom;

    /** 有效期 */
    private String validTo;

    /** 证书附件 */
    private Long fileId;

    /** 状态 */
    private String status;

}
