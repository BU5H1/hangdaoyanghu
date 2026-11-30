package com.jsshyh.maintenance.module.sys.controller;

import cn.hutool.core.util.StrUtil;
import cn.hutool.crypto.SecureUtil;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.jsshyh.maintenance.common.BizException;
import com.jsshyh.maintenance.common.R;
import com.jsshyh.maintenance.module.sys.entity.SysUser;
import com.jsshyh.maintenance.module.sys.service.SysUserService;
import com.jsshyh.maintenance.security.JwtUtil;
import com.jsshyh.maintenance.security.UserContext;
import lombok.Data;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * 登录认证
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final SysUserService userService;

    public AuthController(SysUserService userService) {
        this.userService = userService;
    }

    @Data
    public static class LoginBody {
        private String username;
        private String password;
    }

    @PostMapping("/login")
    public R<Map<String, Object>> login(@RequestBody LoginBody body) {
        if (StrUtil.isBlank(body.getUsername()) || StrUtil.isBlank(body.getPassword())) {
            throw new BizException("请输入用户名和密码");
        }
        SysUser user = userService.getOne(new QueryWrapper<SysUser>()
                .eq("username", body.getUsername()).last("limit 1"));
        if (user == null) {
            throw new BizException("用户名或密码错误");
        }
        String md5 = SecureUtil.md5(body.getPassword());
        if (!md5.equalsIgnoreCase(StrUtil.nullToEmpty(user.getPassword()))) {
            throw new BizException("用户名或密码错误");
        }
        if ("1".equals(user.getStatus())) {
            throw new BizException("账号已停用，请联系管理员");
        }
        user.setLastLoginTime(LocalDateTime.now());
        userService.updateById(user);
        String token = JwtUtil.create(user.getId(), user.getUsername(),
                StrUtil.blankToDefault(user.getRealName(), user.getNickName()));
        Map<String, Object> data = new HashMap<>();
        data.put("token", token);
        user.setPassword(null);
        data.put("user", user);
        return R.ok(data);
    }

    @GetMapping("/info")
    public R<Map<String, Object>> info() {
        UserContext.CurrentUser current = UserContext.get();
        if (current == null) {
            throw new BizException(401, "未登录");
        }
        SysUser user = userService.getById(current.id());
        Map<String, Object> data = new HashMap<>();
        data.put("user", user);
        data.put("roles", new String[]{"admin"});
        data.put("permissions", new String[]{"*:*:*"});
        return R.ok(data);
    }

    @PostMapping("/logout")
    public R<Void> logout() {
        return R.ok();
    }
}
