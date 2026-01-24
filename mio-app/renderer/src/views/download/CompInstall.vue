<template>
    <div class="version-install">

        <div class="title">版本信息</div>
        <div class="install-basic-info">
            <img src="../../assets/icons/grass.png" alt="" class="icon">
            <input type="text" class="name-input" placeholder="请输入版本名称" v-model="installOptions.instanceName">
            <button class="te-button " style="aspect-ratio: 1/1;" @click="handleNameClear"><Icon icon="f7:clear" /></button>
        </div>

        <div class="title">可安装的加载器</div>
        <div class="loaders">

            <div class="loader" v-for="(v, k,index) in availableLoaders" @click="handleAvailableModloaderClick(k)" :class="{
                'disable': !isModLoaderCompatible(v.incompatible, Object.keys(installOptions.modLoaders) as MioRenderer.ModLoaderTypes[]),
                'selected': Boolean(installOptions.modLoaders[k])
            }" :style="`--delay:${(index+1) / 10}s`">
                <Icon :icon="loaderDisplayMap[k]?.icon || ''" class="icon"></Icon>
                <span class="loader-name">{{ loaderDisplayMap[k]?.name }}</span>

                <span v-if="installOptions.modLoaders[k]" class="select-info">
                    <span>已选择{{ installOptions.modLoaders[k] }}</span>
                    <button @click.stop="handleClearSelect(k)" class="clear te-button">
                        <Icon icon="material-symbols:close" />
                    </button>
                </span>

                <span class="incompatible">不兼容版本</span>

                <span class="count">{{ v.versionList.length }}个可选择</span>
            </div>
        </div>
        <div class="loaders-loading" v-if="!modLoaderLoaded">
            <Icon icon="eos-icons:loading" />
        </div>
    </div>

    <div class="submit">
        <span class="dir">安装在目录 <span class="dir-text">{{ focusMinecraft?.path }}</span></span>
        <button class="submit-btn">安装</button>
    </div>

    <Window :window-icon="'material-symbols:info-outline'" :mask="true"
        :title="'选择' + loaderDisplayMap[modloaderVersionSelectOf]?.name + '版本'" @close="handleVersionSelectWindowClose"
        v-if="modloaderVersionSelectOf" :height="'60%'" :width="'60%'">
        <div class="win-versions">
            <div class="win-v" v-for="version in availableLoaders[modloaderVersionSelectOf].versionList"
                @click="handleVersionSelected(modloaderVersionSelectOf, version.version)">
                <Icon :icon="loaderDisplayMap[modloaderVersionSelectOf]?.icon || ''" class="icon"></Icon>
                <div class="v-info">
                    <div class="v-name">{{ version.version }}</div>
                    <div class="subs">
                        <span>{{ version.mcversion }}</span>
                        <span class="release">{{ version.releaseTime }}</span>
                    </div>

                </div>
            </div>
        </div>
    </Window>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { MioRenderer } from '@renderer/type';
import { Icon } from '@iconify/vue';
import APIModLoader from '@renderer/api/loaders';
import Window from '@renderer/windows/Window.vue';
import useGameStore from '@renderer/stores/instance';
const gameStore = useGameStore()

const focusMinecraft = computed(() => gameStore.getFocusedMinecraftDir)

const props = defineProps<{
    mcversion: string
}>()

interface VersionListItem {
    mcversion: string,
    releaseTime: string,
    version: string
}

interface ModLoaderItem {
    mcversion: string,
    versionList: VersionListItem[],
    incompatible: MioRenderer.ModLoaderTypes[],
    dependencies: MioRenderer.ModLoaderTypes[]
}

interface InstallOptions {
    instanceIcon?: string,
    instanceName: string,
    modLoaders: Record<MioRenderer.ModLoaderTypes, string>,
    mcversion: string
}

const installOptions = ref<InstallOptions>({
    mcversion: props.mcversion,
    modLoaders: {} as Record<MioRenderer.ModLoaderTypes, string>,
    instanceName: ''
})

const modLoaderLoaded = ref<boolean>(false)

const modloaderVersionSelectOf = ref<MioRenderer.ModLoaderTypes | null>(null)

