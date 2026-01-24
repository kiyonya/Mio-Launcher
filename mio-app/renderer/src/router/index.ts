import { createRouter, createWebHistory, type Router } from 'vue-router'

const router:Router = createRouter({
  history: createWebHistory('/'),
  routes: [
    {
      name: 'Launch',
      path: '/',
      component: () => import('../views/launch/Launch.vue')
    },
    {
      name:'Library',
      path:'/library',
      component: () => import('../views/library/Library.vue'),
      
    },
    {
      name:"Download",
      path:"/download",
      component:()=>import('../views/download/Download.vue'),
    }
  ]
})

export default router