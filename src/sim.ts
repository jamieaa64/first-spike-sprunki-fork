export const towns = [
  {name:'Pine Ridge', x:140,y:148, cargo:'Timber'},
  {name:'Mill Creek', x:380,y:284, cargo:'Lumber'},
  {name:'Fairfield', x:200,y:456, cargo:'Grain'},
  {name:'Kingsport', x:723,y:393, cargo:'Mail'},
  {name:'Iron Hill', x:675,y:115, cargo:'Ore'}
]
// Each concession includes track and a dedicated steam engine. Costs in dollars.
export const routes = [
  [0,1,42000,3600],[2,1,36000,3100],[1,3,76000,7100],
  [4,1,82000,8300],[2,3,99000,9400],[4,3,51000,4500],[0,2,56000,4800]
].map(([a,b,cost,pay])=>({a,b,cost,pay,duration:Math.round(Math.hypot(towns[a].x-towns[b].x,towns[a].y-towns[b].y)/40)}))
export const fresh = ()=>({cash:85000,earned:0,loads:0,time:0,lines:[] as {id:number,elapsed:number}[]})
export type State=ReturnType<typeof fresh>
export function build(s:State,id:number){
  const r=routes[id]
  if(!r || s.cash<r.cost || s.lines.some(l=>l.id===id)) return false
  s.cash-=r.cost
  s.lines.push({id,elapsed:0})
  return true
}
export function tick(s:State,seconds:number){
  s.time+=seconds
  for(const line of s.lines){
    const r=routes[line.id]
    // One paid outbound leg followed by an empty return.
    const count=(t:number)=>Math.floor((t+r.duration)/(2*r.duration))
    const loads=count(line.elapsed+seconds)-count(line.elapsed)
    line.elapsed+=seconds
    s.loads+=loads
    s.cash+=loads*r.pay
    s.earned+=loads*r.pay
  }
}
export function progress(t:number,d:number){
  return 1-Math.abs(1-t/d%2)
}
