<template>
    <div class="resources">
        <div class="resourcepacks">
            <div class="resourcepack" v-for="resourcepack in resourcepackList">
                <img :src="resourcepack.thumbnail" alt="" class="logo" v-if="resourcepack.thumbnail">
                <div class="info">
                    <div class="title">{{ resourcepack.name }}</div>
                    <span class="description">{{ resourcepack.description }}</span>
                </div>
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
import useGameStore from '@renderer/stores/instance';
import { MioRenderer } from '@renderer/type';
import { onMounted, ref } from 'vue';

const props = defineProps<{
    path: string
}>()

const resourcepackList = ref<MioRenderer.ResourcepackInfosWithThumbnail[]> ([])

async function load() {
    const gameStore = useGameStore()
    const instance = gameStore.getInstance(props.path)
    if (instance?.pathes.resourcepacks) {
        const loadResourcepacks = await window.electron.ipcRenderer.invoke('game:getResourcePackInfosFromDir', instance.pathes.resourcepacks)
        console.log(loadResourcepacks)
        resourcepackList.value = loadResourcepacks
    }
}

onMounted(() => {
    load()
})

</script>
<style scoped>
.resources {
    overflow-y: auto;
}

.resourcepacks {
    display: flex;
    flex-direction: column;
    flex-wrap: wrap;
    gap: 0.5rem;

    .resourcepack{
        display: flex;
        align-items: center;
        gap: 0.5rem;
        box-sizing: border-box;
        padding: 0.2rem 0.5rem;
        border-radius: var(--br-1);

        .logo {
            width: 3rem;
            height: 3rem;
            object-fit: cover;
            border-radius:var(--br-1);
        }

        .info {
            display: flex;
            flex-direction: column;

            .title {
                font-size: 16px;
                font-weight: 500;
                color: var(--text-1);
            }

            .description {
                font-size: 0.85rem;
                color: var(--text-3);
            }
        }
    }

    .resourcepack:hover{
        background: var(--hover);
    }
}
</style>