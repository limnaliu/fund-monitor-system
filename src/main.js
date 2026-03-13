import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './app.vue'
import 'vant/lib/index.css'
import { Button, Tabbar, TabbarItem, PullRefresh, List, Search, Popup, Toast, Uploader, Dialog, SwipeCell, Field, Icon } from 'vant'
import { createRouter, createWebHashHistory } from 'vue-router'

// 页面组件
import Index from './pages/index.vue'
import Hold from './pages/hold.vue'
import Analysis from './pages/analysis.vue'
import Profile from './pages/profile.vue'

// 路由配置
const routes = [
  { path: '/', component: Index },
  { path: '/hold', component: Hold },
  { path: '/analysis', component: Analysis },
  { path: '/profile', component: Profile }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(Button)
app.use(Tabbar)
app.use(TabbarItem)
app.use(PullRefresh)
app.use(List)
app.use(Search)
app.use(Popup)
app.use(Toast)
app.use(Uploader)
app.use(Dialog)
app.use(SwipeCell)
app.use(Empty)
app.use(Field)
app.use(Icon)

app.mount('#app')
