package com.jsshyh.maintenance.common;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * 通用 CRUD 控制器。
 * 请求参数按 camelCase 自动转下划线列名做等值过滤，支持 _like / _start / _end 后缀。
 */
public abstract class BaseCrudController<T extends BaseEntity> {

    private static final Set<String> RESERVED = Set.of("page", "size", "pageNum", "pageSize", "current",
            "orderBy", "keyword", "t", "sort", "asc", "desc", "orLikeCols", "orLikeVal");

    protected abstract IService<T> svc();

    @GetMapping("/page")
    public R<PageResult<T>> page(@RequestParam Map<String, String> params) {
        long current = num(params.containsKey("pageNum") ? params.get("pageNum") : params.get("page"), 1);
        long size = num(params.containsKey("pageSize") ? params.get("pageSize") : params.get("size"), 10);
        Page<T> page = new Page<>(current, size);
        IPage<T> result = svc().page(page, wrapper(params));
        return R.ok(PageResult.of(result));
    }

    @GetMapping("/list")
    public R<List<T>> list(@RequestParam Map<String, String> params) {
        return R.ok(svc().list(wrapper(params)));
    }

    @GetMapping("/{id}")
    public R<T> get(@PathVariable Long id) {
        return R.ok(svc().getById(id));
    }

    @PostMapping
    public R<T> save(@RequestBody T entity) {
        entity.setId(null);
        svc().save(entity);
        return R.ok(entity);
    }

    @PutMapping
    public R<T> update(@RequestBody T entity) {
        svc().updateById(entity);
        return R.ok(entity);
    }

    @DeleteMapping("/{id}")
    public R<Void> delete(@PathVariable Long id) {
        svc().removeById(id);
        return R.ok();
    }

    @DeleteMapping("/batch")
    public R<Void> batchDelete(@RequestBody List<Long> ids) {
        svc().removeByIds(ids);
        return R.ok();
    }

    protected QueryWrapper<T> wrapper(Map<String, String> params) {
        QueryWrapper<T> qw = new QueryWrapper<>();
        for (Map.Entry<String, String> e : params.entrySet()) {
            String key = e.getKey();
            String value = e.getValue();
            if (StrUtil.isBlank(value) || RESERVED.contains(key)) {
                continue;
            }
            if (key.endsWith("_like")) {
                qw.like(column(key.substring(0, key.length() - 5)), value);
            } else if (key.endsWith("_start")) {
                qw.ge(column(key.substring(0, key.length() - 6)), value);
            } else if (key.endsWith("_end")) {
                qw.le(column(key.substring(0, key.length() - 4)), value);
            } else {
                qw.eq(column(key), value);
            }
        }
        applyOrLike(qw, params.get("orLikeCols"), params.get("orLikeVal"));
        qw.orderByDesc("create_time");
        return qw;
    }

    /**
     * 多列 OR LIKE：任一列包含关键字即命中。
     * 例：orLikeCols=name,beaconNo&orLikeVal=QZHB0007 → (name LIKE %..% OR beacon_no LIKE %..%)
     */
    protected static <T> void applyOrLike(QueryWrapper<T> qw, String cols, String val) {
        if (StrUtil.isBlank(cols) || StrUtil.isBlank(val)) {
            return;
        }
        List<String> list = new java.util.ArrayList<>();
        for (String c : cols.split(",")) {
            String t = c.trim();
            if (t.matches("[A-Za-z][A-Za-z0-9]*")) {
                list.add(column(t));
            }
        }
        if (list.isEmpty()) {
            return;
        }
        String v = val.trim();
        qw.and(w -> {
            for (int i = 0; i < list.size(); i++) {
                if (i > 0) {
                    w.or();
                }
                w.like(list.get(i), v);
            }
        });
    }

    protected static String column(String camel) {
        return StrUtil.toUnderlineCase(camel);
    }

    protected static long num(String v, long def) {
        try {
            return StrUtil.isBlank(v) ? def : Long.parseLong(v.trim());
        } catch (NumberFormatException e) {
            return def;
        }
    }
}
