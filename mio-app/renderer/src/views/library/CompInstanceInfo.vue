<template>
    <div class="instance-info">

        <div class="instance">
            <img :src="instance.icon" alt="" v-if="instance.icon" class="icon">
            <div class="basic">
                <div class="name">{{ instance.name }}</div>
                <span class="info">
                    <span>游戏版本{{ instance.version }}</span>
                    <span>安装模组{{ instance.modsCount }}个</span>
                </span>
            </div>
            <button class="pin te-button"><Icon icon="tabler:pin-filled" /></button>
            <button class="launch-button te-button"><Icon icon="mdi:play" />启动</button>
        </div>


        <div class="group">
            <div class="group-title">概览</div>
            <div class="overview">
                <div class="instance-loader">
                    <div class="instance-version data">
                        <Icon icon="mynaui:git-circle-solid" />
                        <div class="info">
                            <div class="cate-title">游戏版本</div>
                            <span class="cate-ctx">{{ instance.version }}</span>
                        </div>
                    </div>
                    <!-- clarity:blocks-group-solid -->
                    <div class="instance-version data"
                        v-if="instance.modLoader && Object.keys(instance.modLoader).length">
                        <Icon icon="mdi:anvil" />
                        <div class="info">
                            <div class="cate-title">加载器</div>
                            <span class="cate-ctx"><span v-for="(version, loader) in instance.modLoader">{{ loader }}-{{
                                version }}</span></span>
                        </div>
                    </div>
                    <div class="instance-version data" v-if="instance.modsCount">
                        <Icon icon="clarity:blocks-group-solid" />
                        <div class="info">
                            <div class="cate-title">装载模组</div>
                            <span class="cate-ctx">{{ instance.modsCount }}个</span>
                        </div>
                    </div>
                </div>
                <div class="moment-title">
                    <Icon icon="material-symbols:photo-library-outline-rounded" /><span>瞬间</span>
                    <span style="margin-left: auto;font-size: 0.85rem;color: var(--text-3);">{{
                        instance.screenshotsCount }}张</span>
                </div>
                <div class="moments">
                    <img :src="instance.moments[0]" alt="" class="moment-picture" v-if="instance.moments[0]">
                    <div v-else class="no-moment">
                        <div class="dash">
                            <Icon icon="material-symbols:image-aspect-ratio-outline-sharp" class="icon" />
                            <span>没有记录瞬间</span>
                        </div>

                    </div>
                </div>
                <div class="save-title">
                    <Icon icon="material-symbols:archive-outline" /><span>游戏存档</span>
                    <span style="margin-left: auto;font-size: 0.85rem;color: var(--text-3);">{{ instance.saves.length
                    }}个</span>
                </div>
                <div class="save" v-for="save in instance.saves.slice(0, 3)">
                    <img :src="save.icon" alt="" class="save-icon" v-if="save.icon">
                    <div class="save-info">
                        <div class="save-name">{{ save.name }}</div>
                        <span class="latest-play">{{ FormatUtil.formatLatestRunTime(save.latestPlay) }}</span>
                    </div>
                </div>
            </div>
        </div>
        <div class="group">
            <div class="group-title">快捷方式</div>
            <span class="group-tip">点击后自动跳转到对应文件夹</span>
            <div class="shotcuts">
                <button @click.stop="openPath(instance.pathes.version)" v-if="instance.pathes.version">版本文件夹</button>
                <button @click.stop="openPath(instance.pathes.mods)" v-if="instance.pathes.mods">模组文件夹</button>
                <button @click.stop="openPath(instance.pathes.saves)" v-if="instance.pathes.saves">存档文件夹</button>
                <button @click.stop="openPath(instance.pathes.screenshots)"
                    v-if="instance.pathes.screenshots">截图文件夹</button>
            </div>
        </div>
        <div class="group">
            <div class="group-title">操作</div>
            <div class="operations">
                <div class="operation">
                    <div class="notice">
                        <div class="main">文件检查</div>
                        <span class="tip">检查游戏文件完整性，并修复缺失的文件</span>
                    </div>
                </div>

                <div class="operation">
                    <div class="notice">
                        <div class="main">创建版本备份</div>
                        <span class="tip">备份整个版本，您可以在需要的时候还原</span>
                    </div>
                </div>

                <div class="operation">
                    <div class="notice">
                        <div class="main">导出启动脚本</div>
                        <span class="tip">导出适用于Windows和Linux平台上可执行的Shell</span>
                    </div>
                </div>

                <div class="operation">
                    <div class="notice">
                        <div class="main warn">删除版本</div>
                        <span class="tip">删除当前实例！请确保你知道你在做什么</span>
                    </div>
                </div>

            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
import { Icon } from '@iconify/vue';
import useGameStore from '@renderer/stores/instance';
import { InstanceInfo } from '@renderer/type';
import FormatUtil from '@renderer/util/formater';
import { computed, ComputedRef, onMounted } from 'vue';
const gameStore = useGameStore()
const props = defineProps<{
    path: string,
}>()
const instance: ComputedRef<InstanceInfo> = computed(() => gameStore.getInstance(props.path) as InstanceInfo)
onMounted(() => {
    console.log(instance.value)
})