const loaderDisplayMap: Record<MioRenderer.ModLoaderTypes, { name: string, icon?: string }> = {
    forge: {
        name: "Forge",
        icon: "lucide:anvil"
    },
    neoforge: {
        name: "NeoForge",
        icon: "lucide-lab:fox-face-tail"
    },
    fabric: {
        name: "Fabric",
        icon: "file-icons:fabric"
    },
    fabricapi: {
        name: "Fabric API",
        icon: "file-icons:fabric"
    },
    liteloader: {
        name: "LiteLoader",
        icon: "tdesign:chicken"
    },
    optifine: {
        name: "Optifine",
        icon: "token:op"
    },
    quilt: {
        name: "Quilt",
        icon: "bxs:blanket"
    },
    cleanroom: {
        name: "Clean Room",
        icon: "fluent-emoji-high-contrast:cl-button"
    }
}

const availableLoaders = ref<Record<MioRenderer.ModLoaderTypes, ModLoaderItem>>({} as any)

async function loadModloadersOfVersion(version: string): Promise<Record<Partial<MioRenderer.ModLoaderTypes>, ModLoaderItem>> {

    const cache = sessionStorage.getItem(`modloader_cache_${version}`)
    if (cache) {
        return JSON.parse(cache) as any
    }

    const availableModLoaders: Record<MioRenderer.ModLoaderTypes, ModLoaderItem> = {} as Record<MioRenderer.ModLoaderTypes, ModLoaderItem>;

    const getForgePromise = new Promise<void>((resolve, reject) => {
        APIModLoader.getForgeOfVersion(version).then(data => {
            if (data.length) {

                availableModLoaders['forge'] = {
                    mcversion: version,
                    versionList: data.map(i => ({ version: i.version, mcversion: i.mcversion, releaseTime: i.modified })),
                    incompatible: ['fabric', 'quilt', 'fabricapi', 'liteloader', 'neoforge', 'cleanroom'],
                    dependencies: []
                }

            }
            resolve()
        }).catch(reject)
    })

    const getNeoforgePromise = new Promise<void>((resolve, reject) => {
        APIModLoader.getNeoforgeOfVersion(version).then(data => {
            if (data.length) {
                availableModLoaders['neoforge'] = {
                    mcversion: version,
                    versionList: data.map(i => ({ mcversion: i.mcversion, version: i.version, releaseTime: '' })),
                    incompatible: ['forge', 'fabric', 'cleanroom', 'quilt'],
                    dependencies: []
                }
            }
            resolve()
        }).catch(reject)
    })

    const getFabricPromise = new Promise<void>((resolve, reject) => {
        APIModLoader.getFabricOfVersion(version).then(data => {
            if (data.length) {
                availableModLoaders['fabric'] = {
                    mcversion: version,
                    versionList: data.map(i => ({
                        mcversion: version,
                        releaseTime: '',
                        version: i.loader.version
                    })),
                    incompatible: ['forge', 'neoforge', 'liteloader', 'optifine', 'cleanroom', 'quilt'],
                    dependencies: []
                }
            }
            resolve()
        }).catch(reject)
    })

    const getFabricAPIPromise = new Promise<void>((resolve, reject) => {
        APIModLoader.getFabricAPIOfVersion(version).then(data => {
            if (data.length) {
                availableModLoaders['fabricapi'] = {
                    mcversion: version,
                    versionList: data.map(i => ({
                        mcversion: version,
                        version: i.version_number,
                        releaseTime: i.date_published
                    })),
                    incompatible: ['forge', 'neoforge', 'quilt', 'liteloader', 'cleanroom'],
                    dependencies: ['fabric']
                }
            }
            resolve()
        }).catch(reject)
    })

    try {
        await Promise.allSettled([getForgePromise, getNeoforgePromise, getFabricPromise, getFabricAPIPromise])
    } catch (error) {
        console.log(error)
    }

    sessionStorage.setItem(`modloader_cache_${version}`, JSON.stringify(availableModLoaders))
    return availableModLoaders
}


function handleAvailableModloaderClick(modloaderId: MioRenderer.ModLoaderTypes) {
    modloaderVersionSelectOf.value = modloaderId
}

function handleVersionSelectWindowClose() {
    modloaderVersionSelectOf.value = null
}

function updateInstanceName() {
    let nameArray: string[] = []
    for (const [loader, version] of Object.entries(installOptions.value.modLoaders)) {
        nameArray.push(`${loader}-${version}`)
    }
    installOptions.value.instanceName = nameArray.join('_')
}

function handleVersionSelected(modloader: MioRenderer.ModLoaderTypes, version: string) {
    installOptions.value.modLoaders[modloader] = version
    modloaderVersionSelectOf.value = null
    updateInstanceName()
}

function isModLoaderCompatible(incompatible: MioRenderer.ModLoaderTypes[], currentSelected: MioRenderer.ModLoaderTypes[]): boolean {
    for (const c of currentSelected) {
        if (incompatible.includes(c)) {
            return false
        }
    }
    return true
}

