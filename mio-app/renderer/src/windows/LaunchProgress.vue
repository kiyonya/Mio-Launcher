<template>
    <Window :title="'启动游戏'" :movable="true">
        <div class="instance">
            {{ progress?.instance?.name }}
        </div>
        <div v-if="progress?.progress.auth !== undefined">
            <span>认证中</span>
        </div>
        <div class="final" v-if="progress?.progress.waitWindow !== undefined" >
            <img src="../assets/htr.gif" alt="" width="100" height="100">
            <span>等待游戏窗口出现</span>
        </div>
        <div class="" v-if="progress?.progress.waitWindow === undefined && !progress?.progress.auth === undefined">
            <div class="progress-item" v-for="(value,name) in progress?.progress || {}">
                <span>{{ name }}</span>
                <div class="progress-bar">
                    <div class="track" :style="{width:value * 100 + '%'}"></div>
                </div>
            </div>
        </div>
    </Window>
</template>
<script lang="ts" setup>
import useTaskStore from '@renderer/stores/task';
import Window from './Window.vue';
import { computed, type Ref, ref } from 'vue';
const props = defineProps<{
    sessionId:string
}>()
const taskStore = useTaskStore()
const progress = computed(()=>{
    const task = taskStore.getLaunchTask(props.sessionId)
    console.log(task)
    return task
})
</script>
<style scoped>
.progress-item{
    display: flex;
    flex-direction: column;
    margin-bottom: 1rem;

    span{
        font-size: 0.875rem;
        margin-bottom: 0.5rem;
    }

    .progress-bar{
        width: 100%;
        height: 0.75rem;
        background-color: var(--component);
        border-radius: 0.375rem;
        overflow: hidden;

        .track{
            height: 100%;
            background-color: var(--accent);
            transition: width 0.3s ease;
        }
    }
}
.final{
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
}
</style>
