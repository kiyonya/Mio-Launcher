import { App, createApp } from "vue";
import ContextMenu from "./ContextMenu.vue";
interface ContextMenuItems {
    label: string,
    icon?: string,
    overTip?: string
    onClick: () => void
    disabled?: boolean
}
interface ContextMenuCreateOptions {
    x: number,
    y: number,
    items: ContextMenuItems[]
}
export function showContextMenu(options: ContextMenuCreateOptions, onMounted?: (app: App<Element>) => void, onUnmounted?: () => void): void {
    const mountEl = document.createElement('div')
    document.body.appendChild(mountEl)
    const menu = createApp(ContextMenu, {
        ...options
    })
    const handleContextMenu = (e: MouseEvent) => {
        e.preventDefault()
        menu.unmount()
        mountEl.remove()
        document.removeEventListener('contextmenu', handleContextMenu, true)
        document.removeEventListener('click', handleClick, true)
        if (onUnmounted) { onUnmounted() }
    }
    const handleClick = () => {
        menu.unmount()
        mountEl.remove()
        document.removeEventListener('click', handleClick, true)
        document.removeEventListener('contextmenu', handleContextMenu, true)
        if (onUnmounted) { onUnmounted() }
    }
    menu.mount(mountEl)
    document.addEventListener('contextmenu', handleContextMenu, true)
    document.addEventListener('click', handleClick, true)
    if (onMounted) {
        onMounted(menu)
    }
}