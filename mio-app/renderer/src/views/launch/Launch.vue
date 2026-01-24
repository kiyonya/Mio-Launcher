<template>
    <div class="launch" ref="launcherView">

        <div class="pt" style="z-index: 5;">起始页</div>

        <div class="custom-background">
            <!-- <img src="../../assets/d5.jpeg" alt="" class="img" ref="customBackground"> -->
            <div class="mask"></div>
            <div class="mask-top"></div>
        </div>

        <div class="view" ref="displayUI">
            <div class="game">

                <!-- <Nekoplayer class="player"></Nekoplayer> -->

                <div class="instance">
                    <!--  -->
                    <div class="instance-info">
                        <div class="title">
                            <img :src="focusInstance.icon" alt="" class="instance-icon" v-if="focusInstance?.icon">
                            <span>{{ focusInstance?.name }}</span>
                        </div>
                        <div class="detail">
                            <span v-if="focusInstance?.latestRun">最近启动于{{
                                FormatUtil.formatLatestRunTime(focusInstance?.latestRun) }}</span>
                            <span v-if="focusInstance?.playTime">已游玩{{
                                FormatUtil.formatPlayTime(focusInstance?.playTime) }}</span>
                            <span v-else>尚未游玩</span>

                        </div>
                    </div>
                </div>

                <div class="game-actions">
                    <div class="saves" v-if="focusInstance?.saves?.length">
                        <template v-for="save in focusInstance?.saves">
                            <img :src="save.icon" alt="" class="save-icon" v-if="save.icon">
                        </template>
                        <span>{{ focusInstance?.saves.length }}个存档</span>
                    </div>
                    <div class="actions">
                        <button class="action-button label-hover">
                            <Icon icon="material-symbols:folder-open-outline-sharp" />
                            <span class="label">版本</span>
                        </button>
                        <button class="action-button label-hover">
                            <Icon icon="gg:extension" />
                            <span class="label">模组</span>
                        </button>
                        <button class="action-button label-hover">
                            <Icon icon="line-md:image-twotone" />
                            <span class="label">截图</span>
                        </button>
                    </div>
                    <button class="setting action-button">
                        <Icon icon="material-symbols-light:settings" />
                    </button>
                </div>

            </div>
            <div class="panel">
                <div class="account-panel">
                    <img :src="loggedAccount.userHead" alt="" class="user-head" v-if="loggedAccount?.userHead">
                    <div class="profile">
                        <div class="name">{{ loggedAccount?.playerProfile?.name }}</div>
                        <div class="logintype">
                            <Icon icon="mdi:microsoft" />微软登录
                        </div>
                    </div>
                    <Icon icon="icon-park-outline:change" class="change" />
                </div>
                <div class="launch-panel  backdrop-card" @click="launchGame">
                    <span class="title">启动游戏</span>
                    <div class="instance-name">{{ focusInstance?.name }}</div>
                </div>
            </div>
        </div>

    </div>

</template>
<script setup lang="ts">
import { Icon } from '@iconify/vue';
import Nekoplayer from '@renderer/components/addon/Nekoplayer.vue';
import RendererGameManager from '@renderer/ipc/game';
import { useAccountStore } from '@renderer/stores/account';
import useGameStore from '@renderer/stores/instance';
import { InstanceInfo } from '@renderer/type';
import fc from '@renderer/util/formater';
import { computed, ComputedRef, onMounted, onUnmounted, Ref, ref } from 'vue';
const FormatUtil = fc
const gameStore = useGameStore()
const accountStore = useAccountStore()
const focusInstance: ComputedRef<InstanceInfo | null> = computed(() => {
    return gameStore.getFocusedInstance
})
const loggedAccount = computed(() => {
    return accountStore.getLoginedAccount
})

const customBackground: Ref<HTMLImageElement | null> = ref(null)
const launcherView: Ref<HTMLElement | null> = ref(null)


function mouseMoveHandler(e: MouseEvent) {
    const x = (e.clientX / window.innerWidth) - 0.5
    const y = (e.clientY / window.innerHeight) - 0.5

    if (customBackground.value) {
        customBackground.value.style.transition = `transform 0.1s`
        customBackground.value.style.transform = `translate3d(${-x * 15}px, ${-y * 15}px, 0) scale(1.05)`
    }
}

function mouseLeaveHandler() {
    if (customBackground.value) {
        customBackground.value.style.transform = `translate3d(0, 0, 0) scale(1)`
        customBackground.value.style.transition = `transform 1s ease`

    }
}

async function launchGame(){
    if(!focusInstance.value){return}
    const launchResult = await RendererGameManager.quickLaunchGame(focusInstance.value.path)
}

