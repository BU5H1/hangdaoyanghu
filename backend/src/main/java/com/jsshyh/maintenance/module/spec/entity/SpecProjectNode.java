package com.jsshyh.maintenance.module.spec.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;

/**
 * 项目节点
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("spec_project_node")
public class SpecProjectNode extends BaseEntity {
    /** 项目ID */
    private Long projectId;

    /** 节点编码 */
    private String nodeCode;

    /** 节点名称 */
    private String nodeName;

    /** 节点日期 */
    private LocalDate nodeDate;

    /** 所属阶段 */
    private String phase;

    /** 节点状态 */
    private String status;

    /** 项目建议书附件 */
    private String suggestionFile;

    /** 立项依据文件 */
    private String basisFile;

    /** 备注 */
    private String remark;

}
