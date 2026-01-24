import { useAccountStore } from "@renderer/stores/account"
import useGameStore from "@renderer/stores/instance"
import useTaskStore from "@renderer/stores/task"
import { computed } from "vue"

export interface LaunchCreateOptions {
    minecraftPath: string,
    name: string,
    versionIsolation: boolean
}

export interface LaunchOptions {
    java?: string
    jvmArgumentsHead?: string[]
    gameArguments?: []
    jvmVersionCheck?: boolean
    gameFileCheck?: boolean
    mojangServerConnectionCheck?: boolean
    lwjglNativesDirectory?: string
    //游戏
    windowWidth?: number
    windowHeight?: number
    demo?: boolean
    title?: string
    useLaunchLanguage?: string
    useGamaOverride?: boolean
    processPriority?: number
    entryServer?: string
    //启动
    createLaunchBat?: boolean
    //内存
    //自动内存分配
    autoMemDistribution?: boolean
    //内存分配数量 number 当 autoMemDistribution 为false时读取内存分配
    memDistribution?: number
    //最小内存分配 一般无需指定默认为256
    memLow?: number | 256
    //指令钩子
    beforeLaunch?: string
    afterLaunch?: string
    afterClose?: string
}

export interface LaunchAuthOptions {
    username: string;
    accessToken: string;
    uuid: string;
}

export default abstract class RendererGameManager {

    public static async quickLaunchGame(instancePath: string) {
        const sessionId = crypto.randomUUID()
        const gameStore = useGameStore()
        const taskStore = useTaskStore()
        const accountStore = useAccountStore()

        const instanceToLaunch = computed(() => gameStore.getInstance(instancePath))
        if (!instanceToLaunch.value) {
            console.log("版本无效")
            return
        }
        //注册任务
        taskStore.openLaunchingTask(sessionId, instanceToLaunch.value)
        const progress: Record<string, number> = {}
        //创建选项
        const launchCreateOption: LaunchCreateOptions = {
            minecraftPath: String(instanceToLaunch.value.minecraftPath),
            versionIsolation: Boolean(instanceToLaunch.value.versionIsolation),
            name: String(instanceToLaunch.value.name)
        }
        //创建启动配置
        const launchOption: LaunchOptions = {
            gameFileCheck: true,
            jvmVersionCheck: true
        }
        //身份验证
        progress['authentication'] = 0
        taskStore.updateLaunchingTaskProgress(sessionId, progress)
        const loggedAccount = await accountStore.authAccount(accountStore.pinedAccountUUID)
        const launchAuthOptions: LaunchAuthOptions = {
            username: loggedAccount?.playerProfile?.name || 'Default',
            uuid: loggedAccount?.uuid || crypto.randomUUID().replaceAll('-', ''),
            accessToken: loggedAccount?.mojangAccessToken || ''
        }
        progress['authentication'] = 1
        taskStore.updateLaunchingTaskProgress(sessionId, progress)
        //注册监听
        const closeLaunch = () => {
            taskStore.closeLaunchingTask(sessionId)
            window.electron.ipcRenderer.removeAllListeners(`game:launch::${sessionId}::progress`)
            window.electron.ipcRenderer.removeAllListeners(`game:launch::${sessionId}::speed`)
            window.electron.ipcRenderer.removeAllListeners(`game:launch::${sessionId}::stdout`)
        }
        window.electron.ipcRenderer.on(`game:launch::${sessionId}::progress`, (_, p) => {
            taskStore.updateLaunchingTaskProgress(sessionId, { ...progress, ...p })
        })
        window.electron.ipcRenderer.on(`game:launch::${sessionId}::speed`, (_, speed) => {
            taskStore.updateLaunchingTaskSpeed(sessionId, speed)
        })
        window.electron.ipcRenderer.on(`game:launch::${sessionId}::stdout`, (_, data) => {
            console.log(data)
        })
        window.electron.ipcRenderer.once(`game:launch::${sessionId}::close`, (_, code, sign) => {
            console.log(code, sign)
        })
        window.electron.ipcRenderer.once(`game:launch::${sessionId}::failed`, (_, data) => {
            console.error(data)
            closeLaunch()
        })
        window.electron.ipcRenderer.once(`game:launch::${sessionId}::canceled`, () => {
            closeLaunch()
        })
        //发送进程
        try {
            const launchResult = await window.electron.ipcRenderer.invoke('game:launch', sessionId, launchCreateOption, launchOption, launchAuthOptions)
            console.log(launchResult)
            closeLaunch()
        } catch (error) {
            console.log(error)
            closeLaunch()
        }
    }
}