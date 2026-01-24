import { app, ipcMain } from "electron";
import path from 'path'
import sharp from 'sharp'
import InstanceUtil, { ModInfo, ScreenshotInfo } from "@core/game/instance_manager";
import { LaunchOptions } from "@core/types";
import { createLauncher } from "@core/launch/launcher";
import LaunchBase, { type LauncherCreateOptions } from "@core/launch/launch_base";
import fs from "fs";
import { existify } from "../utils/file";
import ModActions from "@core/game/mod_actions";
import GameResourcepacksIPC from "./game/resourcepacks";

export interface LaunchAuthOptions {
    username: string;
    accessToken: string;
    uuid: string;
}

export interface ResourcepackInfosWithThumbnail {
    description: string,
    name: string,
    path: string,
    icon: Buffer | null,
    thumbnail: string | null
}

const runningGame: Map<string, LaunchBase> = new Map()
const modInfoCache: Map<string, ModInfoWithThumbnail> = new Map()

export interface ModInfoWithThumbnail extends ModInfo {
    iconThumbnail?: string
}

export interface ScreenshotInfoWithThumbnail extends ScreenshotInfo {
    thumbnail?: string
}

export default function GameIPC() {

    GameResourcepacksIPC()


    const handleIPCCall = <T>(handler: () => T): T | null => {
        try {
            return handler()
        } catch (error) {
            console.error(error)
            return null
        }
    }

    //读取所有版本
    ipcMain.handle('game:getInstancesInfo', (_, minecraftPath: string, versionIsolation: boolean = true) => {
        return handleIPCCall(() => InstanceUtil.getInstancesInfo(minecraftPath, versionIsolation))
    })
    //读取指定版本
    ipcMain.handle('game:getInstanceInfo', (_, instanceDir: string, minecraftPath: string, versionIsolation: boolean = true) => {
        return handleIPCCall(() => InstanceUtil.getInstanceInfo(instanceDir, minecraftPath, versionIsolation))
    })
    //读取版本模组
    ipcMain.handle('game:readModDir', (_, instanceDir: string, ignoreDisabled: boolean = false) => {
        const modDir = path.join(instanceDir, 'mods')
        return handleIPCCall(() => InstanceUtil.getModsFromDir(modDir, ignoreDisabled))
    })
    //读取模组详情
    ipcMain.handle('game:readModInfoFromDir', async (_, instanceDir: string, createThumbnailCache: boolean = true): Promise<ModInfo[] | ModInfoWithThumbnail[]> => {
        const modDir = path.join(instanceDir, 'mods')
        if (!fs.existsSync(modDir)) {
            return []
        }
        const modInfoWithThumbnails: ModInfoWithThumbnail[] = []
        const modFiles = await InstanceUtil.getModsFromDir(modDir, false)

        const modFilesNoCache: string[] = []

        for (const file of modFiles) {
            if (modInfoCache.has(file)) {
                modInfoWithThumbnails.push(modInfoCache.get(file) as ModInfoWithThumbnail)
            }
            else {
                modFilesNoCache.push(file)
            }
        }

        if (Boolean(modFilesNoCache.length)) {
            const mods = await handleIPCCall(() => InstanceUtil.getModInfosFromFiles(modFilesNoCache))
            if (!mods) {
                return []
            }

            const tempDir = existify(app.getPath('appData'), 'cache', 'modicons')
            for (const mod of mods) {
                const modInfo: ModInfoWithThumbnail = {
                    ...mod
                }
                if (mod.icon && createThumbnailCache) {
                    const modiconTempFile = path.join(tempDir, `${mod.modId}.png`)
                    if (!fs.existsSync(modiconTempFile)) {
                        fs.writeFileSync(modiconTempFile, mod.icon)
                    }
                    modInfo.iconThumbnail = modiconTempFile
                    modInfo.icon = null
                }
                //缓存
                modInfoCache.set(modInfo.path, modInfo)
                modInfoWithThumbnails.push(modInfo)
            }
        }

        //缓存清理防止堆积过多
        if (modInfoCache.size > 1000) {
            modInfoCache.clear()
        }
        return modInfoWithThumbnails
    })
    //读取单个模组详情
    ipcMain.handle('game:readModInfoOf', (_, modFile: string) => {
        return handleIPCCall(() => InstanceUtil.getModInfoFromFile(modFile))
    })
    ipcMain.handle('game:getSaveInfosFromDir', (_, savesDir: string, countSize: boolean = false) => {
        return InstanceUtil.getSaveInfosFromDir(savesDir, countSize)
    })
    //读取存档
    ipcMain.handle('game:readSavesFromDir', (_, instanceDir: string, countSize: boolean = false) => {
        const saveDir = path.join(instanceDir, 'saves')
        return handleIPCCall(() => InstanceUtil.getSaveInfoFromSaveDir(saveDir, countSize))
    })


    


    //读取截图
    ipcMain.handle('game:readScreenshotsFromDir', async (_, instanceDir: string) => {
        const screenshotsDir = path.join(instanceDir, 'screenshots')
        const screenshots = await InstanceUtil.getScreenshotsFromDir(screenshotsDir)
        return screenshots
    })
    //读取着色器包
    ipcMain.handle('game:readShaderpacksFromDir', (_, instanceDir: string) => {
        const shaderpacksDir = path.join(instanceDir, 'shaderpacks')
        return handleIPCCall(() => InstanceUtil.getShaderpacksFromDir(shaderpacksDir))
    })
    //启用模组
    ipcMain.handle('game:mod:activeMod', (_, modFile: string) => {
        return handleIPCCall(() => ModActions.activeMod(modFile))
    })
    //禁用模组
    ipcMain.handle('game:mod:deactiveMod', (_, modFile: string) => {
        return handleIPCCall(() => ModActions.deactiveMod(modFile))
    })
    //批量启用模组
    ipcMain.handle('game:mod:activeMods', (_, modFiles: string[]) => {
        return handleIPCCall(() => ModActions.activeMods(modFiles))
    })
    //批量禁用模组
    ipcMain.handle('game:mod:deactiveMods', (_, modFiles: string[]) => {
        return handleIPCCall(() => ModActions.deactiveMods(modFiles))
    })
    //模组是否激活
    ipcMain.handle('game:mod:isModActive', (_, modFile: string) => {
        return handleIPCCall(() => ModActions.isModActive(modFile))
    })
    //切换模组激活
    ipcMain.handle('game:mod:toggleModActive', (_, modFile: string) => {
        return handleIPCCall(() => ModActions.toggleModActive(modFile))
    })
    //批量切换模组激活
    ipcMain.handle('game:mod:toggleModsActive', (_, modFiles: string[]) => {
        return handleIPCCall(() => ModActions.toggleModsActive(modFiles))
    })

    ipcMain.handle('game:launch', async (event, sessionId: string[16], launchCreateOptions: LauncherCreateOptions, launchOptions: LaunchOptions = {}, launchAuthOptions: LaunchAuthOptions) => {
        console.log(sessionId, launchCreateOptions, launchOptions)

        const PlatformClientLauncher = createLauncher()
        if (!PlatformClientLauncher) {
            console.error("无效启动")
            return null
        }

        const launcher = new PlatformClientLauncher(launchCreateOptions, launchOptions)

        launcher.on('progress', (progress) => {
            event.sender.send(`game:launch::${sessionId}::progress`, progress)
        })
        launcher.on('stdout', (std) => { event.sender.send(`game:launch::${sessionId}::stdout`, std) })
        launcher.on('speed', (speed) => event.sender.send(`game:launch::${sessionId}::speed`, speed))
        launcher.once('close', (code, signal) => {
            event.sender.send(`game:launch::${sessionId}::close`, code, signal)
            launcher.destroy()
            runningGame.delete(sessionId)
        })
        launcher.once('crash', (code, signal) => {
            event.sender.send(`game:launch::${sessionId}::crash`, code, signal)
            launcher.destroy()
            runningGame.delete(sessionId)
        })
        launcher.once('failed', (error) => {
            console.error(error)
            event.sender.send(`game:launch::${sessionId}::failed`, error.message)
            launcher.destroy()
            runningGame.delete(sessionId)
        })
        launcher.once('canceled', () => {
            event.sender.send(`game:launch::${sessionId}::canceled`)
            launcher.destroy()
            runningGame.delete(sessionId)
        })

        const pid = await launcher.launch(launchAuthOptions)
        runningGame.set(sessionId, launcher)

        return { sessionId, pid }
    })

    ipcMain.handle('game:getRunningGame', () => {
        const result: {
            pid?: number,
            sessionId: string
        }[] = []
        for (const [sessionId, launcher] of runningGame.entries()) {
            const pid = launcher.gameProcess?.pid
            result.push({
                pid: pid,
                sessionId
            })
        }
        return result
    })

    ipcMain.handle('game:killGame', (_, sessionId: string): number | null => {
        if (runningGame.has(sessionId)) {
            const launcher = runningGame.get(sessionId)
            const killExitCode = launcher?.killGame()
            if (killExitCode) {
                launcher?.destroy()
            }
            return killExitCode || null
        }
        return null
    })
}
