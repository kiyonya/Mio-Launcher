import { app, BrowserWindow, ipcMain } from "electron";

export default function AppIPC(mainWindow:Electron.BrowserWindow){
    ipcMain.on('app:close',()=>{
        const windows:Electron.BrowserWindow[] = BrowserWindow.getAllWindows()
        for(const window of windows){
            window.webContents.send('app:window:close')
            window.close()
        }
        app.quit()
    })
    ipcMain.on('app:minimize',()=>{
        if(mainWindow.isMinimized()){mainWindow.restore()}
        else mainWindow.minimize()
    })

    ipcMain.handle('test:throwError',()=>{
        throw new Error("测试错误")
    })
}