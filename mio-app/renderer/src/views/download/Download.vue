<template>
    <div class="download">
        <div class="pt">
            下载与安装
        </div>
        <div class="viewer">
            <div class="left-nav">
                <div class="download-item" v-for="(nav, id) in downloadNavs"
                    :class="{ 'justify-end': nav.toEnd, 'selected': selectedNav === id }" @click="selectNav(id)">
                    <Icon :icon="nav.icon" class="icon" />
                    <div class="info">
                        <div class="title">{{ nav.title }}</div>
                        <span class="tip">{{ nav.tip }}</span>
                    </div>
                </div>
            </div>
            <div class="component-view">
                <component :is="componentViews[selectedNav]" />
            </div>
        </div>
    </div>
</template>
<script lang="ts" setup>
import { Icon } from '@iconify/vue';
import { getVersionManifest } from '@renderer/api/mojang';
import { onMounted, ref } from 'vue';
import CompGames from './CompGames.vue';
import CompMods from './CompMods.vue';

interface DownloadNavItem {
    icon: string,
    title: string,
    tip?: string,
    toEnd?: boolean
}

const componentViews = {
    game: CompGames,
    mod:CompMods
}

const downloadNavs: Record<string, DownloadNavItem> = {
    "game": {
        icon: "fluent:games-24-regular",
        title: "游戏本体",
        tip: "下载原版游戏与加载器",
    },
    "mod": {
        icon: "streamline-sharp:module",
        title: "模组",
        tip: "从社区平台下载模组",
    },
    "resource": {
        icon: "material-symbols:texture",
        title: "材质包",
        tip: "下载各类游戏资源文件",
    },
    "shaderpack": {
        icon: "tabler:sun",
        title: "Shader",
        tip: "下载各类Shader渲染包",
    },
    "import": {
        icon: "simple-icons:modrinth",
        title: "导入",
        tip: "从整合包或本地文件安装",
        toEnd: true
    }

}
const selectedNav = ref<string>("game")
function selectNav(navKey: string) {
    if (selectedNav.value === navKey) return
    selectedNav.value = navKey
}

onMounted(async () => {
    getVersionManifest().then(res => {
        console.log(res)
    })
})
</script>
<style scoped>
.download {
    overflow: hidden;
}

.viewer {
    display: flex;
    flex-direction: row;
    width: 100%;
    flex: 1;
    flex-shrink: 0;
    gap: 0.5rem;
    margin-top: 1rem;
    overflow: hidden;
}

.left-nav {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    width: 14rem;
    padding-right: 0.5rem;
    border-right: 1.5px solid var(--border);
    height: 100%;
}

.component-view{
    flex: 1;
    height: 100%;
    box-sizing: border-box;
    padding: 0 0.4rem;
    overflow: hidden;
    position: relative;
}

.download-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.3rem 0.8rem;
    border-radius: var(--br-1);
    cursor: pointer;
    transition: .2s;

    .icon {
        font-size: 2rem;
    }

    .info {
        display: flex;
        flex-direction: column;

        .title {
            font-weight: 500;
            font-size: 1.1rem;
        }

        .tip {
            font-size: 0.9rem;
            color: var(--text-2);
        }
    }
}

.download-item:hover {
    background: var(--hover);
}

.download-item:active {
    transform: scale(0.95);
}

.justify-end {
    margin-top: auto;
    margin-bottom: 0;
}

.selected {
    pointer-events: none;
    background: var(--accent) !important;
}
</style>