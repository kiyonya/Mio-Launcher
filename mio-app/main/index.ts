import { app, shell, BrowserWindow } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import registerIPC from './ipc/register'


class MioLauncherApplication {

  private mainWindow: BrowserWindow | null = null

  constructor() {
    this.initApp()
  }

  public initApp() {

    const singleLock = app.requestSingleInstanceLock()

    if (!singleLock) {
      app.quit()
      return
    }

    app.on('second-instance', () => {
      if (this.mainWindow) {
        this.mainWindow.isMinimized() && this.mainWindow.restore()
        this.mainWindow.focus()
      }
    })

    app.whenReady().then(() => {
      electronApp.setAppUserModelId('kiyuu.miolauncher')
      app.on('browser-window-created', (_, window) => {
        optimizer.watchWindowShortcuts(window)
      })

      const mainWindow = this.createMainWindow()
      this.initMainWindow()
      registerIPC(mainWindow)
      if (this.mainWindow) {
        this.mainWindow.webContents.send('IPC:ready')
      }
    })
    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit()
      }
    })
  }

  private createMainWindow(): BrowserWindow {
    const mainWindow = new BrowserWindow({
      width: 900,
      height: 550,
      show: false,
      autoHideMenuBar: true,
      frame:false,
      backgroundMaterial:'mica',
      resizable:false,
      hasShadow:true,
      ...(process.platform === 'linux' ? { icon } : {}),
      webPreferences: {
        preload: join(__dirname, '../preload/index.mjs'),
        sandbox: false,
        nodeIntegration: true,
        contextIsolation: false,
        webSecurity: false
      }
    })
    this.mainWindow = mainWindow
    return mainWindow
  }

  private initMainWindow() {
    if (!this.mainWindow) { return }
    this.mainWindow.on('ready-to-show', () => {
      this.mainWindow?.show()
    })
    this.mainWindow.webContents.setWindowOpenHandler((details) => {
      shell.openExternal(details.url)
      return { action: 'deny' }
    })
    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
      this.mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
      this.mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
    }
  }
}

new MioLauncherApplication()




