<template>
    <Frame></Frame>
    <SideNavigator></SideNavigator>
    
    <RouterView class="page"></RouterView>
    <!-- <Window :mask="true" :title="'示例窗口'" :window-icon="'material-symbols:settings'" :movable="false">
        <span>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Natus praesentium nulla reiciendis nobis fugiat corporis, perspiciatis reprehenderit voluptatum repellendus quaerat saepe ex recusandae adipisci, fugit, cumque doloribus inventore exercitationem numquam!</span>
    </Window> -->
</template>
<script setup lang="ts">
import SideNavigator from './components/SideNavigator.vue';
import Frame from './components/Frame.vue';
import Window from './windows/Window.vue';
import Nekoplayer from './components/addon/Nekoplayer.vue';
import MinecraftList from './windows/MinecraftList.vue';

</script>
<style></style>
