package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 回淤分析模型
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_model")
public class SilModel extends BaseEntity {
    /** 模型名称 */
    private String modelName;

    /** 类型 */
    private String modelType;

    /** 版本 */
    private String modelVersion;

    /** 算法说明 */
    private String algorithmDesc;

    /** JSON 输入参数 */
    private String inputParams;

    /** 状态 */
    private String status;

}
