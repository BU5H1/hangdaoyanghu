<template>
  <div class="login-page">
    <div class="login-visual">
      <div class="visual-inner">
        <div class="emblem">
          <svg viewBox="0 0 48 48" width="54" height="54">
            <circle cx="24" cy="24" r="22" fill="none" stroke="#bfd7ff" stroke-width="1.4" opacity=".9" />
            <path d="M24 9v11" stroke="#e8f2ff" stroke-width="2.2" />
            <circle cx="24" cy="9" r="3" fill="#e8f2ff" />
            <path d="M11 26h26l-5 9H16z" fill="#e8f2ff" opacity=".92" />
          </svg>
        </div>
        <h1>琼州海峡航道养护</h1>
        <p class="en">Qiongzhou Strait waterway maintenance system</p>
        <ul class="points">
          <li>航道养护尺度 · 专项养护 · 例行养护</li>
          <li>航标遥控遥测 · 应急抢通 · 养护专题图</li>
          <li>省市县三级养护数据贯通与统计分析</li>
        </ul>
      </div>
      <div class="visual-glow"></div>
    </div>

    <div class="login-form-wrap">
      <div class="login-card">
        <div class="card-head">
          <div class="card-title">用户登录</div>
          <div class="card-sub">欢迎使用琼州海峡航道养护平台</div>
        </div>
        <el-form :model="form" :rules="rules" ref="formRef" size="large" @keyup.enter="submit">
          <el-form-item prop="username">
            <el-input v-model="form.username" placeholder="请输入账号" :prefix-icon="User" />
          </el-form-item>
          <el-form-item prop="password">
            <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password :prefix-icon="Lock" />
          </el-form-item>
          <el-button type="primary" class="login-btn" :loading="loading" @click="submit">登 录</el-button>
        </el-form>
        <div class="hint">演示账号 admin / admin123</div>
      </div>
      <div class="copyright">建议使用 Chrome 浏览器访问 · 琼州海峡航道养护中心</div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)
const form = reactive({ username: 'admin', password: 'admin123' })
const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const submit = async () => {
  if (loading.value) return
  await formRef.value.validate()
  loading.value = true
  try {
    await userStore.login({ username: form.username, password: form.password })
    ElMessage.success('登录成功')
    router.push(route.query.redirect || '/onemap')
  } catch (e) {
    ElMessage.error(e.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page { display: flex; height: 100%; background: #eef4fd; }
.login-visual {
  flex: 1.35; position: relative; overflow: hidden; color: #fff; display: flex; align-items: center;
  background: linear-gradient(135deg, #07234f 0%, #0a3a7d 48%, #062a5c 100%);
}
.login-visual::before {
  content: ''; position: absolute; inset: 0; opacity: .5;
  background-image: radial-gradient(circle at 20% 80%, rgba(82, 152, 255, .45), transparent 42%),
    radial-gradient(circle at 82% 20%, rgba(0, 240, 255, .18), transparent 40%);
}
.visual-inner { position: relative; z-index: 1; padding: 0 9%; max-width: 720px; }
.emblem { margin-bottom: 18px; }
.visual-inner h1 { font-size: 34px; letter-spacing: 4px; margin: 0 0 10px; font-weight: 700; }
.visual-inner .en { color: #a9c8f5; font-size: 12px; letter-spacing: .6px; margin: 0 0 26px; }
.points { list-style: none; padding: 0; margin: 0; font-size: 14px; color: #cfe0fb; line-height: 2.1; }
.points li::before { content: ''; display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #6ea4ff; margin-right: 10px; vertical-align: middle; }
.visual-glow { position: absolute; left: 20%; right: 10%; bottom: -140px; height: 260px; background: radial-gradient(ellipse at center, rgba(46, 130, 255, .5), transparent 70%); }

.login-form-wrap { width: 480px; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #fff; }
.login-card { width: 340px; }
.card-title { font-size: 24px; font-weight: 700; color: #1845a0; }
.card-sub { font-size: 13px; color: #8a99ad; margin: 6px 0 26px; }
.login-btn { width: 100%; height: 44px; font-size: 15px; letter-spacing: 4px; margin-top: 6px; }
.hint { margin-top: 16px; text-align: center; font-size: 12px; color: #9aa8bb; }
.copyright { position: absolute; bottom: 20px; font-size: 12px; color: #9aa8bb; }
</style>
