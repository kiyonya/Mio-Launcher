<template>
    <div class="saves">
        <div class="head">
            <input type="text" placeholder="搜索存档名" v-model="saveSearchKeyword" class="te-input tbs">
            <button @click="switchListSortDirection" class="te-button mat" style="background: var(--component);"
                title="升降序">
                <Icon icon="ri:sort-desc" v-if="isReverse" />
                <Icon icon="ri:sort-asc" v-else />
            </button>
            <button class="te-button" style="background: var(--component);" @click="loadSaveInfos" title="刷新">
                <Icon icon="material-symbols:refresh" />
            </button>
            <button class="te-button" style="background: var(--component);" title="导入世界">
                <Icon icon="mdi:import" />
            </button>
            <span class="te-sub-span" style="margin-left: auto;">共{{ saveList.length }}个存档</span>
        </div>
        <div class="savelist">
            <div class="save" v-for="save in displaySaveList" @contextmenu.prevent="(e)=>handleSaveContextMenu(e,save)">
                <img :src="save.icon" alt="" class="icon" v-if="save.icon">
                <div class="save-info">
                    <div class="title">{{ save.name }}</div>
                    <span class="detail">
                        <span>最近游玩{{ FormatUtil.formatTimestamp(save.latestPlay, 'YYYY年MM月DD日 hh:mm A') }}</span>
                    </span>
                </div>
                <button class="te-button btn" @click="openSavePath(save.path)">
                    <Icon icon="material-symbols:folder-open-outline-rounded" />
                </button>
                <button class="te-button">
                    <Icon icon="mingcute:more-2-fill" />
                </button>
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
import useGameStore from '@renderer/stores/instance';
import { MioRenderer } from '@renderer/type';
import FormatUtil from '@renderer/util/formater';
import { computed, onMounted, ref } from 'vue';
import { Icon } from '@iconify/vue';
import { showContextMenu } from '@renderer/components/dialogs/functional';

const props = defineProps<{
    path: string,
}>()

const saveList = ref<MioRenderer.SaveInfo[]>([])
const saveSearchKeyword = ref<string>('')
const isReverse = ref<boolean>(false)
const displaySaveList = computed<MioRenderer.SaveInfo[]>(() => {
    let displaySaves: MioRenderer.SaveInfo[] = []
    if (saveSearchKeyword.value) {
        displaySaves = saveList.value?.filter(i => i.name.includes(saveSearchKeyword.value))
    }
    displaySaves = saveList.value
    displaySaves.sort((a, b) => -a.latestPlay + b.latestPlay)
    if (isReverse.value) {
        return displaySaves.toReversed()
    }
    return displaySaves
})

async function loadSaveInfos() {
    const gameStore = useGameStore()
    const instanceInfo = gameStore.getInstance(props.path)
    const savesPath = instanceInfo?.pathes.saves
    if (savesPath) {
        const loadSaves = await window.electron.ipcRenderer.invoke('game:getSaveInfosFromDir', savesPath)
        saveList.value = loadSaves
    }
}

onMounted(loadSaveInfos)

function switchListSortDirection() {
    isReverse.value = !isReverse.value
}

function openSavePath(savePath: string) {
    window.electron.ipcRenderer.invoke('sys:openPath', savePath)
}

function handleSaveContextMenu(event: PointerEvent,save:MioRenderer.SaveInfo) {
    showContextMenu({
        x: event.clientX,
        y: event.clientY,
        items: [
            {
                label: "备份世界",
                icon: 'ix:backup',
                onClick() {
                    console.log("LLOP")
                },
                disabled:true
            },
            {
                label:"打开文件夹",
                icon:"material-symbols:folder-open-outline",
                onClick() {
                    openSavePath(save.path)
                },
            }
        ]
    }, undefined, () => {
        console.log("Closed")
    })
}
</script>
<style scoped>
.saves {
    flex-grow: 1;
    width: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.head {
    display: flex;
    flex-direction: row;
    gap: 0.5rem;
    align-items: center;

    .tbs {
        min-width: 15rem;
    }

    button {
        height: 100%;
    }
}

.savelist {
    flex-grow: 1;
    width: 100%;
    overflow-y: auto;
    gap: 0.4rem;
    display: flex;
    flex-direction: column;

    .save {
        width: 100%;
        height: fit-content;
        box-sizing: border-box;
        padding: 0.2rem 0.4rem;
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
        transition: background .1s;
        border-radius: var(--br-1);

        .icon {
            width: 2.5rem;
            height: 2.5rem;
            border-radius: var(--br-1);
            object-fit: cover;
        }

        .save-info {
            display: flex;
            flex-direction: column;
            gap: 0.4rem;

            .title {
                font-size: 1.05rem;
                font-weight: 500;
                color: var(--text-1);
            }

            .detail {
                font-size: 0.9rem;
                color: var(--text-3);
            }
        }

        .btn {
            margin-left: auto;
            aspect-ratio: 1/1;
        }
    }

    .save:hover {
        background: var(--hover);
    }
}
</style>