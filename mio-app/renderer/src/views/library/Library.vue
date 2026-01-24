<template>
    <div class="library">
        <div class="pt">
            版本库
        </div>
        <div class="viewer">
            <!-- 左侧 -->
            <div class="instance-and-dir">
                <div class="search-and-filter">
                    <input type="text" v-model="searchInstance" placeholder="检索版本名称" class="te-input">
                    <button @click.stop="toggleInstanceSortReverse" class="te-button" style="background: var(--component);">
                        <Icon icon="mdi:sort-alphabetical-ascending" v-if="!reverseSort" />
                        <Icon icon="mdi:sort-alphabetical-descending" v-else />
                    </button>
                    <button @click.stop="toggleFilterWindow" class="te-button" style="background: var(--component);">
                        <Icon icon="material-symbols:filter-alt-outline-sharp" />
                    </button>

                    <Transition name="filter-window-transition">
                        <div class="filter-window backdrop-card" v-if="showFilterWindow" @click.stop="">
                            <div class="title">过滤选项设置</div>

                            <div class="filter-condition-group">
                                <div class="group-title">
                                    <Icon icon="material-symbols:sort" />展示类别
                                </div>
                                <div class="group-items">
                                    <span class="item" v-for="(value, cate) in showCates"
                                        :class="{ 'on-item-active': value }"
                                        @click="() => { showCates[cate] = !value; toggleFilterWindow() }">{{
                                            nameMap[cate]
                                        }}</span>
                                </div>
                            </div>

                            <div class="filter-condition-group">
                                <div class="group-title">
                                    <Icon icon="mdi:anvil" />过滤模组加载器
                                </div>
                                <div class="group-items">
                                    <span class="item" v-for="(value, cate) in filterModloaders"
                                        :class="{ 'on-item-active': value }"
                                        @click="() => { filterModloaders[cate] = !value; toggleFilterWindow() }">{{
                                            nameMap[cate] }}</span>
                                </div>
                            </div>


                        </div>
                    </Transition>

                </div>
                <div class="instances" ref="instancesDisplayArea">
                    <template v-for="(instances, cate) in renderInstancesByCate">
                        <div class="cate" v-if="instances.length">
                            <div class="cate-title">
                                {{ nameMap[cate] }}
                            </div>
                            <div class="instances-of-cate">
                                <div class="instance" v-for="instance in instances" @click="selectInstance(instance)"
                                    :class="{ 'selected': focusTabViewInstance?.path === instance.path }"
                                    :data-path="instance.path">
                                    <img :src="instance.icon" alt="" class="instance-icon" v-if="instance.icon">
                                    <Icon icon="mdi:minecraft" v-else class="instance-icon" />
                                    <div class="instance-brief">
                                        <div class="title">{{ instance.name }}</div>
                                        <div class="infos">
                                            <span>
                                                <Icon icon="mingcute:git-commit-line" />{{ instance.version }}
                                            </span>
                                            <div class="mod-loaders">
                                                <span class="mod-loader"
                                                    v-for="(_version, loader) in instance.modLoader || {}">{{
                                                        nameMap[loader]
                                                    }}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </template>

                    <div v-if="Object.values(renderInstancesByCate).every(i => !i.length)" class="empty">
                        <Icon icon="fluent:box-dismiss-20-regular" class="icon" />
                        <span class="tip">没有符合条件的结果</span>
                    </div>

                </div>

                <div class="dir">
                    <Icon icon="material-symbols:folder-open-outline-sharp" />
                    <div class="dir-info" v-if="focusMinecraft">
                        <div class="title">{{ focusMinecraft?.alias }}</div>
                        <span class="path">{{ focusMinecraft?.path }}</span>
                    </div>
                    <div v-else class="no-dir" style="font-size: 1.1rem;font-weight: 500;color: var(--text-1);">
                        当前无导入的游戏目录</div>
                    <Icon icon="humbleicons:exchange-horizontal" style="font-size: 1.1rem;margin-left: auto;" />
                </div>
            </div>
            <!-- 右侧 -->
            <div class="tabs">
                <div class="tab-indexs">
                    <div class="tab-selector" v-for="(tab, id) in tabIndex" @click="changeDisplayView(id)"
                        :class="{ 'tab-selected': focusTabViewId === id }">{{ tab.displayName }}</div>
                </div>
                <div class="tab-vm">
                    <component :is="tabIndex[focusTabViewId].component" v-if="focusTabViewInstance"
                        :path="focusTabViewInstance.path" class="vm-view" :key="focusTabViewInstance.path"></component>
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import useGameStore from '@renderer/stores/instance';
import { type InstanceInfo } from '@renderer/type';
import { type Component, computed, ComputedRef, onMounted, onUnmounted, Ref, ref, Transition } from 'vue';
import { Icon } from '@iconify/vue';
import CompInstanceInfo from './CompInstanceInfo.vue';
import CompMods from './CompMods.vue';
import CompScreenshots from './CompScreenshots.vue';
import CompSaves from './CompSaves.vue';
import CompResource from './CompResource.vue';