onMounted(() => {
    if (customBackground.value && launcherView.value) {
        launcherView.value.addEventListener('mousemove', mouseMoveHandler)
        launcherView.value.addEventListener('mouseleave', mouseLeaveHandler)
    }
})
onUnmounted(() => {
    if (customBackground.value && launcherView.value) {
        launcherView.value.removeEventListener('mousemove', mouseMoveHandler)
        launcherView.value.removeEventListener('mouseleave', mouseLeaveHandler)
    }
})
</script>
<style scoped>
.custom-background {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1;
    overflow: hidden;

    .img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        position: absolute;
        filter: brightness(1);
        transition: transform 0.1s ease;
    }

    .mask {
        width: 100%;
        height: 80%;
        position: absolute;
        bottom: -3rem;
        left: 0;
        background: linear-gradient(to top, var(--component-darker) 30%, transparent);
        z-index: 2;
        opacity: 0.8;
    }

    .mask-top {
        width: 100%;
        height: 30%;
        position: absolute;
        top: -3rem;
        left: 0;
        background: linear-gradient(to bottom, var(--component-darker) 5%, transparent);
        z-index: 2;

    }
}

.view {
    display: flex;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding-bottom: 0.3rem;
    z-index: 5;
}

.game {
    width: 65%;
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    justify-content: end;

}

.panel {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: end;
    gap: 0.9rem;
}


.instance {
    display: flex;
    flex-direction: row;
    width: 100%;
    gap: 1rem;

    .instance-icon {
        width: 3.2rem;
        aspect-ratio: 1/1;
        flex-shrink: 0;
        border-radius: var(--br-1);
    }

    .instance-info {
        display: flex;
        flex-direction: column;
        flex: 1;


        .title {
            font-size: 3.2rem;
            font-weight: bold;
            display: flex;
            align-items: center;
            gap: 0.7rem;
            flex-wrap: wrap;
        }

        .detail {
            display: flex;
            gap: 1rem;
            color: var(--text-2);
        }
    }
}

.game-actions {
    display: flex;
    flex-direction: row;
    gap: 0.5rem;
    --item-height: 2.6rem;

    .saves {
        height: var(--item-height);
        display: flex;
        flex-direction: row;
        box-sizing: border-box;
        padding: 0 0.8rem;
        align-items: center;
        border-radius: var(--br-2);
        background: var(--component-dark);
        outline: 1px solid var(--border);
        transition: .2s all;

        .save-icon {
            width: 1.8rem;
            aspect-ratio: 1/1;
            margin-left: -20px;
            border-radius: 50%;
            outline: 1.5px solid var(--text-6);
        }

        .save-icon:first-child {
            margin-left: 0;
        }

        span {
            margin-left: 0.5rem;
        }
    }

    .actions {
        height: var(--item-height);
        display: flex;
        flex-direction: row;
        gap: 0.9rem;
        align-items: center;
        background: var(--component-dark);
        outline: 1px solid var(--border);
        box-sizing: border-box;
        padding: 0.3rem 0.5rem;
        border-radius: var(--br-2);
        width: fit-content;

        .label {
            font-size: 0.95rem;
        }
    }

    .action-button {
        background: none;
        border: none;
        color: var(--text-1);
        font-size: 1.8rem;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .action-button:hover {
        background-color: var(--component-dark);
        cursor: pointer;
        border-radius: var(--br-2);
    }

    .setting {
        height: var(--item-height);
        background: var(--accent);
        border-radius: var(--br-2);
        outline: 1px solid var(--border);
        aspect-ratio: 1/1;
    }

    .saves:hover {
        background-color: var(--hover);
        outline: 1px solid var(--accent);
    }

    .label-hover {
        display: flex;
        flex-direction: row;
        width: fit-content;
        overflow: hidden;

        .label {
            width: 0;
            flex-wrap: wrap;
            transition: .3s;
            white-space: nowrap;
            opacity: 0;
        }
    }

    .label-hover:hover {
        background: var(--hover);
        gap: 0.5rem;
        padding: 0 0.5rem;

        .label {
            width: 2rem;
            flex-wrap: wrap;
            opacity: 1;
        }
    }
}

.launch-panel {
    cursor: pointer;
    width: 100%;
    height: 4.5rem;
    background-color: var(--component-dark);
    border-radius: var(--br-2);
    outline: 1px solid var(--border);

    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    .title {
        color: var(--text-3);
    }

    .instance-name {
        font-weight: 500;
        font-size: 1.3rem;
    }
}

.account-panel {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.8rem;
    box-sizing: border-box;
    padding: 0.5rem 0;
    transition: .3s;
    border-radius: var(--br-1);


    .user-head {
        width: 2.8rem;
        aspect-ratio: 1/1;
    }

    .profile {
        display: flex;
        flex-direction: column;

        .name {
            font-size: 1.1rem;
            font-weight: bold;
        }

        .logintype {
            font-size: 0.9rem;
            color: var(--text-2);
            display: flex;
            align-items: center;
        }
    }

    .change {
        margin-left: auto;
        margin-right: 0.5rem;
        font-size: 1.2rem;
        color: var(--text-1);
        cursor: pointer;
    }
}

.account-panel:hover {
    cursor: pointer;
    backdrop-filter: blur(3px);
    background: var(--hover);
    padding: 0.5rem 0.6rem;
}
</style>