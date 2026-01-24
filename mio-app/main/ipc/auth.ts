import { app, ipcMain, safeStorage, shell } from "electron"
import fs from 'fs'
import AuthorizationV2 from "@core/authenticate/autheticate2"
import { AZURE_CLIENT_ID, RFT_AES128_IV, RFT_AES128_KEY } from "../data"
import path from "path"
import { existify } from "../utils/file"
import { decryptStringAES, encryptStringAES } from "../utils/crypto"

interface AuthorizationResultWithEncrypt {
    refreshOauthTokenEncFile: string
    mojangAccessToken: string
    mojangAccessTokenExpires: number
    mojangAccessTokenRefreshTime: number
    playerProfile: any
    uuid: string,
    genuine?: boolean,
    finishedISOTime?: string
}

export default function AuthorizationIPC() {

    ipcMain.handle('auth:deviceCodeAuthFlow', async (event, authId): Promise<AuthorizationResultWithEncrypt> => {

        const authorization = new AuthorizationV2(AZURE_CLIENT_ID)
        authorization.on('devicecode', (devicecode) => {
            if(devicecode.uri){
                shell.openExternal(devicecode.uri)
            }
            event.sender.send(`auth::${authId}::devicecode`, devicecode)
        })
        authorization.on('progress', (status) => {
            event.sender.send(`auth::${authId}::progress`, status)
        })
        authorization.on('error', (...args) => {
            event.sender.send(`auth::${authId}::error`, ...args)
        })
        ipcMain.on(`auth::${authId}::cancel`, (_) => {
            authorization.removeAllListeners().destory()
        })
        const result = await authorization.deviceCodeAuthFlow()
        authorization.removeAllListeners().destory()
        ipcMain.removeAllListeners(`auth::${authId}::cancel`)

        //保存结果
        const uuid = result.uuid
        const refreshToken = result.refreshOauthToken
        const tokenStoreFolder = path.join(app.getPath('userData'), 'MioLauncher', 'tokens')
        existify(tokenStoreFolder)
        const encryptTokenFilePath = path.join(tokenStoreFolder, `${uuid}.token.enc`)
        let encryptToken = safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(refreshToken) :
            encryptStringAES(refreshToken, RFT_AES128_KEY, RFT_AES128_IV)
        fs.writeFileSync(encryptTokenFilePath, encryptToken, 'utf-8')
        const encResult: AuthorizationResultWithEncrypt = {
            refreshOauthTokenEncFile: encryptTokenFilePath,
            mojangAccessToken: result.mojangAccessToken,
            mojangAccessTokenExpires: result.mojangAccessTokenExpires,
            mojangAccessTokenRefreshTime: result.mojangAccessTokenRefreshTime,
            playerProfile: result.playerProfile,
            uuid: uuid,
            genuine: result.genuine,
            finishedISOTime: result.finishedISOTime
        }
        return encResult
    })

    ipcMain.handle('auth:refreshTokenAuthFlow', async (_, refreshTokenEncFile: string): Promise<AuthorizationResultWithEncrypt> => {
        if (!fs.existsSync(refreshTokenEncFile)) {
            throw new Error("登录失效")
        }
        const isSafeStorageEnable = safeStorage.isEncryptionAvailable()
        const authorization = new AuthorizationV2(AZURE_CLIENT_ID)
        const encryptTokenString = fs.readFileSync(refreshTokenEncFile)

        const decryptRefreshToken = isSafeStorageEnable ? safeStorage.decryptString(encryptTokenString) :
            decryptStringAES(encryptTokenString.toString(), RFT_AES128_KEY, RFT_AES128_IV)

        const result = await authorization.refreshTokenAuthFlow(decryptRefreshToken)
        authorization.removeAllListeners().destory()

        const uuid = result.uuid
        const refreshToken = result.refreshOauthToken
        const tokenStoreFolder = path.join(app.getPath('userData'), 'MioLauncher', 'tokens')

        existify(tokenStoreFolder)
        const encryptTokenFilePath = path.join(tokenStoreFolder, `${uuid}.token.enc`)

        let encryptToken = isSafeStorageEnable ? safeStorage.encryptString(refreshToken) :
            encryptStringAES(refreshToken, RFT_AES128_KEY, RFT_AES128_IV)

        fs.writeFileSync(encryptTokenFilePath, encryptToken, 'utf-8')

        const encResult: AuthorizationResultWithEncrypt = {
            refreshOauthTokenEncFile: encryptTokenFilePath,
            mojangAccessToken: result.mojangAccessToken,
            mojangAccessTokenExpires: result.mojangAccessTokenExpires,
            mojangAccessTokenRefreshTime: result.mojangAccessTokenRefreshTime,
            playerProfile: result.playerProfile,
            uuid: uuid,
            genuine: result.genuine,
            finishedISOTime: result.finishedISOTime
        }
        return encResult
    })
}