const gameStore = useGameStore()

type RenderCates = 'searched' | 'vanllia' | 'error' | 'modded' | 'filtered'
const nameMap = {
    often: '最近常玩',
    searched: '搜索结果',
    vanllia: "原版的",
    error: "错误的",
    modded: "可安装模组",
    filtered: "过滤结果",
    forge: "Forge",
    fabric: "Fabric",
    neoforge: "Neoforge",
    quilt: "Quilt",
    optifine: "OP",
    liteloader: "Liteloader"
}
const tabIndex: Record<string, { icon?: string, displayName: string, component: Component }> =
{
    "infomation": {
        icon: 'material-symbols:info-outline',
        component: CompInstanceInfo,
        displayName: '信息'
    },
    "mods": {
        icon: "",
        component: CompMods,
        displayName: "模组"
    },
    "screenshots": {
        icon: "",
        component: CompScreenshots,
        displayName: "截图"
    },
    saves:{
        icon:'',
        component:CompSaves,
        displayName:"世界"
    },
    resources:{
        icon:'',
        component:CompResource,
        displayName:"资源"
    }
}
//refs
const instancesDisplayArea = ref<HTMLElement | null>(null)
//搜索实例
const searchInstance = ref('')
//加载器过滤
const filterModloaders = ref({
    forge: false,
    fabric: false,
    neoforge: false,
    liteloader: false,
    quilt: false,
    optifine: false,
})
//分类显示
const showCates: Ref<Record<'vanllia' | 'error' | 'modded', boolean>> = ref({
    vanllia: true,
    error: true,
    modded: true,
})
//反转排序
const reverseSort: Ref<boolean> = ref(false)
const showFilterWindow: Ref<boolean> = ref(false)

const focusTabViewId: Ref<string> = ref('infomation')
const focusTabViewInstance: Ref<{ path: string } | null> = ref(null)
//

const renderInstancesByCate: ComputedRef<Record<RenderCates, InstanceInfo[]>> = computed(() => {

    const renderInstances: Record<RenderCates, InstanceInfo[]> = {
        searched: [],
        vanllia: [],
        modded: [],
        error: [],
        filtered: []
    }
    let storedInstance = gameStore.getInstancesList
    const isFiltered: boolean = Object.values(filterModloaders.value).some(Boolean)
    //搜索优先
    if (searchInstance.value) {
        const searched = storedInstance.filter(i => i.name?.includes(searchInstance.value) || i?.name?.toLowerCase()?.includes(searchInstance.value))
        renderInstances.searched = searched
    }
    //根据加载器过滤第二
    else if (isFiltered) {
        const filtered: InstanceInfo[] = storedInstance.filter(i => {
            if (!i.modLoader) { return false }
            //有加载器的看是否允许
            for (const loader of Object.keys(i.modLoader)) {
                if (filterModloaders.value[loader]) { return true }
            }
            return false;
        })
        renderInstances.filtered = filtered
    }
    else {
        //标准分类第三
        const normalInstances = storedInstance.filter(i => i.ok)

        if (showCates.value.error) {
            const errorInstances = storedInstance.filter(i => !i.ok)
            renderInstances.error = errorInstances
        }
        if (showCates.value.vanllia) {
            renderInstances.vanllia = normalInstances.filter(i => !i.canInstallMod)
        }
        if (showCates.value.modded) {
            renderInstances.modded = normalInstances.filter(i => i.canInstallMod)
        }
    }

    if (reverseSort.value) {
        for (const cate of Object.keys(renderInstances) as RenderCates[]) {
            renderInstances[cate].reverse()
        }
    }

    return renderInstances
})
const focusMinecraft = computed(() => gameStore.getFocusedMinecraftDir)

