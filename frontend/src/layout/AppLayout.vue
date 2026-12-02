<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="brand">
        <div class="brand-mark">
          <svg viewBox="0 0 48 48" width="38" height="38">
            <circle cx="24" cy="24" r="22" fill="none" stroke="#9fc4ff" stroke-width="1.6" opacity=".85" />
            <circle cx="24" cy="24" r="18" fill="rgba(255,255,255,.08)" />
            <path d="M24 10v10M24 10a4 4 0 1 0 .1 0" stroke="#cfe0ff" stroke-width="2" fill="none" />
            <path d="M12 26h24l-4 8H16z" fill="#cfe0ff" opacity=".9" />
            <path d="M18 20h12M18 30h12" stroke="#8fb6ff" stroke-width="1.4" />
          </svg>
        </div>
        <div class="brand-text">
          <div class="brand-title">琼州海峡航道养护</div>
          <div class="brand-sub">Qiongzhou Strait waterway maintenance system</div>
        </div>
      </div>
      <div class="header-right">
        <div class="header-icon" title="消息通知">
          <el-icon><Bell /></el-icon>
          <i class="dot"></i>
        </div>
        <el-dropdown trigger="click" @command="onCommand">
          <div class="user-chip">
            <div class="avatar">
              <el-icon><UserFilled /></el-icon>
            </div>
            <span class="user-name">{{ userStore.displayName }}</span>
            <el-icon class="caret"><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人信息</el-dropdown-item>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>

    <div class="app-body">
      <aside class="app-aside">
        <nav class="menu">
          <div v-for="g in menuGroups" :key="g.title" class="menu-group">
            <div class="menu-group-head" :class="{ open: isOpen(g.title) }" @click="toggle(g.title)">
              <el-icon class="menu-icon"><component :is="g.icon" /></el-icon>
              <span class="menu-label">{{ g.title }}</span>
              <el-icon class="menu-arrow"><ArrowRight /></el-icon>
            </div>
            <transition name="submenu">
              <div v-show="isOpen(g.title)" class="submenu">
                <template v-for="c in g.children" :key="c.path || c.title">
                  <router-link
                    v-if="!c.folder"
                    :to="c.path"
                    class="menu-item"
                    :class="{ active: isActive(c.path) }"
                    :title="c.title"
                  >{{ c.title }}</router-link>
                  <div v-else class="menu-folder">
                    <div class="menu-folder-head" :class="{ open: isFolderOpen(c.title) }" @click="toggleFolder(c.title)">
                      <span class="folder-label">{{ c.title }}</span>
                      <el-icon class="folder-arrow"><ArrowRight /></el-icon>
                    </div>
                    <div v-show="isFolderOpen(c.title)" class="menu-folder-body">
                      <router-link
                        v-for="s in c.children"
                        :key="s.path"
                        :to="s.path"
                        class="menu-item sub-item"
                        :class="{ active: isActive(s.path) }"
                        :title="s.title"
                      >{{ s.title }}</router-link>
                    </div>
                  </div>
                </template>
              </div>
            </transition>
          </div>
        </nav>
        <div class="aside-foot"></div>
      </aside>

      <main class="app-main">
        <div class="crumb" v-if="!flushPage">
          <span class="crumb-group">{{ currentGroup }}</span>
          <el-icon class="crumb-sep"><ArrowRight /></el-icon>
          <template v-if="currentParent">
            <span class="crumb-group">{{ currentParent }}</span>
            <el-icon class="crumb-sep"><ArrowRight /></el-icon>
          </template>
          <span class="crumb-cur">{{ currentTitle }}</span>
          <div id="crumb-actions" class="crumb-actions"></div>
        </div>
        <router-view v-slot="{ Component }">
          <component :is="Component" :key="$route.fullPath" />
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { menuGroups } from '../config/menu'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const currentTitle = computed(() => (route.meta && route.meta.title) || '')
const currentGroup = computed(() => (route.meta && route.meta.group) || '')
const currentParent = computed(() => (route.meta && route.meta.parent) || '')
// 一张图（航标 / 船舶）要满屏展示地图，不要上面的面包屑白条；
// 定制页自带「根 › 分组 › 功能」面包屑（meta.ownCrumb），也不再显示全局那份
const flushPage = computed(() => route.path === '/onemap' || route.path === '/vessel-map' || !!(route.meta && route.meta.ownCrumb))

const openGroups = ref([])
const isOpen = (title) => openGroups.value.indexOf(title) >= 0
const toggle = (title) => {
  openGroups.value = isOpen(title) ? openGroups.value.filter((t) => t !== title) : openGroups.value.concat([title])
}
const isActive = (path) => route.path === path

const openFolders = ref([])
const isFolderOpen = (title) => openFolders.value.indexOf(title) >= 0
const toggleFolder = (title) => {
  openFolders.value = isFolderOpen(title) ? openFolders.value.filter((t) => t !== title) : openFolders.value.concat([title])
}

watch(() => route.path, () => {
  if (currentGroup.value && !isOpen(currentGroup.value)) openGroups.value = openGroups.value.concat([currentGroup.value])
  menuGroups.forEach((g) => {
    (g.children || []).forEach((c) => {
      if (c.folder && (c.children || []).some((s) => s.path === route.path) && !isFolderOpen(c.title)) {
        openFolders.value = openFolders.value.concat([c.title])
      }
    })
  })
}, { immediate: true })

onMounted(async () => {
  if (userStore.token && !userStore.user) {
    try { await userStore.loadInfo() } catch (e) { /* ignore */ }
  }
})

