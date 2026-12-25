<script setup lang="ts">
import {computed,onMounted,onUnmounted,reactive,ref} from 'vue'
import {fresh,build,tick,towns,routes} from './sim'
import {launch} from './map'
const key='iron-valley:1'
const state=reactive(fresh()),speed=ref(1),selected=ref(0),saved=ref(true)
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{saved.value=false}
const money=(x:number)=>'$'+x.toLocaleString('en-US')
const route=computed(()=>routes[selected.value])
const active=(id:number)=>state.lines.some(l=>l.id===id)
const won=computed(()=>state.lines.length===routes.length)
function save(){
  try{localStorage.setItem(key,JSON.stringify(state));saved.value=true}catch{saved.value=false}
}
function buy(){if(build(state,selected.value)) save()}
function reset(){
  if(confirm('Start over and replace your local railway?')){
    Object.assign(state,fresh());selected.value=0;speed.value=1;save()
  }
}
let game:ReturnType<typeof launch>, timer:number, clock:number
onMounted(()=>{
 game=launch(state,()=>selected.value,i=>selected.value=i)
 let last=performance.now()
 clock=window.setInterval(()=>{
   const now=performance.now(),dt=Math.min(1,(now-last)/1000)
   last=now
   if(speed.value && state.lines.length && !document.hidden)tick(state,dt*speed.value)
 },40)
 timer=window.setInterval(save,2000)
 window.addEventListener('pagehide',save)
})
onUnmounted(()=>{game.destroy(true);clearInterval(timer);clearInterval(clock);window.removeEventListener('pagehide',save)})
</script>

<template>
<header><div><small>EST. 1872 &nbsp; ◆ &nbsp; FREIGHT DIVISION</small><h1>Iron Valley Railway</h1></div>
<div><small>Treasury</small><strong>{{money(state.cash)}}</strong></div>
<div><small>Freight income</small><strong>{{money(state.earned)}}</strong></div>
<div><small>Loads</small><strong>{{state.loads}}</strong></div></header>
<main>
<section>
<div class="bar"><b>Valley survey</b><div><button v-for="v in [0,1,2,5]" :class="{on:speed===v}" @click="speed=v">{{v?v+'×':'Pause'}}</button></div></div>
<div id="map"></div>
<div class="legend"><span>┄ Proposed</span><span>═ Operating</span><span>{{state.lines.length}} / 7 lines open</span></div>
<p>{{won?'All seven lines are running. You’ve united the valley!':'Open all seven freight lines. Choose a dotted route on the map or in the list. Each purchase includes a steam engine.'}}</p>
</section>
<aside>
<small>Construction office</small>
<h2>Freight lines</h2>
<button v-for="(r,i) in routes" class="row" :class="{chosen:i===selected}" @click="selected=i"><span>{{towns[r.a].name}} → {{towns[r.b].name}}</span><b>{{active(i)?'Open':money(r.cost)}}</b></button>
<article>
<b>{{towns[route.a].cargo}} service</b>
<p>{{money(route.pay)}} net per delivery<br>Round trip in {{route.duration*2}} seconds at 1×</p>
<button class="buy" :disabled="active(selected)||state.cash<route.cost" @click="buy">{{active(selected)?'In service':state.cash<route.cost?'Need '+money(route.cost-state.cash)+' more':'Build line · '+money(route.cost)}}</button>
</article>
</aside>
</main>
<footer>{{saved?'Autosaves in this browser':'Storage unavailable · progress is temporary'}}<button @click="reset">New game</button></footer>
</template>
<style>
*{box-sizing:border-box}
body{background:#eee7d4;color:#223d35;font:15px Arial,sans-serif}
header,main,footer{padding:20px max(4vw, (100vw - 1320px)/2);display:flex;align-items:center;gap:4vw}
header{background:#163b32;color:#fff4ce;border-bottom:5px solid #bd8a43}
header div:first-child,.bar b{margin-right:auto}
h1,h2,strong,.bar b,article b{font-family:Georgia,serif}
h1,h2{margin:5px 0 12px}h1{margin-bottom:0;font-size:clamp(24px,3vw,42px)}
small{font:bold 11px monospace;text-transform:uppercase;letter-spacing:1.6px;color:#996121}
header small{color:#efc578}strong{display:block;font-size:23px;margin-top:6px}
main{align-items:start;gap:24px}
section{flex:1;min-width:0}
.bar,.legend,.row,footer{display:flex;align-items:center;justify-content:space-between}
.bar{margin-bottom:12px;font-size:22px}
button{cursor:pointer;color:inherit;background:transparent;font:bold 14px Arial;border:1px solid #b4ad94;padding:9px 12px}
button:hover,.on{background:#224439;color:white}
#map{aspect-ratio:11/7;outline:3px solid #534735;cursor:crosshair}
.legend,footer{font:13px monospace;padding-top:15px}
aside{width:340px;background:#fff9e7;padding:20px;border:1px solid #cab993;box-shadow:0 4px 0 #d8cbb0}
.row{width:100%;border:none;border-bottom:1px solid #dacdae;padding:14px 7px;text-align:left;gap:6px}
.chosen{background:#f4dc9e;color:#582d14;box-shadow:inset 4px 0 #af481d}
article{margin-top:20px;font-size:19px}
p{font:15px/1.5 Arial;margin:10px 0}
.buy{background:#a83e1d;color:white;width:100%;padding:14px;border:none;font-size:16px}
.buy:disabled{background:#596f62;cursor:default}
footer{border-top:1px solid #c8bd9e}
@media(max-width:900px){main{display:block}aside{width:100%;margin-top:18px}header{flex-wrap:wrap;gap:14px;justify-content:space-between}header div:first-child{width:100%}strong{font-size:18px}.bar{font-size:17px}.bar button{padding:8px}.legend{font-size:11px}footer{gap:8px}}
</style>
