
import { InstanceInfo } from "@renderer/type";
import { defineStore } from "pinia";

type SessionID = string
export interface LaunchingTask {
    sessionId:SessionID,
    instance:InstanceInfo,
    progress:Record<string,number>,
    speed:Record<string,number>,
    totalSpeed?:number,
    totalProgress?:number,
    activeStep?:string,
}

export interface TaskStoreState {
    launchingTask:Map<SessionID,LaunchingTask>
}

const useTaskStore = defineStore('task',{
    state:():TaskStoreState=>({
        launchingTask:new Map<SessionID,LaunchingTask>()
    }),
    
    actions:{
        openLaunchingTask(sessionId:SessionID,instance:InstanceInfo){
            if(!this.launchingTask.has(sessionId)){
                this.launchingTask.set(sessionId,{
                    sessionId,
                    instance,
                    progress:{},
                    speed:{}
                })
            }
        },
        closeLaunchingTask(sessionId:SessionID){
            this.launchingTask.delete(sessionId)
        },
        updateLaunchingTaskProgress(sessionId:SessionID,progress:Record<string,number>){
            const task = this.launchingTask.get(sessionId)
            if(task){
                task.progress = progress
                // calculate total progress
                const total = Object.values(progress).reduce((a,b)=>a+b,0)
                task.totalProgress = total / Object.keys(progress).length
                const activeStep = Object.keys(progress).find(key=>progress[key]<100)
                task.activeStep = activeStep
            }
        },
        updateLaunchingTaskSpeed(sessionId:SessionID,speed:Record<string,number>){  
            const task = this.launchingTask.get(sessionId)
            if(task){
                task.speed = speed
                // calculate total speed
                const total = Object.values(speed).reduce((a,b)=>a+b,0)
                task.totalSpeed = total
            }
        }
    }
})

export default useTaskStore