function toggleInstanceSortReverse() {
    reverseSort.value = !reverseSort.value
}
function toggleFilterWindow() {
    showFilterWindow.value = !showFilterWindow.value
}
function selectInstance(instance: InstanceInfo) {
    focusTabViewInstance.value = {
        path: instance.path
    }
}
function changeDisplayView(viewId: string) {
    if (focusTabViewId.value !== viewId) {
        focusTabViewId.value = viewId
    }
}
//Events
function onWindowClickCloseFilterWindow() {
    showFilterWindow.value = false
}
onMounted(() => {
    gameStore.refreshInstance()
    window.addEventListener('click', onWindowClickCloseFilterWindow)

    if (gameStore.focusedInstancePath) {
        focusTabViewInstance.value = {
            path: gameStore.focusedInstancePath
        }
        if (instancesDisplayArea.value) {
            const target = instancesDisplayArea.value.querySelector(`[data-path="${gameStore.focusedInstancePath}"]`)
            if (target) {
                setTimeout(() => {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                        inline: 'center'
                    })
                }, 0);
            }
        }
    }

})
onUnmounted(() => {
    window.removeEventListener('click', onWindowClickCloseFilterWindow)
})

</script>
<style scoped>
.library {
    overflow: hidden;
    overflow-y: hidden;
}

.viewer {
    display: flex;
    flex-direction: row;
    width: 100%;
    flex: 1;

    flex-shrink: 0;
    overflow-y: hidden;
    gap: 0.5rem;
    margin-top: 0.5rem;
}

