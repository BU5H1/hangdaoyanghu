package com.jsshyh.maintenance.security;

import cn.hutool.jwt.JWT;
import cn.hutool.jwt.JWTUtil;

import java.nio.charset.StandardCharsets;
import java.util.Date;

/** 令牌工具 */
public class JwtUtil {

    private static final byte[] KEY = "jsshyh-maintenance-platform-2025-secret".getBytes(StandardCharsets.UTF_8);
    private static final long EXPIRE = 12 * 3600 * 1000L;

    public static String create(Long userId, String username, String realName) {
        return JWT.create()
                .setPayload("uid", userId)
                .setPayload("username", username)
                .setPayload("realName", realName)
                .setExpiresAt(new Date(System.currentTimeMillis() + EXPIRE))
                .setKey(KEY)
                .sign();
    }

    public static boolean verify(String token) {
        try {
            return JWTUtil.verify(token, KEY);
        } catch (Exception e) {
            return false;
        }
    }

    public static Long userId(String token) {
        Object v = JWTUtil.parseToken(token).getPayload("uid");
        return v == null ? null : Long.valueOf(String.valueOf(v));
    }

    public static String username(String token) {
        Object v = JWTUtil.parseToken(token).getPayload("username");
        return v == null ? null : String.valueOf(v);
    }
}
