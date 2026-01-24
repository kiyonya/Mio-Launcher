import { APPID } from "../../data";
import fse from 'fs-extra'
import { sha1OfString } from "../../utils/crypto";
import { app, ipcMain } from "electron";
import path from 'path'
import sharp from 'sharp'
import fs from 'fs'
import InstanceUtil from "@core/game/instance_manager";

export interface ResourcepackInfosWithThumbnail {
    description: string,
    name: string,
    path: string,
    icon: Buffer | null,
    thumbnail: string | null
}

export default function GameResourcepacksIPC() {
    //读取资源包文件
    ipcMain.handle('game:getResourcePacksFromDir', (_, resourcepacksDir: string): Promise<string[]> => {
        return InstanceUtil.getResourcePacksFromDir(resourcepacksDir)
    })
    //读取资源包信息来自于文件夹
    ipcMain.handle('game:getResourcePackInfosFromDir', async (_, resourcepacksPath: string) => {
        const resourcepackInfos = await InstanceUtil.getResourcePackInfosFromDir(resourcepacksPath)
        const tempDir = path.join(app.getPath('temp'), APPID)
        await fse.ensureDir(tempDir)
        const resourcepackInfosWithThumbnail: ResourcepackInfosWithThumbnail[] = []
        for (const resourcepackInfo of resourcepackInfos) {
            if (resourcepackInfo.icon) {
                const sha1Name = await sha1OfString(resourcepackInfo.path)
                let thumbnailPath: string | null = path.join(tempDir, `${sha1Name}.webp`)
                if (!fs.existsSync(thumbnailPath)) {
                    try {
                        await sharp(resourcepackInfo.icon).webp({ quality: 80 }).toFile(thumbnailPath)
                    } catch (err) {
                        thumbnailPath = null
                    }
                }
                resourcepackInfosWithThumbnail.push({
                    ...resourcepackInfo,
                    icon: null,
                    thumbnail: thumbnailPath
                })
            }
            else {
                resourcepackInfosWithThumbnail.push({
                    ...resourcepackInfo,
                    icon: null,
                    thumbnail: null
                })
            }
        }
        return resourcepackInfosWithThumbnail
    })
    //读取单个资源包文件信息
    ipcMain.handle('game:readResourcePackInfoOf', async (_, resourcepackFile: string): Promise<ResourcepackInfosWithThumbnail> => {
        const resourcepackInfo = await InstanceUtil.getResourcePackInfoFromFile(resourcepackFile)
        if (resourcepackInfo.icon) {
            const tempDir = path.join(app.getPath('temp'), APPID)
            await fse.ensureDir(tempDir)
            const sha1Name = await sha1OfString(resourcepackInfo.path)
            let thumbnailPath: string | null = path.join(tempDir, `${sha1Name}.webp`)
            if (!fs.existsSync(thumbnailPath)) {
                try {
                    await sharp(resourcepackInfo.icon).webp({ quality: 80 }).toFile(thumbnailPath)
                } catch (err) {
                    thumbnailPath = null
                }
            }
            return {
                ...resourcepackInfo,
                icon: null,
                thumbnail: thumbnailPath
            }
        }
        else {
            return {
                ...resourcepackInfo,
                icon: null,
                thumbnail: null
            }
        }
    })
}