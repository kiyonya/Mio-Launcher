<template>
    <div class="search">
        <Icon icon="material-symbols:search" />
        <input type="text" v-model="searchInstance" class="search-input te-input" placeholder="检索版本名称">
    </div>
    <div class="instances">
        <template v-for="(insts, cate) in instances">
            <div class="cate" v-if="insts.length">
                <div class="cate-type">
                    <span>{{ instanceCategoriesNames[cate] }}</span>
                </div>
                <hr>
                <div class="instances-list">
                    <div class="instance" v-for="instance in insts" @click="onInstanceClick(instance?.path)"
                        :ref="onInstanceElementRender" :data-path="instance?.path"
                        :class="{ 'onfocus': instance.pathMD5 === gameStore.focusedInstancePath }">
                        <img :src="instance?.icon" alt="" v-if="instance?.icon" class="icon">
                        <Icon icon="mdi:minecraft" v-if="!instance?.icon" class="icon" />
                        <div class="instance-info">
                            <div class="title">{{ instance?.name }}</div>
                            <div class="cates">
                                <span>
                                    <Icon icon="lucide:git-commit-vertical" />{{ instance?.version }}
                                </span>
                                <span>{{ FormatUtil.formatLatestRunTime(instance?.latestRun) }}</span>
                                <span class="play-time">{{ FormatUtil.formatPlayTime(instance?.playTime) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </template>


    </div>
</template>
<script setup lang="ts">
import useGameStore from '@renderer/stores/instance';
import { Icon } from '@iconify/vue'
import { computed, ref } from 'vue';
import FormatUtil from '@renderer/util/formater';

const props = defineProps(['scrollCenter'])
const emits = defineEmits(['selected'])

const gameStore = useGameStore()
const searchInstance = ref('')

const instances = computed(() => {
    const renderInstances: {
        offtenPlay: any[],
        vanllia: any[],
        modded: any[],
        error: any[],
        searched: any[]
    } = {
        offtenPlay: [],
        vanllia: [],
        modded: [],
        error: [],
        searched: []
    }

    const storedInstance = gameStore.getInstancesList
    if (searchInstance.value) {
        const searched = storedInstance.filter(i => i.name?.includes(searchInstance.value) || i?.name?.toLowerCase()?.includes(searchInstance.value))
        renderInstances.searched = searched
        return renderInstances
    }
    const normalInstances = storedInstance.filter(i => i.ok)
    const errorInstances = storedInstance.filter(i => !i.ok)
    renderInstances.error = errorInstances
    const offtenPlay = normalInstances.sort((a, b) => b?.playTime - a?.playTime)?.slice(0, 3)
    renderInstances.offtenPlay = offtenPlay
    renderInstances.vanllia = normalInstances.filter(i => !i.canInstallMod)
    renderInstances.modded = normalInstances.filter(i => i.canInstallMod)
    return renderInstances
})

const instanceCategoriesNames = {
    offtenPlay: "最近常玩",
    vanllia: "原版",
    modded: "模组",
    error: "错误",
    searched: "搜索结果"
}

let isInstanceSelectorScrolled = false

function onInstanceElementRender(e) {
    if (e && e?.dataset?.path === gameStore.focusedInstancePath && props.scrollCenter && !isInstanceSelectorScrolled) {
        setTimeout(() => {
            isInstanceSelectorScrolled = true
            e.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
                inline: 'center'
            });
        }, 0);
    }
}

function onInstanceClick(instancePath: string) {
    isInstanceSelectorScrolled = false
    emits('selected', instancePath)
}
</script>
<style scoped>
.onfocus {
    background: var(--hover);
    pointer-events: none;
}

.instances {
    --cate-gap: 0.5rem;
    display: flex;
    flex-direction: column;
    gap: var(--cate-gap);
    box-sizing: border-box;
    width: 100%;
    padding: 0.5rem 0;
    overflow-y: auto;
    flex: 1;

    .cate {
        display: flex;
        flex-direction: column;
        gap: var(--cate-gap);


        .cate-type {
            width: 100%;
            font-size: 1rem;
            font-weight: 500;
            color: var(--text-1);
            
            box-sizing: border-box;
        }


    }

    hr {
        border-color: var(--text-6);

    }

    .instances-list {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .instance {
        --icon-size: 2.2rem;
        display: flex;
        align-items: center;
        gap: var(--cate-gap);
        width: 100%;
        height: fit-content;
        box-sizing: border-box;
        padding: 0.2rem 0;

        .icon {
            width: var(--icon-size);
            height: var(--icon-size);
            object-fit: cover;
            aspect-ratio: 1/1;
            font-weight: var(--icon-size);
        }

        .instance-info {
            display: flex;
            flex-direction: column;
            flex: 1;

            .title {
                font-size: 1rem;
            }

            .cates {
                font-size: 0.85rem;
                color: var(--text-2);
                display: flex;
                gap: calc(var(--cate-gap) / 2);
            }

            .play-time {
                margin-left: auto;
                margin-right: calc(var(--cate-gap) / 2);
            }

            span {
                display: flex;
                align-items: center;
            }
        }
    }

    .instance:hover {
        background-color: var(--hover);
    }
}

.search {
    display: flex;
    flex-direction: row;
    background-color: var(--component-light);
    width: 100%;
    align-items: center;
    font-size: 1.2rem;
    box-sizing: border-box;
    padding: 0 0.35rem;

}
</style>