const onCommand = async (cmd) => {
  if (cmd === 'logout') {
    await ElMessageBox.confirm('确定退出登录吗？', '提示', { type: 'warning' })
    await userStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.app-shell { display: flex; flex-direction: column; height: 100%; min-width: 1200px; }
.app-header {
  height: 68px; flex: none; display: flex; align-items: center; justify-content: space-between;
  padding: 0 20px 0 16px; color: #fff; position: relative; overflow: hidden;
  background: linear-gradient(100deg, #0a2f6b 0%, #0b3f8a 42%, #08265a 100%);
  box-shadow: 0 2px 10px rgba(4, 28, 68, .35);
}
.app-header::after {
  content: ''; position: absolute; inset: 0; opacity: .35; pointer-events: none;
  background-image: radial-gradient(circle at 78% 60%, rgba(120, 180, 255, .35), transparent 45%),
    repeating-linear-gradient(115deg, rgba(255, 255, 255, .05) 0 2px, transparent 2px 26px);
}
.brand { display: flex; align-items: center; gap: 10px; z-index: 1; }
.brand-mark { display: flex; align-items: center; }
.brand-title { font-size: 21px; font-weight: 700; letter-spacing: 2px; text-shadow: 0 2px 6px rgba(0, 0, 0, .25); }
.brand-sub { font-size: 9.5px; letter-spacing: .5px; color: #bcd4ff; margin-top: 2px; }
.header-right { display: flex; align-items: center; gap: 14px; z-index: 1; }
.header-icon { position: relative; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 17px; color: #dbe8ff; }
.header-icon .dot { position: absolute; top: 6px; right: 6px; width: 6px; height: 6px; border-radius: 50%; background: #ff6b6b; }
.user-chip { display: flex; align-items: center; gap: 8px; cursor: pointer; color: #eaf2ff; }
.avatar { width: 30px; height: 30px; border-radius: 50%; background: rgba(255, 255, 255, .18); display: flex; align-items: center; justify-content: center; font-size: 16px; border: 1px solid rgba(255, 255, 255, .35); }
.user-name { font-size: 13.5px; }
.caret { font-size: 12px; opacity: .8; }

.app-body { flex: 1; display: flex; min-height: 0; overflow: hidden; }
.app-aside {
  width: 240px; flex: none; position: relative; overflow-y: auto; overflow-x: hidden;
  scrollbar-width: thin;
  background: linear-gradient(180deg, #0b2f66 0%, #082449 62%, #061c3a 100%);
  color: #dbe7ff;
}
.app-aside::after {
  content: ''; position: absolute; left: -20%; right: -20%; bottom: -60px; height: 180px; pointer-events: none;
  background: radial-gradient(ellipse at 50% 100%, rgba(70, 140, 255, .28), transparent 62%);
}
.app-aside::-webkit-scrollbar { width: 0; }
.menu { padding: 6px 0 40px; position: relative; z-index: 1; }
.menu-group-head {
  display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 8px 8px 8px 12px;
  cursor: pointer; font-size: 13px; color: #e8f1ff; user-select: none; box-sizing: border-box;
}
.menu-group-head:hover { background: rgba(88, 148, 255, .16); }
.menu-icon { font-size: 16px; color: #a9c6f5; }
.menu-label { flex: 1; min-width: 0; letter-spacing: 0; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.menu-arrow { font-size: 12px; transition: transform .2s; color: #8fb0e0; }
.menu-group-head.open .menu-arrow { transform: rotate(90deg); }
.submenu { padding: 2px 0 6px; }
.menu-item {
  display: block; box-sizing: border-box; min-height: 38px; line-height: 18px; padding: 9px 8px 9px 38px;
  font-size: 13px; color: #c9dbf7; text-decoration: none; position: relative; transition: background .15s;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.menu-item:hover { background: rgba(88, 148, 255, .14); color: #fff; }
.menu-item.active { background: #1b4f9c; color: #fff; }
.menu-item.active::before {
  content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: #66a3ff;
}
.menu-folder-head {
  display: flex; align-items: center; height: 38px; padding: 0 14px 0 30px;
  font-size: 13px; color: #c9dbf7; cursor: pointer; user-select: none;
}
.menu-folder-head:hover { background: rgba(88, 148, 255, .14); color: #fff; }
.menu-folder-head .folder-label { flex: 1; }
.menu-folder-head .folder-arrow { font-size: 11px; color: #8fb0e0; transition: transform .2s; }
.menu-folder-head.open .folder-arrow { transform: rotate(90deg); }
.menu-item.sub-item { padding: 8px 8px 8px 50px; min-height: 36px; line-height: 18px; font-size: 12.5px; }
.submenu-enter-active, .submenu-leave-active { transition: opacity .16s, transform .16s; }
.submenu-enter-from, .submenu-leave-to { opacity: 0; transform: translateY(-4px); }

.app-main { flex: 1; min-width: 0; display: flex; flex-direction: column; background: #f2f6fc; overflow-y: auto; overflow-x: hidden; }
.crumb {
  flex: none; height: 44px; display: flex; align-items: center; gap: 8px; padding: 0 18px;
  background: #fff; border-bottom: 1px solid #e9eef7; font-size: 13px;
  position: sticky; top: 0; z-index: 5;
}
.crumb-group { color: #8a99ad; }

.crumb-sep { font-size: 11px; color: #b8c4d6; }
.crumb-cur { color: #1845a0; font-weight: 600; }
.crumb-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.crumb-actions :deep(.el-button) { padding: 7px 14px; font-weight: 400; }
</style>
