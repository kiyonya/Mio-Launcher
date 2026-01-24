
<template>
    <Window :title="'游戏目录列表'" :movable="true" :mask="true" :height="'24rem'"   @close="onClose">
        <div class="import" @click.stop="importMinecraft">
            <Icon icon="material-symbols:add" />
            <span>导入游戏目录</span>
        </div>
        <span class="tip">已导入的目录</span>
        <div class="minecrafts">
            <div class="minecraft" v-for="(minecraft,path) in importedMinecraft" :class="{onSelect:focusMinecraft?.path === path}" @click="doFocusMinecraft(path)">
                <Icon icon="material-symbols:folder-open-outline" class="icon"/>
                <div class="info">
                    <div class="title">{{ minecraft.alias }}</div>
                    <span class="path">{{ minecraft.path }}</span>
                </div>
                <button @click.stop="deleteMinecraft(minecraft.path)">删除</button>
            </div>
        </div>
    </Window>
</template>
<script lang="ts" setup>
import useGameStore from '@renderer/stores/instance';
import Window from './Window.vue';
import {Icon} from '@iconify/vue';
import { computed, onUnmounted } from 'vue';
const emits = defineEmits(['close'])
let gameStore = useGameStore()
const importedMinecraft = computed(()=>gameStore.importedMinecraft)
const focusMinecraft = computed(()=>gameStore.getFocusedMinecraftDir)
function onClose(){
    emits('close')
}
async function importMinecraft() {
    const pathes:null | string[] = await window.electron.ipcRenderer.invoke('dialog:showOpenDialog',{
        properties:['openDirectory'],
        title:'选择要导入的文件夹',
        //darwin
        message:"导入你的游戏文件夹",
    } as Electron.OpenDialogOptions)
    if(pathes){
        const path = pathes[0] as string
        const isPathImported = gameStore.isMinecraftImported(path)
        if(!isPathImported){
            gameStore.importMinecraft({
                path:path,
                alias:'',
                versionIsolation:true,
            })
        }
        else{
            console.log("已导入过")
        }
    }
}
async function  deleteMinecraft(minecraftPath:string) {
    const isSuccess = await gameStore.removeImportedMinecraft(minecraftPath)
    console.log(isSuccess)
}
async function doFocusMinecraft(minecraftPath:string) {
    await gameStore.doFocusMinecraft(minecraftPath)
}
</script>
<style scoped> 
.import{
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    box-sizing: border-box;
    padding: 0.4rem 0.6rem;
    cursor: pointer;
    background-color: var(--component);
    border-radius: var(--br-1);
    margin-bottom: 0.7rem;
}
.tip{
    display: flex;
    width: 100%;
    border-bottom: 1px solid var(--border);
    padding-bottom: 0.5rem;
}
.minecrafts{
    display: flex;
    flex-direction: column;
    margin-top: 0.5rem;

    .minecraft{
        display: flex;
        box-sizing: border-box;
        border-radius: var(--br-1);
        padding: 0.3rem 0.6rem;
       align-items: center;
       gap: 0.5rem;
       
    }
    .icon{
        font-size: 2.1rem;
    }
    .info{
        display: flex;
        flex-direction: column;

        .title{
            font-size: 1rem;
            color: var(--text)
            ;font-weight: 500;
        }

        .path{
            color: var(--text-3);
            font-size: 0.85rem;
        }
    }
}
.import:hover,.minecraft:hover{
    background-color: var(--hover);
}
.onSelect{
    border: 1px solid var(--accent);
}
</style>