.instance-and-dir {
    width: 37%;
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    flex-shrink: 0;
    position: relative;
    resize: horizontal;
    overflow: visible;
    box-sizing: border-box;
    padding: 0.5rem;

    .search-and-filter {
        width: 100%;
        height: fit-content;
        display: flex;
        flex-direction: row;
        gap: 0.5rem;
        align-items: center;
        position: relative;

        input,
        button {
            z-index: 5;
            height: 100%;
        }

    }

    .filter-button {
        background: none;
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
        background-color: var(--component);
        height: 100%;
        aspect-ratio: 1/1;
        font-size: 1.2rem;
        color: var(--text-2);
    }

    .filter-window {
        --height: 15.2rem;
        position: absolute;
        width: 100%;
        height: var(--height);
        background-color: var(--component);
        bottom: calc(-1 * calc(var(--height) + 0.5rem));
        left: 0;
        box-sizing: border-box;
        padding: 0.5rem;
        box-shadow: var(--shadow-md);
        z-index: 4;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        border-radius: var(--br-1);

        .title {
            font-size: 1rem;
            font-weight: bold;
        }

        .filter-condition-group {
            --title-gap: 0.3rem;
            display: flex;
            flex-direction: column;
            gap: var(--title-gap);
        }

        .filter-condition-group .group-title {
            font-size: 0.95rem;
            color: var(--text-2);
            padding-bottom: var(--title-gap);
            border-bottom: 1px solid var(--border);
            display: flex;
            align-items: center;
            gap: 0.1rem;
        }

        .group-items {
            display: inline-flex;
            flex-wrap: wrap;
            gap: 0.5rem;

            .item {
                padding: 0.2rem 0.5rem;
                background-color: var(--component-light);
                border-radius: var(--br-1);
            }
        }

        .on-item-active {
            background-color: var(--accent-component) !important;
        }
    }

    .instances {
        margin-top: 0.4rem;
        flex: 1;
        width: 100%;
        overflow-y: auto;
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;

        .empty {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: var(--text-3);
            gap: 0.5rem;

            .icon {
                font-size: 3rem;
            }

            .tip {
                font-size: 1rem;
            }
        }

        .cate {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 0.5rem;

            .cate-title {
                width: 100%;
                font-size: 0.95rem;
                font-weight: bold;
                border-bottom: 1px solid var(--border);
                color: var(--text-1);
                padding-bottom: 0.3rem;
            }

            .instances-of-cate {
                display: flex;
                flex-direction: column;
                width: 100%;
                gap: 0.3rem;
                box-sizing: border-box;
            }

            .instance {
                box-sizing: border-box;
                padding: 0.2rem 0.4rem;
                display: flex;
                flex-direction: row;
                align-items: center;
                gap: 0.3rem;
                width: 100%;
                transition: .2s;
                border-radius: var(--br-1);
                cursor: pointer;

                .instance-icon {
                    width: 2rem;
                    height: 2rem;
                    aspect-ratio: 1/1;
                    font-size: 2rem;

                }

                .instance-brief {
                    flex: 1;
                    display: flex;
                    flex-direction: column;

                    .title {
                        font-size: 1rem;
                        color: var(--text);
                        font-weight: 400;
                    }

                    .infos {
                        color: var(--text-3);
                        font-size: 0.9rem;
                        display: flex;
                        gap: 0.5rem;
                    }

                    .mod-loaders {
                        display: flex;
                        margin-left: auto;
                    }

                    .playTime {
                        margin-left: auto;
                        margin-right: 0;
                    }
                }
            }

            .instance:hover {
                background-color: var(--hover);
            }

            .instance:active {
                transform: scale(0.99);
            }
        }

    }

    .dir {
        width: 100%;
        height: 3rem;
        background-color: var(--component);
        display: flex;
        gap: 0.5rem;
        align-items: center;
        font-size: 2rem;
        box-sizing: border-box;
        padding: 0 0.5rem;
        cursor: pointer;
        border-radius: var(--br-1);

        .dir-info {
            display: flex;
            flex-direction: column;

            .title {
                font-size: 1.05rem;
                font-weight: bold;
                color: var(--text);
            }

            .path {
                font-size: 0.8rem;
                color: var(--text-3);
            }
        }
    }

    .dir:hover {
        background-color: var(--hover);
    }

}

.instance-and-dir::-webkit-resizer {
    background: transparent;
}

.tabs {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
    border-left: 1.5px solid var(--border);
    box-sizing: border-box;
    padding-left: 0.5rem;
    overflow: hidden;

    .tab-indexs {
        width: 100%;
        height: 1.2rem;
        padding-bottom: 0.7rem;
        border-bottom: 1px solid var(--border);
        display: flex;
        gap: 1.3rem;
    }

    .tab-vm {
        width: 100%;
        flex: 1;
        overflow: hidden;
        padding-top: 0.5rem;

        .vm-view {
            width: 100%;
            height: 100%;
            box-sizing: border-box;
            padding-right: 0.4rem;
        }
    }
}

.tab-selector {
    position: relative;
    cursor: pointer;
}

.tab-selected::before {
    width: 100%;
    height: 2px;
    background: var(--accent);
    position: absolute;
    content: '';
    bottom:-5px;
}

.tab-selected{
    color: var(--accent);
}

.selected {
    pointer-events: none;
    background: var(--accent) !important;

    .title {
        font-weight: 500 !important;
    }
}
</style>
<style scoped>
.filter-window-transition-enter-active,
.filter-window-transition-leave-active {
    transition: .25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.filter-window-transition-enter-from,
.filter-window-transition-leave-to {
    clip-path: polygon(0 0, 100% 0, 100% 0, 0 0);
    transform: translateY(5%);
}

.filter-window-transition-enter-to,
.filter-window-transition-leave-from {
    clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
}
</style>