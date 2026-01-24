<template>
    <div class="frame">

        <div class="user" v-if="profile" :title="`可爱的${profile?.playerProfile?.name}`">
            <img :src="profile.userHead" alt="" v-if="profile.userHead" class="avatar">
            <span class="name">仪表盘</span>
        </div>

        <div class="system">
            
            <button class="sys-btn" @click="MioLauncherApp.minimizeApp()"><Icon icon="fluent:line-horizontal-1-16-filled" /></button>
            <button class="sys-btn close" @click="MioLauncherApp.closeApp()"><Icon icon="tabler:x" /></button>

        </div>
    </div>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue';
import { MioLauncherApp } from '@renderer/main';
import { useAccountStore } from '@renderer/stores/account';
import { computed } from 'vue';
const accountStore = useAccountStore()
const profile = computed(()=>accountStore.getLoginedAccount)
</script> 
<style scoped>
    .frame{
        width: calc(100% - 4rem);
        height: 3.2rem;
        position: fixed;
        top: 0;
        right: 0;
        -webkit-app-region: drag;
        z-index: 15;
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: right;
        box-sizing: border-box;
        padding: 1rem 1.3rem 0 1.2rem;
        gap: 1.2rem;



        .system{
            display: flex;
            flex-direction: row;
            height: fit-content;
            gap: 0.4rem;

            button{
                -webkit-app-region:no-drag;
                display: flex;
                align-items: center;
                justify-content: center;
                aspect-ratio: 1/1;
                font-size: 1.7rem;
                background: none;
                border: none;
                color: var(--text);
                padding: 0.2rem;
            }

            button:hover{
                background-color: var(--hover);
            }
        }

        .close:hover{
            background-color: red !important;
        }
    }

    .frame .user{
        -webkit-app-region:no-drag;
        cursor: pointer;
        display: flex;
        flex-direction: row;
        color: var(--text);
        align-items: center;
        gap: 0.3rem;
        background: var(--component);
        box-sizing: border-box;
        padding: 0.25rem 0.6rem;

        .avatar{
            width: 1.5rem;
            height: 1.5rem;
            aspect-ratio: 1/1;
        }

    }
</style>