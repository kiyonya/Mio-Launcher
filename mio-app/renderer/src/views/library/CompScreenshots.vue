<template>
    <div>
        <div class="screenshots-list">
            <div class="screenshot-group" v-for="group in renderScreenshots">
            <div class="title">{{ group.timeId }}</div>
            <div class="grid">
                <div class="screenshot-item" v-for="screenshot in group.screenshots">
                    <img :src="screenshot.path" alt="" class="img">
                    <div class="hover-mask">
                        <span class="name">{{ FormatUtil.formatTimestamp(screenshot.createTime,'YYYY-MM-DD hh:mm A') }}</span>
                    </div>
                    
                </div>
            </div>
        </div>
        </div>
    </div>
</template>
<script setup lang="ts">
import useGameStore from '@renderer/stores/instance';
import { MioRenderer } from '@renderer/type';
import FormatUtil from '@renderer/util/formater';
import { onMounted, ComputedRef, computed, onUnmounted, Ref, ref} from 'vue';

interface ScreenshotInfoRenderGroup {
    timeId:string,
    screenshots:MioRenderer.ScreenshotInfo[]
}

const now = new Date()
const gameStore = useGameStore()
const props = defineProps<{
    path: string,
}>()
const instance: ComputedRef<MioRenderer.InstanceInfo> = computed(() => gameStore.getInstance(props.path) as MioRenderer.InstanceInfo)

const renderScreenshots: Ref<ScreenshotInfoRenderGroup[]> = ref([])


onMounted(async () => {
    let screenshots: MioRenderer.ScreenshotInfo[] = await window.electron.ipcRenderer.invoke("game:readScreenshotsFromDir", instance.value.path)
    const renderFormat:ScreenshotInfoRenderGroup[] = []

    let currentGroup:ScreenshotInfoRenderGroup = {
        timeId:'',
        screenshots:[]
    }
    screenshots = screenshots.sort((a,b)=>b.createTime - a.createTime)
    for(const screenshot of screenshots){
        const timeId = formatTimestamp(screenshot.createTime)

        if(!Boolean(currentGroup.timeId)){
            currentGroup.timeId = timeId
        }

        if(timeId === currentGroup.timeId){
            currentGroup.screenshots.push(screenshot)
        }
        else{
            renderFormat.push(currentGroup)
            currentGroup = {
                timeId:timeId,
                screenshots:[screenshot]
            }
        }
    }
    if(currentGroup.timeId){
        renderFormat.push(currentGroup)
    }

    console.log(renderFormat)
    renderScreenshots .value = renderFormat

})

function formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp);
    const nowTime = now.getTime();
    const diffTime = nowTime - timestamp;
    const isToday = date.getDate() === now.getDate() &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();

    if (isToday) {
        return '今天';
    }

    const yesterday = new Date(nowTime - 24 * 60 * 60 * 1000);
    const isYesterday = date.getDate() === yesterday.getDate() &&
        date.getMonth() === yesterday.getMonth() &&
        date.getFullYear() === yesterday.getFullYear();

    if (isYesterday) {
        return '昨天';
    }

    const dayBeforeYesterday = new Date(nowTime - 2 * 24 * 60 * 60 * 1000);
    const isDayBeforeYesterday = date.getDate() === dayBeforeYesterday.getDate() &&
        date.getMonth() === dayBeforeYesterday.getMonth() &&
        date.getFullYear() === dayBeforeYesterday.getFullYear();

    if (isDayBeforeYesterday) {
        return '前天';
    }

    const daysDiff = Math.floor(diffTime / (24 * 60 * 60 * 1000));
    if (daysDiff > 0 && daysDiff <= 6) {
        return `${daysDiff}天前`;
    }

    const formatNumber = (num: number): string => num.toString().padStart(2, '0');

    if (date.getFullYear() !== now.getFullYear()) {
        return `${date.getFullYear()}年${formatNumber(date.getMonth() + 1)}月${formatNumber(date.getDate())}日`;
    } else {
        return `${formatNumber(date.getMonth() + 1)}月${formatNumber(date.getDate())}日`;
    }
}
</script>
<style scoped>
.screenshots-list{
    width: 100%;
    height: 100%;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}
.screenshot-group{
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    border-bottom: 2px dotted var(--border);
    padding-bottom: 1rem;

    .title{
        font-weight: 500;
        font-size: 1.4rem;
    }

    .grid{
        display: grid;
        grid-template-columns: repeat(3,1fr);
        gap: 1rem;
    }

    .screenshot-item{
        width: 100%;
        height: 100%;
        aspect-ratio: 5/3;
        position: relative;
        overflow: hidden;
        border-radius: var(--br-1);

        .hover-mask{
            position: absolute;
            width: 100%;
            height: 50%;
            left: 0;
            bottom: 0;
            background: linear-gradient(to top,rgba(0, 0, 0, 0.7),transparent);
            display: flex;
            flex-direction: column;
            z-index: 2;
            font-size: 0.8rem;
            justify-content: end;
            box-sizing: border-box;
            padding: 0.3rem;
            opacity: 0;
            transition: .2s;
            color: white;
        }

        .img{
            width: 100%;
            height: 100%;
            object-fit: cover;
            z-index: 1;
            transition: .2s;
        }
    }

    .screenshot-item:hover{
        .hover-mask{
            opacity: 1;
        }
        .img{
            transform: scale(1.08);
        }
    }
}

</style>