<template>
    <Transition :name="transitionName" >
    <div class="game" v-if="view === 'list'">
        <div class="head list-head">
            <div class="cates">
                <button v-for="(value, key) in displayCates" @click="handleCateClick(key)" class="cate"
                    :class="{ 'cate-selected': displayVersionCate === key }">{{ value }}</button>
            </div>
            <input type="text" class="search" placeholder="搜索版本" v-model="searchVersion">
        </div>
        <div class="version-list">
            <div class="version" v-for="(item,index) in displayVersions" @click="handleVersionClick(item.id)" >
                <img src="../../assets/icons/grass.png" alt="" class="icon">
                <div class="version-info">
                    <div class="name">{{ item.id }}</div>
                    <div class="version-detail">
                        <span>{{ item.type }}</span>
                        <span>{{ item.releaseTime }}</span>
                    </div>
                </div>
                <a :href="`https://zh.minecraft.wiki/w/Java%E7%89%88${item.id}?variant=zh-cn`" target="_blank"
                    rel="noopener noreferrer" class="wiki">
                    <Icon icon="mdi:wikipedia" />
                </a>
            </div>
        </div>
    </div>
    </Transition>

    <Transition :name="transitionName" >
    <div class="game" v-if="view === 'install'">
        <div class="head" style="justify-content: left;">
            <button class="te-button" style="aspect-ratio: 1/1;" @click="handleInstallBackClick">
                <Icon icon="icon-park-outline:left" style="font-size: 1.2rem;" />
            </button>
            <span style="font-size: 1.2rem;">安装实例 {{ selectedVersionId }}</span>
        </div>
        <CompInstall v-if="selectedVersionId" :mcversion="selectedVersionId" :key="selectedVersionId"></CompInstall>
    </div>
    </Transition>

</template>
<script setup lang="ts">
import { getVersionManifest } from '@renderer/api/mojang';
import { MioRenderer } from '@renderer/type';
import { ref, onMounted, computed } from 'vue';
import { Icon } from '@iconify/vue';
import CompInstall from './CompInstall.vue';

type VersionRenderTypes = 'release' | 'legacy' | 'snapshot'

const displayCates: Record<VersionRenderTypes, string> = {
    'release': "正式版",
    'snapshot': "快照版",
    'legacy': "远古版"
}
const transitionName = ref('slide-left');
const view = ref<'list' | 'install'>('list')
const selectedVersionId = ref<string>()
//uix
const displayVersionCate = ref<VersionRenderTypes>('release')
const searchVersion = ref<string>('')
const versionManifestWithCates = ref<Record<string, MioRenderer.MojangVersionIndex[]>>({})

const displayVersions = computed(() => {
    const versions = versionManifestWithCates.value[displayVersionCate.value]
    if (searchVersion.value) {
        return versions.filter(i => i.id.includes(searchVersion.value))
    }
    else {
        return versions
    }
})

onMounted(async () => {
    const versions = await getVersionManifest()
    const versionCates: Record<VersionRenderTypes, MioRenderer.MojangVersionIndex[]> = {
        release: [],
        snapshot: [],
        legacy: []
    }

    for (const version of versions.versions) {
        switch (version.type) {
            case 'release':
                versionCates.release.push(version)
                break
            case 'snapshot':
                versionCates.snapshot.push(version)
                break
            case 'old_alpha':
                versionCates.legacy.push(version)
                break
            case 'old_beta':
                versionCates.legacy.push(version)
                break
        }
    }
    versionManifestWithCates.value = versionCates
})



function handleCateClick(cateId: VersionRenderTypes) {
    displayVersionCate.value = cateId
    searchVersion.value = ''
}

function handleVersionClick(id: string) {
    if (selectedVersionId.value !== id) {
        selectedVersionId.value = id
        view.value = 'install'
        transitionName.value = 'slide-left';
    }
}

function handleInstallBackClick() {
    selectedVersionId.value = ''
    view.value = 'list'
      transitionName.value = 'slide-right';
}
</script>
<style scoped>
.game {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    position: relative;

}

.head {
    height: 2rem;
    width: 100%;
    gap: 0.3rem;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;

    border-bottom: 1px solid var(--border);
    padding-bottom: 0.5rem;


    .cates {
        display: flex;
        flex-direction: row;
        gap: 0.3rem;

        .cate {
            background: none;
            border: none;
            color: var(--text-1);
            cursor: pointer;
            box-sizing: border-box;
            padding: 0.2rem 0.5rem;
            font-size: 0.95rem;
            transition: background;
            border-radius: var(--br-1) var(--br-1) 0 0 ;
        }

        .cate:hover {
            background: var(--hover);
        }

        .cate-selected {
            border-bottom: 2.5px solid var(--accent);
            pointer-events: none;
        }
    }

    .search {
        background: var(--component);
        outline: none;
        border: none;
        box-sizing: border-box;
        padding: 0.3rem 0.5rem;
        font-size: 1rem;
        color: var(--text-1);
        border-radius: var(--br-1);
    }
}

.version-list {
    flex: 1;
    overflow: auto;
    margin-top: 0.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
}
@keyframes version-enter {
    from{
        opacity: 0;
    }
}
.version {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    box-sizing: border-box;
    padding: 0.2rem 0.4rem;
    border-radius: var(--br-1);
    transition:  .2s;
    cursor: pointer;
    will-change: background;


    .icon {
        width: 2.8rem;
        height: 2.8rem;
        border-radius: var(--br-1);
    }

    .version-info {
        display: flex;
        flex-direction: column;

        .name {
            font-size: 1.1rem;
            font-weight: 500;
        }

        .version-detail {
            display: flex;
            gap: 1rem;
            color: var(--text-3);
            font-size: 0.9rem;
            align-items: center;
        }
    }

    .wiki {
        margin-left: auto;
        margin-right: 0.5rem;
        font-size: 1.5rem;
        color: var(--text-1);
        text-decoration: none;
    }
}

.version:hover {
    background: var(--hover);
    border-left: 3px solid var(--accent);
    border-radius: 0 var(--br-1) var(--br-1) 0;
}
</style>
<style scoped>
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
  width: 100%;
  position: absolute;
  .version-list{
     overflow: hidden !important;
  }
}
.slide-left-enter-from {
  transform: translateX(100%);
  opacity: 0.5;
}
.slide-left-enter-to {
  transform: translateX(0);
  opacity: 1;
}
.slide-left-leave-from {
  transform: translateX(0);
  opacity: 1;
}
.slide-left-leave-to {
  transform: translateX(-100%);
  opacity: 0.5;
}
.slide-right-enter-from {
  transform: translateX(-100%);
  opacity: 0.5;
}
.slide-right-enter-to {
  transform: translateX(0);
  opacity: 1;
}
.slide-right-leave-from {
  transform: translateX(0);
  opacity: 1;
}
.slide-right-leave-to {
  transform: translateX(100%);
  opacity: 0.5;
}

</style>