async function openPath(path?: string) {
    if (!path) { return }
    await window.electron.ipcRenderer.invoke('sys:openPath', path)
}
</script>
<style scoped>
.instance{
    display: flex;
    align-items: center;
    gap:0.5rem;

    .icon{
        width: 2.8rem;
        height: 2.8rem;
        border-radius: var(--br-1);
        object-fit: cover;
    }

    .basic{
        display: flex;
        flex-direction: column;
        justify-content: center;
        flex-grow: 1;

        .name{
            font-size: 1.4rem;
            font-weight: bold;
        }

        .info{
            color: var(--text-3);
            font-size: 0.85rem;
            display: flex;
            gap: 0.6rem;
        }
    }

    button{
        padding: 0.2rem 0.3rem;
        font-size: 1.2rem;
        height: 2rem;
        width: 2rem;
        background: var(--component);
    }

    .launch-button{
        width: fit-content;
        background: var(--accent);
    }
}
</style>
<style scoped>
.instance-info {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
    overflow-y: auto;
}

.group {
    width: 100%;
    height: fit-content;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    .group-title {
        font-size: 1.2rem;
        font-weight: 500;
        width: 100%;
        height: fit-content;
    }

    .group-tip {
        font-size: 0.85rem;
        color: var(--text-3);
        margin-top: -0.5rem;
    }
}

.overview {
    width: 100%;
    height: 15rem;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: 3.1rem 1.5rem repeat(3, 1fr);
    gap: 0.6rem;

    .instance-loader {
        --item-gap: 1.5rem;
        background-color: var(--component);
        grid-column-start: 1;
        grid-column-end: 3;
        display: flex;
        align-items: center;
        box-sizing: border-box;
        padding: 0rem 0.5rem;
        flex-shrink: 0;
        gap: calc(var(--item-gap) / 2);


        .data {
            width: fit-content;
            display: flex;
            flex-direction: row;
            align-items: center;
            font-size: 1.8rem;
            gap: 0.3rem;

            .info {
                display: flex;
                flex-direction: column;

                .cate-title {
                    font-size: 0.8rem;
                    color: var(--text-3);
                }

                .cate-ctx {
                    font-size: 1rem;
                    font-weight: bold;
                    color: var(--text-1);
                }
            }
        }

        .data {
            padding-right: calc(var(--item-gap) / 2);
            border-right: 1.5px solid var(--border);
        }

        .data:last-child {
            border: none;
        }
    }

    .moments {
        grid-column-start: 1;
        grid-row-start: 3;
        grid-row-end: 6;
        width: 100%;
        height: 100%;
        overflow: hidden;

        .moment-picture {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: var(--br-1);
            transition: .2s;
        }

        .no-moment {
            width: 100%;
            height: 100%;
            background-color: var(--component);
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: var(--br-1);
            color: var(--text-2);
            position: relative;
            box-sizing: border-box;
            padding: 0.5rem;

            .dash {
                width: 100%;
                height: 100%;
                border: 1.2px dashed var(--text-6);
                display: flex;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
            }

            .icon {
                font-size: 2.5rem;
            }
        }
    }

    .moments:hover {
        .moment-picture {
            transform: scale(1.2);
        }
    }


    .moment-title {
        grid-column-start: 1;
        grid-row-start: 2;
        grid-row-end: 2;
        display: flex;
        align-items: center;
    }

    .save-title {
        grid-column-start: 2;
        grid-row-start: 2;
        grid-row-end: 2;
    }

    .moment-title,
    .save-title {
        display: flex;
        align-items: center;
        gap: 0.2rem;
    }

    .save {
        display: flex;
        flex-direction: row;
        align-items: center;
        background-color: var(--component);
        box-sizing: border-box;
        padding: 0.2rem 0.4rem;
        gap: 0.5rem;
        border-radius: var(--br-1);

        .save-icon {
            width: 2rem;
            aspect-ratio: 1/1;
        }

        .save-name {
            font-size: 1rem;
            font-weight: bold;
        }

        .save-info {
            display: flex;
            flex-direction: column;
        }

        .latest-play {
            color: var(--text-3);
            font-size: 0.85rem;
        }
    }
}

.shotcuts {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;

    button {
        background: var(--component);
        color: var(--text-2);
        border: none;
        font-size: 1rem;
        font-weight: 500;
        box-sizing: border-box;
        padding: 0.3rem 0.6rem;
        border-radius: var(--br-1);
    }

    button:hover {
        color: var(--text);
        background-color: var(--hover);
    }
}

.operations {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    .operation {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        box-sizing: border-box;
        padding: 0.4rem 0.5rem;
        background-color: var(--component);
        cursor: pointer;
        border-radius: var(--br-1);
        transition: .2s;

        .notice {
            display: flex;
            flex-direction: column;

            .main {
                font-size: 1.05rem;
                font-weight: 500;
            }

            .tip {
                font-size: 0.85rem;
                color: var(--text-3);
            }

            .warn{
                color:rgb(255, 93, 93) !important;
            }
        }

        button {
            height: fit-content;
            flex-shrink: 0;
            background: var(--component);
            color: var(--text);
            border: none;
            font-size: 1rem;
            font-weight: 500;
            box-sizing: border-box;
            padding: 0.2rem 0.7rem;
            border-radius: var(--br-1);
        }
    }

    .operation:hover {
        background-color: var(--hover);
    }

    .operation:active{
        transform: scale(0.992);
    }
}
</style>
