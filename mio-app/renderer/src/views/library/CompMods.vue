<template>
    <div class="mods">
        <div class="head">

            <div class="actions">
                <input type="text" class="el-search-box te-input" v-model="searchModName" placeholder="检索模组名称">
                <button class="te-button act">
                    <Icon icon="material-symbols:refresh" />
                    <span>刷新</span>
                </button>
                <button class="te-button act">
                    <Icon icon="material-symbols:add" />
                    <span>添加</span>
                </button>
                <button class="te-button act">
                    <Icon icon="material-symbols:update" />
                    <span>更新</span>
                </button>
            </div>
            
            <div class="selected" v-if="selectedMod.size">
                <span class="tip">已选择{{ selectedMod.size }}个</span>
                <button class="te-button" style="color: var(--warn);">
                    <Icon icon="material-symbols:delete-outline" />
                    <span>删除</span>
                </button>
                <button class="te-button">
                    <Icon icon="carbon:checkmark" />
                    <span>启用</span>
                </button>
                <button class="te-button">
                    <Icon icon="oui:cross" />
                    <span>禁用</span>
                </button>
                <button class="te-button" @click="selectAll">
                    <Icon icon="material-symbols:select-all" />
                    <span>全选</span>
                </button>
                <button v-if="selectedMod.size" @click="cancelSelect" class="te-button">
                    <Icon icon="ix:cancel" />
                    <span>取消</span>
                </button>
            </div>
        </div>
        <div class="mod-list">
            <div class="mod-item" v-for="mod in renderModList"
                :class="{ 'mod-item-inactive': !mod.isActive, 'mod-item-selected': mod.isSelected }"
                @click="selectModItem(mod)">
                <div class="mod-icon">
                    <img :src="mod.iconThumbnail" alt="" v-if="mod.iconThumbnail" class="icon-img">
                    <img src="../../assets/icons/jar.png" alt="" v-else class="icon-img">
                </div>
                <div class="mod-info">
                    <div class="mod-name">{{ mod.displayName }}</div>
                    <div class="info-tags">
                        <span class="version">{{ mod.version }}</span>
                        <span class="author">{{ mod.authors?.[0] }}</span>
                    </div>
                </div>
                <button class="te-button"></button>
            </div>
        </div>

    </div>
</template>
<script setup lang="ts">
import { Icon } from '@iconify/vue';
import useGameStore from '@renderer/stores/instance';
import { InstanceInfo, MioRenderer } from '@renderer/type';
import { computed, onMounted, ComputedRef, Ref, ref } from 'vue';
const gameStore = useGameStore()
const props = defineProps<{
    path: string,
}>()

//filter
const searchModName: Ref<string> = ref('')

interface ModInfoWithRenderTag extends MioRenderer.ModInfoWithThumbnail {
    isSelected: boolean
}
const modList: Ref<ModInfoWithRenderTag[]> = ref([])
const renderModList: ComputedRef<ModInfoWithRenderTag[]> = computed(() => {
    if (searchModName.value) {
        const searchTerm = searchModName.value.toLowerCase();
        return modList.value.filter(mod =>
            mod.name.toLowerCase().includes(searchTerm)
        );
    }
    return modList.value;
});
const selectedMod: Set<ModInfoWithRenderTag> = new Set()
const instance: ComputedRef<InstanceInfo> = computed(() => gameStore.getInstance(props.path) as InstanceInfo)
onMounted(async () => {
    const mods: MioRenderer.ModInfoWithThumbnail[] = await window.electron.ipcRenderer.invoke('game:readModInfoFromDir', instance.value.path)
    modList.value = mods.map(i => ({ ...i, isSelected: false })).sort()
    console.log(mods)
})


function selectModItem(mod: ModInfoWithRenderTag) {
    if (!mod.isSelected) {
        mod.isSelected = true
        selectedMod.add(mod)
    }
    else {
        mod.isSelected = false
        selectedMod.delete(mod)
    }
}
function cancelSelect() {
    for (const mod of modList.value) {
        mod.isSelected = false
    }
    selectedMod.clear()
}
function selectAll() {
    for (const mod of modList.value) {
        mod.isSelected = true
        selectedMod.add(mod)
    }
}
</script>
<style scoped>
.mods {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
    overflow: hidden;
    overflow-y: hidden;
    flex: 1;
}

.head {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    border-bottom: 1px solid var(--border);
    background: var(--component-dark);
    padding-bottom: 0.5rem;

    .actions {
        display: flex;
        flex-direction: row;
        gap: 0.3rem;

        .act {
            flex: 1;
        }
    }

    .act:active {
        transform: none;
    }
}

@keyframes selected-block-enter {
    from {
        opacity: 0;
        transform: translateY(-10%);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}



.selected {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--component-light);
    box-sizing: border-box;
    padding: 0.3rem 0.5rem;
    border-radius: var(--br-1);
    animation: selected-block-enter 0.3s ease forwards;

    .tip {
        margin-left: 0;
        margin-right: auto;
    }
}
</style>
<style scoped>
.mod-list {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    flex: 1;
    overflow-y: auto;
}

.mod-item {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    box-sizing: border-box;
    border-radius: var(--br-1);
    padding: 0.2rem;
    transition: .2s;
    cursor: pointer;

    .mod-icon {
        width: fit-content;
        height: fit-content;
        display: flex;
        align-items: center;
        justify-content: center;

        .icon-img {
            width: 3rem;
            aspect-ratio: 1/1;
            object-fit: cover;
            border-radius: var(--br-1);
        }
    }

    .mod-info {

        display: flex;
        flex-direction: column;

        .mod-name {
            font-size: 1rem;
            font-weight: 500;
        }

        .info-tags {
            display: flex;
            gap: 0.8rem;
            align-items: center;

            span {
                font-size: 0.9rem;
                font-weight: 400;
                color: var(--text-3);
            }

            .version {
                background: var(--accent-component);
                color: var(--text-on-accent);
                box-sizing: border-box;
                padding: 0rem 0.2rem;
                font-size: 0.75rem;
                display: flex;
                align-items: center;
            }
        }
    }
}

.mod-item:hover {
    background: var(--hover);
}

.mod-item-inactive {
    .mod-icon {
        filter: grayscale(1);
    }
}

.mod-item-selected {
    background-color: var(--selected) !important;
    outline-offset: -1px;
    border-left: var(--accent) 6px solid;
    padding-left: 5px;
    border-radius: 0 var(--br-1) var(--br-1) 0;
}

.mod-item:active {
    transform: scale(0.98);
}
</style>
<style scoped>
/* clipright 动画样式 */
.clipright-enter-active,
.clipright-leave-active {
    transition: all 0.3s ease;
    overflow: hidden;
}

.clipright-enter-from,
.clipright-leave-to {
    max-height: 0;
    opacity: 0;
    transform: translateX(20px);
    clip-path: inset(0 100% 0 0);
}

.clipright-enter-to,
.clipright-leave-from {
    max-height: 100px;
    /* 调整为你需要的高度 */
    opacity: 1;
    transform: translateX(0);
    clip-path: inset(0 0 0 0);
}
</style>