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
import App from './App.vue'
import router from './router'

const app = createApp(App)
for (const [key, comp] of Object.entries(ElementPlusIconsVue)) app.component(key, comp)
app.use(createPinia()).use(router).use(ElementPlus, { locale: zhCn })
app.mount('#app')
