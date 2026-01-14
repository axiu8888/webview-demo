import { createApp } from 'vue'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import './style.css'
import App from './App.vue'
import { log } from './public/log'

const app = createApp(App)
app.use(Antd)
app.mount('#app')

log.info('app started...')
