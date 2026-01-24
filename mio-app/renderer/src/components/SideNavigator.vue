<template>
    <div class="side-nav" :class="{ 'border-right-division': appStore.openSideInstanceSelector }">

        <img :src="profile?.userHead" alt="" v-if="profile?.userHead" class="user-head" draggable="false">

        <div class="division"></div>

        <div class="navs">
            <router-link v-for="route in routes" :to="route.to" :title="route.name" class="route">
                <Icon :icon="route.icon" class="ico" />
            </router-link>

        </div>

        <div class="instance-selector-icon" @click.stop="appStore.doOpenSideInstanceSelector()">
            <Icon icon="material-symbols:menu-open"
                :class="{ 'instance-selector-open-icon': !appStore.openSideInstanceSelector }" class="ico" />
        </div>
    </div>

    <transition name="instance-selector-transition">
        <div class="instance-selector" v-if="appStore.openSideInstanceSelector" @click.stop="">
            <span class="vt"> <Icon icon="material-symbols:arrow-back-ios" @click="closeInstanceSelector"/> 版本抽屉</span>
            <InstanceList :scroll-center="true" @selected="onFocusInstance"></InstanceList>
        </div>
    </transition>
    <transition name="mask">
        <div class="mask" v-if="appStore.openSideInstanceSelector" ></div>
    </transition>
</template>
<script setup lang="ts">
import useAppStore from '@renderer/stores/app';
import useGameStore from '@renderer/stores/instance';
import { Icon } from '@iconify/vue'
import InstanceList from './InstanceList.vue';
import { useAccountStore } from '@renderer/stores/account';
import { computed } from 'vue';

const appStore = useAppStore()
const gameStore = useGameStore()
const accountStore = useAccountStore()

const profile = computed(()=>accountStore.getLoginedAccount)

const routes = [
    {
        name: '启动',
        icon: 'famicons:game-controller-outline',
        to: '/'
    },
    {
        name: '版本',
        icon: 'hugeicons:libraries',
        to: '/library'
    },
    {
        name: '下载',
        icon: 'tdesign:download-1',
        to: '/download'
    },
    {
        name: '开发',
        icon: 'material-symbols:settings-b-roll-rounded',
        to: '/'
    }
]

function closeInstanceSelector() {
    appStore.doOpenSideInstanceSelector(false)
}

function onFocusInstance(instancePath: string) {
    gameStore.doFocusInstance(instancePath)
    appStore.doOpenSideInstanceSelector(false)
}

window.addEventListener('click', closeInstanceSelector)
</script>
<style scoped>
.side-nav {
    width: 4rem;
    height: 100%;
    position: fixed;
    left: 0;
    top: 0;
    background: var(--side);
    z-index: 16;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-sizing: border-box;
    padding: 1.7rem 0 1.3rem 0;
    gap: 0.2rem;

    app-region: drag;
}
.side-nav{
    button,a,.instance-selector-icon{
        app-region:no-drag
    }
}

.side-nav .navs {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    a {
        user-select: none;
        width: fit-content;
        height: fit-content;
        flex-shrink: 0;
        text-decoration: none;
        color: var(--side-icon);
        font-size: 2rem;
        aspect-ratio: 1/1;
        box-sizing: border-box;
        padding: 0.2rem;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: .2s;
    }

    a:hover {
        color: var(--text);
        transform: scale(1.05);
    }

    a:active {
        transform: scale(0.95);
    }

}

.side-nav .instance-selector-icon {
    display: flex;
    width: fit-content;
    height: fit-content;
    color: white;

    font-size: 2.4rem;
    margin-top: auto;
    margin-bottom: 0;
}

.side-nav .instance-selector-open-icon {
    transform: rotateY(180deg);
}

.side-nav .user-head{
    -webkit-app-region:no-drag;
    user-select: none;
    
    width: 2.8rem;
    overflow: hidden;
    margin-bottom: 1rem;
    cursor: pointer;
    transition: .2s;
}
.side-nav .user-head:active{
    transform: scale(0.9);
}

.division {
    width: 40%;
    height: 1.5px;
    background-color: var(--text-4);
    margin-bottom: 0.2rem;
}

.instance-selector {
    width: 19rem;
    height: 100vh;
    position: fixed;
    left: 4rem;
    background-color: var(--component);
    box-shadow: var(--shadow-md);
    z-index: 11;
    overflow-y: hidden;
    color: var(--text);
    padding: 1.5rem 0.5rem 0.5rem 0.5rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    app-region:no-drag;

    .vt{
        font-size: 1.35rem;
        font-weight: bold;
        margin-bottom: 0.25rem;
        display: flex;
        align-items: center;
        gap: 0.2rem;
    }
}
.mask{
    width: 100%;
    height: 100%;
    position: absolute;
    backdrop-filter: brightness(0.75) blur(2px);
    z-index: 10;
}
/**Transition
 */
.instance-selector-transition-enter-from,
.instance-selector-transition-leave-to {
    transform: translateX(-100%);
}

.instance-selector-transition-enter-to,
.instance-selector-transition-leave-from {
    transform: translateX(0);
}

.instance-selector-transition-enter-active,
.instance-selector-transition-leave-active {
    transition: .3s;
}
.mask-enter-active,.mask-leave-active{
    transition: .3s;
}
.mask-enter-from,.mask-leave-to{
    opacity: 0;
}
.mask-enter-to,.mask-leave-from{
    opacity: 1;
}
</style>