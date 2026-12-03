import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import './styles/main.css'
import './styles/terminal.css'
import './styles/beacon-ops.css'
import './styles/scale-warning.css'
import './styles/patrol-inspection.css'
import './styles/patrol-mobile.css'
import './styles/report-suite.css'
import './styles/visual.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)
for (const [key, comp] of Object.entries(ElementPlusIconsVue)) app.component(key, comp)
app.use(createPinia()).use(router).use(ElementPlus, { locale: zhCn })

// 组件异常兜底：页面根本挂不出来的时候（例如依赖的懒加载资源已失效），
// 交给 index.html 里的 __pageFail 显示提示卡，避免只剩一片白。
app.config.errorHandler = (err, instance, info) => {
  console.error('[vue-error]', info, err)
  const mount = document.getElementById('app')
  const rendered = mount && mount.children.length > 0
  if (!rendered && typeof window.__pageFail === 'function') {
    window.__pageFail('组件渲染异常：' + ((err && err.message) || String(err)) + '（' + info + '）')
  }
}

app.mount('#app')
