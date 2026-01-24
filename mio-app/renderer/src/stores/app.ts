import { defineStore } from "pinia";

const useAppStore = defineStore('app',{
    state:()=>({
        openSideInstanceSelector:false
    }),
    actions:{
        doOpenSideInstanceSelector(open?:boolean){
            this.openSideInstanceSelector = open === undefined ? !this.openSideInstanceSelector : open
        }
    }
})

export default useAppStore