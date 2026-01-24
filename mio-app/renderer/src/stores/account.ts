import { defineStore } from 'pinia'
import { getSkinHead } from '@renderer/util/skin_and_cape'
import { MioRenderer } from '@renderer/type'

export interface AccountStoreState {
    accounts: Record<string, MioRenderer.AuthorizationResultWithEncrypt>,
    pinedAccountUUID: string
}

export const useAccountStore = defineStore('account', {
    state: (): AccountStoreState => ({
        accounts: {},
        pinedAccountUUID: ''
    }),
    actions: {
        async addAccount(account: MioRenderer.AuthorizationResultWithEncrypt, pined: boolean = true): Promise<MioRenderer.AuthorizationResultWithEncrypt | null> {
            const uuid = account.uuid
            if (account[uuid]) {
                console.log("已经存储过该账号了")
                return null
            }
            const currentSkin = account.playerProfile.skins.filter(i => i.state === 'ACTIVE')?.[0]
            if (currentSkin) {
                const userHead = await getSkinHead(currentSkin.url, true)
                account.userHead = userHead
            }
            this.accounts[uuid] = account
            if (pined) {
                this.pinedAccountUUID = uuid
            }
            return account
        },
        removeAccount(uuid: string): void {
            delete this.accounts[uuid]
            if (this.pinedAccountUUID === uuid) {
                this.pinedAccountUUID = ''
            }
        },
        async authAccount(uuid: string): Promise<MioRenderer.AuthorizationResultWithEncrypt | null> {
            const account = this.accounts[uuid]
            if (!account) {
                return null
            }
            let isTokenExpired = (Date.now() >= account.mojangAccessTokenRefreshTime + account.mojangAccessTokenExpires * 1000)
            if (isTokenExpired) {
                //刷新
                const refreshTokenEncFile = account.refreshOauthTokenEncFile
                try {
                    const refreshedAccount: MioRenderer.AuthorizationResultWithEncrypt = await window.electron.ipcRenderer.invoke('auth:refreshTokenAuthFlow', refreshTokenEncFile)

                    const currentSkin = refreshedAccount.playerProfile.skins.filter(i => i.state === 'ACTIVE')?.[0]
                    if (currentSkin) {
                        const userHead = await getSkinHead(currentSkin.url, true)
                        refreshedAccount.userHead = userHead
                    }

                    this.accounts[uuid] = refreshedAccount
                    return refreshedAccount

                } catch (error) {
                    console.error("登录失败")
                    this.removeAccount(uuid)
                    return null
                }
            }
            else {
                console.log("无需刷新")
                if (!account.userHead) {
                    const currentSkin = account.playerProfile.skins.filter(i => i.state === 'ACTIVE')?.[0]
                    if (currentSkin) {
                        const userHead = await getSkinHead(currentSkin.url, true)
                        account.userHead = userHead
                    }
                }
                return account
            }
        },
        async loginAccount(uuid: string): Promise<MioRenderer.AuthorizationResultWithEncrypt | null> {
            if (this.accounts[uuid]) {
                const authResult = await this.authAccount(uuid)
                if (authResult) {
                    this.pinedAccountUUID = uuid
                    return authResult
                }
            }
            return null
        }
    },
    getters: {
        getAccountList(): MioRenderer.AuthorizationResultWithEncrypt[] {
            return Object.values(this.accounts)
        },
        getLoginedAccount(): MioRenderer.AuthorizationResultWithEncrypt | null {
            if (this.pinedAccountUUID && this.accounts[this.pinedAccountUUID]) {
                return this.accounts[this.pinedAccountUUID]
            }
            return null
        }
    },
    persist: {
        pick: ['pinedAccountUUID', 'accounts'],
        afterHydrate: async () => {
            const accountStore = useAccountStore()
            for (const [_, account] of Object.entries(accountStore.accounts)) {
                const currentSkin = account.playerProfile.skins.filter(i => i.state === 'ACTIVE')?.[0]
                if (currentSkin) {
                    const userHead = await getSkinHead(currentSkin.url, true)
                    account.userHead = userHead
                }
            }
            if (accountStore.pinedAccountUUID) {
                if (!accountStore.accounts[accountStore.pinedAccountUUID]) {
                    accountStore.pinedAccountUUID = ''
                }
                else {
                    await accountStore.loginAccount(accountStore.pinedAccountUUID)
                    console.log("自动登录账号:", accountStore.pinedAccountUUID)
                }
            }

        }
    }
})

