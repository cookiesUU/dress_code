import App from './App'
import store from './store/index'
import api from './services/api'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'

Vue.config.productionTip = false

// 将store和api挂载到Vue原型上
Vue.prototype.$store = store
Vue.prototype.$api = api

App.mpType = 'app'

// 创建Vue实例（不使用Vuex的方式）
const app = new Vue({
  ...App
})

app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
export function createApp() {
  const app = createSSRApp(App)
  
  // 全局注册store和api
  app.config.globalProperties.$store = store
  app.config.globalProperties.$api = api
  
  return {
    app
  }
}
// #endif