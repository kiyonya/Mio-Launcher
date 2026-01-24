import { BrowserWindow, dialog, ipcMain, shell } from "electron";
import fs from 'fs'
import path from "path";

interface SelectFolderOptions {
    defaultPath?: string,

}

export default function SysIPC(mainWindow: BrowserWindow) {
    ipcMain.handle('sys:openPath', async (_, destPath: string): Promise<string | null> => {
        if (!fs.existsSync(destPath)) {
            return null
        }
        await shell.openPath(destPath)
        return destPath
    })

    ipcMain.handle('sys:openURL', (_, url: string): void => {
        shell.openExternal(url)
    })

    ipcMain.handle('sys:showItemInFolder', (_, destPath: string): string | null => {
        const fullpath = path.resolve(destPath)
        if (fs.existsSync(fullpath)) {
            shell.showItemInFolder(fullpath)
            return fullpath
        }
        return null
    })

    ipcMain.handle('dialog:showOpenDialog', async (_, openDialogOptions?: Electron.OpenDialogOptions): Promise<null | string[]> => {
        const dialogResult = await dialog.showOpenDialog(mainWindow, openDialogOptions || {})
        if (dialogResult.canceled) {
            return null
        }
        return dialogResult.filePaths
    })
}