function handleClearSelect(modloader: MioRenderer.ModLoaderTypes) {
    if (installOptions.value.modLoaders[modloader]) {
        delete installOptions.value.modLoaders[modloader]
        for (const [loader, value] of Object.entries(availableLoaders.value)) {
            if (value.dependencies.includes(modloader) && installOptions.value.modLoaders[loader]) {
                delete installOptions.value.modLoaders[loader]
            }
        }
    }
}

function handleNameClear(){
    installOptions.value.instanceName = ''
}

onMounted(async () => {
    modLoaderLoaded.value = false
    const loaders = await loadModloadersOfVersion(props.mcversion)
    availableLoaders.value = loaders
    modLoaderLoaded.value = true
})
</script>
<style scoped>

.submit{
    display: flex;
    width: 100%;
    height: 2.2rem;
    border-top: 1px solid var(--border);
    padding-top: 0.5rem;
    align-items: center;

    .dir{
        color: var(--text-3);
    }

    .dir-text:hover{
        cursor: pointer;
        text-decoration: underline;
    }

    .submit-btn{
        margin-left: auto;
        height: 100%;
        padding: 0 1.5rem;
        background: var(--accent);
        color: var(--text-1);
        border: none;
        border-radius: var(--br-2);
        cursor: pointer;
        font-size: 1rem;
    }
}


.version-install {
    display: flex;
    flex-direction: column;
    width: 100%;
    flex: 1;
    padding-top: 1rem;
    box-sizing: border-box;
    gap: 1rem;
}

.title {
    font-size: 1.1rem;
    margin-bottom: -0.5rem;
    color: var(--text-2);
}

.install-basic-info {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.5rem;
    width: 100%;

    .icon {
        width: 2.7rem;
        aspect-ratio: 1/1;
    }

    .name-input {
        font-size: 1rem;
        height: fit-content;
        background: var(--component);
        outline: none;
        border: 1px solid var(--border);
        color: var(--text);
        box-sizing: border-box;
        padding: 0.3rem 0.5rem;
        flex: 1;
        border-radius: var(--br-1);
        font-weight: 500;
    }
}

@keyframes loader-enter{
    from{
        opacity: 0;
        transform: translateY(-10px);
    }
    to{
        opacity: 1;
    }
}

.loaders {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;

    .loader {
        display: flex;
        width: 100%;
        align-items: center;
        height: 3rem;
        background: var(--component);
        box-sizing: border-box;
        padding: 0.3rem 0.6rem;
        cursor: pointer;
        border-radius: var(--br-1);
        transition: .1s;
        gap: 0.5rem;
        position: relative;
        animation: loader-enter .1s forwards;
        animation-delay:var(--delay,0) ;
        opacity: 0;

        .loader-name {
            font-size: 1rem;
        }

        .count {
            margin-left: auto;
            color: var(--text-3);
            font-size: 0.85rem;
        }

        .icon {
            font-size: 1.6rem;
        }

        .incompatible {
            display: none;
            position: absolute;
            left: 40%;
        }

        .select-info {
            display: flex;
            flex-direction: row;
            align-items: center;
            position: absolute;
            left: 40%;
            gap: 0.4rem;

            .clear {
                aspect-ratio: 1/1;
            }
        }
    }

    .loader:hover {
        background: var(--hover);
    }

    .loader:active {
        transform: scale(0.99);
    }
}

.loaders-loading{
    width: 100%;
    height: 10rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 3rem;
}

.win-versions {
    display: flex;
    flex-direction: column;
}

.win-v {
    display: flex;
    flex-direction: row;

    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.6rem;
    cursor: pointer;
    border-radius: var(--br-1);

    .icon {
        font-size: 1.5rem;
    }

    .v-info {
        display: flex;
        flex-direction: column;

        .v-name {
            font-size: 1rem;
            font-weight: 500;
        }

        .subs {
            display: flex;
            gap: 1rem;
            color: var(--text-3);
            font-size: 0.9rem;
            align-items: center;

            .release {
                font-style: italic;
            }
        }
    }
}

.win-v:hover {
    background: var(--hover);
}

.disable {
    filter: brightness(0.5);
    pointer-events: none;

    .incompatible {
        display: block !important;
    }
}

.selected {
    border-left: 4px solid var(--accent);
    pointer-events: none;
    border-radius: 0 var(--br-1) var(--br-1) 0 !important;

    .clear {
        pointer-events: all;
    }
}
</style>