import './assets/main.css'
import { createApp } from 'vue'
import router from './router/index'
import App from './App.vue'
import { createPinia } from 'pinia'
import useGameStore from './stores/instance'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import VueVirtualScroller from 'vue-virtual-scroller'
import { RecycleScroller } from 'vue-virtual-scroller'
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'
class MioLaunchRenderer {
    constructor() {
        const app = createApp(App)
        const pinia = createPinia()
        pinia.use(piniaPluginPersistedstate)
        app.use(router)
        app.use(pinia)
        app.component('RecycleScroller', RecycleScroller)
        app.use(VueVirtualScroller)
        app.mount('#app')
        this.getInstance()
        this.listenEvents()
        this.initAccountAuth()
    }

    private async getInstance() {
        const gamestore = useGameStore()
        await gamestore.importMinecraft({
            path: 'D:/Program/Minecraft/.minecraft',
            versionIsolation: true,
            alias: 'main'
        }, true)
        const instances = await gamestore.active()
        console.log(gamestore.instances)
    }

    public closeApp() {
        window.electron.ipcRenderer.send('app:close')
    }

    public minimizeApp() {
        window.electron.ipcRenderer.send('app:minimize')
    }

    private initAccountAuth() {

    }
    private listenEvents() {
        document.addEventListener('dragover', (e) => {
            e.preventDefault()
            e.stopPropagation()
            document.body.style.cursor = 'pointer'
        })

        document.addEventListener('dragleave', (e) => {
            e.preventDefault()
            e.stopPropagation()
            document.body.style.cursor = 'auto'
        })

        document.addEventListener('drop', (e) => {
            e.preventDefault()
            e.stopPropagation()
            document.body.style.cursor = 'auto'
            console.log(e)
            let files = e.dataTransfer?.files
            let text = e.dataTransfer?.getData('text/plain')
            console.log(text)
        })
    }
}
const MioLauncherApp = new MioLaunchRenderer()
export { MioLauncherApp }
