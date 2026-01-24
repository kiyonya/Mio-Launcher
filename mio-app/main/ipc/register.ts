import AppIPC from "./app";
import AuthorizationIPC from "./auth";
import GameIPC from "./game";
import SysIPC from "./sys";

export default function registerIPC(mainWindow:Electron.BrowserWindow){
    SysIPC(mainWindow)
    GameIPC()
    AppIPC(mainWindow)
    AuthorizationIPC()
    
}