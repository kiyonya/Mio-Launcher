import { MioRenderer } from "@renderer/type";
import { defineStore } from "pinia";

export interface MinecraftDirFormat {
    path: string,
    versionIsolation: boolean,
    alias?: string,
    recordInstancePath?: string
}

type MinecraftPath = string
type InstancePath = string

export interface GameState {

    instances: Record<InstancePath, MioRenderer.InstanceInfo>,
    importedMinecraft: Record<MinecraftPath, MinecraftDirFormat>,
    focusedMinecraftPath: MinecraftPath | null,
    focusedInstancePath: InstancePath | null,
}

const useGameStore = defineStore('game', {

    state: (): GameState => ({
        instances: {},
        importedMinecraft: {},
        focusedMinecraftPath:  null,
        focusedInstancePath: null,
    }),

    actions: {
        async getInstancesOfMinecraft(minecraftPath: string, versionIsolation: boolean = true): Promise<MioRenderer.InstanceInfo[]> {
            const readInstances: MioRenderer.InstanceInfo[] = await window.electron.ipcRenderer.invoke('game:getInstancesInfo', minecraftPath, versionIsolation)
            return readInstances
        },
        async setInstancesOfMinecraft(minecraftPath: string, versionIsolation: boolean = true) {
            
            const instances = await this.getInstancesOfMinecraft(minecraftPath, versionIsolation)
            this.instances = {}
            instances.forEach(instance => {
                this.instances[instance.path] = instance
            })
        },
        async doFocusMinecraft(minecraftPath: MinecraftPath, focusRecordInstance: boolean = true) {
            minecraftPath = minecraftPath.replace(/\\/g, '/')
            if (!this.importedMinecraft[minecraftPath]) {
                console.log("未导入")
                return
            }

            this.focusedMinecraftPath = minecraftPath
            const focusedMinecraftDir = this.importedMinecraft[minecraftPath]
            await this.setInstancesOfMinecraft(focusedMinecraftDir.path, focusedMinecraftDir.versionIsolation)
            if (focusedMinecraftDir.recordInstancePath && this.instances[focusedMinecraftDir.recordInstancePath] && focusRecordInstance) {
                {
                    this.doFocusInstance(focusedMinecraftDir.recordInstancePath)
                }
            }
            else{
                if(Object.keys(this.instances).length > 0){
                    const firstInstancePath = Object.keys(this.instances)[0]
                    this.doFocusInstance(firstInstancePath)
                }
                else{
                    this.focusedInstancePath = null
                }
            }
        },
        async doFocusInstance(instancePath: InstancePath) {
            if(!this.focusedMinecraftPath){
                console.log("未聚焦Minecraft目录")
                return
            }
            if (!this.instances[instancePath]) {
                console.log("版本不存在")
                return
            }
            this.focusedInstancePath = instancePath
            this.importedMinecraft[this.focusedMinecraftPath].recordInstancePath = instancePath
        },
        async importMinecraft(minecraftDir: MinecraftDirFormat, doFocus: boolean = true) {
            minecraftDir.path = minecraftDir.path.replace(/\\/g, '/')
            if(this.importedMinecraft[minecraftDir.path]){
                console.log("已导入该目录")
                return
            }
            this.importedMinecraft[minecraftDir.path] = minecraftDir
            if (doFocus) {
                await this.doFocusMinecraft(minecraftDir.path)
            }
        },
        async removeImportedMinecraft(minecraftPath: MinecraftPath,focusNewWhenFocused: boolean = true) {
            minecraftPath = minecraftPath.replace(/\\/g, '/')
            if (!this.importedMinecraft[minecraftPath]) {
                console.log("未导入该目录")
                return
            }
            delete this.importedMinecraft[minecraftPath]
            if (this.focusedMinecraftPath === minecraftPath && focusNewWhenFocused) {
                const importedPaths = Object.keys(this.importedMinecraft)
                if (importedPaths.length > 0) {
                    await this.doFocusMinecraft(importedPaths[0])
                } else {
                    this.focusedMinecraftPath = null
                    this.focusedInstancePath = null
                }
            }
        },
        async active(){
            if(this.focusedMinecraftPath){
                await this.doFocusMinecraft(this.focusedMinecraftPath)
            }
        },
        async refreshInstance(){
            if(this.focusedMinecraftPath){
                const focusedMinecraftDir = this.importedMinecraft[this.focusedMinecraftPath]
                await this.setInstancesOfMinecraft(focusedMinecraftDir.path, focusedMinecraftDir.versionIsolation)
            } 
        }
    },

    getters: {
        getFocusedInstance(state): MioRenderer.InstanceInfo | null {
            if (state.focusedInstancePath) {
                return state.instances[state.focusedInstancePath] || null
            }
            return null
        },
        getFocusedMinecraftDir(state): MinecraftDirFormat | null {
            if (state.focusedMinecraftPath) {
                return state.importedMinecraft[state.focusedMinecraftPath] || null
            }
            return null
        },
        getInstance:(state)=>(instancePath:InstancePath): MioRenderer.InstanceInfo | null=>{
            return state.instances[instancePath] || null
        },
        getInstancesList(state): MioRenderer.InstanceInfo[] {
            return Object.values(state.instances)
        },
        getImportedMinecraftList(state): MinecraftDirFormat[] {
            return Object.values(state.importedMinecraft)
        },
        getImportedMinecraftPaths(state): MinecraftPath[] {
            return Object.keys(state.importedMinecraft)
        },
        getInstancePaths(state): InstancePath[] {
            return Object.keys(state.instances)
        },
        getInstanceCount(state): number {
            return Object.keys(state.instances).length
        },
        isMinecraftImported:(state)=>(minecraftPath:MinecraftPath): boolean=>{
            minecraftPath = minecraftPath.replace(/\\/g, '/')
            return !!state.importedMinecraft[minecraftPath]
        }
    },
    persist: {
        pick: ['importedMinecraft', 'focusedMinecraftPath', 'focusedInstancePath']
    }
})

export default useGameStore