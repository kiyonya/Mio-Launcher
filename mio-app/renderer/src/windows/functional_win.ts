import { createApp } from "vue"
import LaunchProgress from "./LaunchProgress.vue"

export default abstract class FunctionalWindows{
    public static useLaunchProgressWindow(sessionId:string):()=>void{
        const mountEl = document.createElement('div')
        const win = createApp(LaunchProgress,{
            sessionId:sessionId
        })
        document.body.appendChild(mountEl)
        win.mount(mountEl)
        return ()=>{
            win.unmount()
            mountEl.remove()
        }
    }
}