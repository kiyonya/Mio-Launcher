<template>
    <canvas class="gameView" ref="gameCanvas"></canvas>
</template>
<script lang="ts" setup>
import { onMounted, ref } from 'vue';
const gameCanvas = ref(null)


abstract class Entity {
    public x: number;
    public y: number;
    public vx: number;
    public vy: number;
    public ax: number;
    public ay: number;
    public g: number;

    constructor(x: number, y: number, vx: number = 0, vy: number = 0, ax: number = 0, ay: number = 0, g: number = 0) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.ax = ax;
        this.ay = ay;
        this.g = g;
    }
    public update(): void {
        this.vx += this.ax;
        this.vy += this.ay;
        this.vy += this.g;
        this.x += this.vx;
        this.y += this.vy;
    }
}

class Player extends Entity {

    public health:number = 10
    public width:number
    public height:number
    public ctx:CanvasRenderingContext2D

    constructor(ctx:CanvasRenderingContext2D,x:number,y:number,width:number,height:number){
        super(x,y,0,0,0,0,-1)
        this.width = width
        this.height = height
        this.ctx = ctx
    }

    public jump(){
        this.vy = 1
    }

    public draw(){
        this.update()
        this.ctx.fillRect(this.x,this.y,this.width,this.height)
    }
}



class CreeperGame {
    public canvas:HTMLCanvasElement
    public ctx:CanvasRenderingContext2D
    public width:number
    public height:number
    public player:Player | null = null

    constructor(canvas:HTMLCanvasElement){
        this.canvas = canvas
        this.ctx = this.canvas.getContext('2d') as CanvasRenderingContext2D
        this.width = canvas.width
        this.height = canvas.height
        console.log(this.width,this.height)
    }

    public X(){
        
    }

    public startGame(){
        this.startEventListen()
        this.player = new Player(this.ctx,0,0,10,18)
        this.mainLoop()
    }
    public endGame(){
        document.removeEventListener('keydown',this.onKeyDown.bind(this))
    }
    public mainLoop(){
        
     

        requestAnimationFrame(this.mainLoop.bind(this))
    }
    private jump(){
        console.log("跳跃")
        this.player?.jump()
    }
    protected startEventListen(){
        document.addEventListener('keydown',this.onKeyDown.bind(this))
    }
    protected onKeyDown(event){
        if(event.key === 'w' || event.key === ' '){
            this.jump()
        }
    }
    
}

onMounted(()=>{
    if(gameCanvas.value){
        const game = new CreeperGame(gameCanvas.value)
        game.startGame()
    }
})

</script>
<style scoped> 
    .gameView{
        width: 100%;
        height: 10rem;
        background: red;
    }
</style>