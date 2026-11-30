package com.jsshyh.maintenance.security;

/** 当前登录用户上下文 */
public class UserContext {

    public record CurrentUser(Long id, String username, String realName) {
    }

    private static final ThreadLocal<CurrentUser> HOLDER = new ThreadLocal<>();

    public static void set(CurrentUser user) {
        HOLDER.set(user);
    }

    public static CurrentUser get() {
        return HOLDER.get();
    }

    public static Long id() {
        CurrentUser u = HOLDER.get();
        return u == null ? null : u.id();
    }

    public static void clear() {
        HOLDER.remove();
    }
}
