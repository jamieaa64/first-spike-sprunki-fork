import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,build,tick,routes,progress} from '../src/sim.ts'
test('no overdraft or duplicate purchases',()=>{
 const s=fresh()
 assert.equal(build(s,4),false)
 assert.ok(build(s,0))
 assert.equal(build(s,0),false)
 assert.equal(s.cash,43000)
})
test('deliver once, return empty, resume from save',()=>{
 const s=fresh(),d=routes[0].duration
 build(s,0)
 tick(s,d)
 assert.equal(s.cash,46600)
 assert.equal(progress(d,d),1)
 tick(s,d)
 assert.equal(s.loads,1)
 const copy=JSON.parse(JSON.stringify(s))
 tick(copy,5*d)
 assert.equal(copy.loads,4)
})
test('all routes reachable and independent of frame rate',()=>{
 const s=fresh()
 for(const id of routes.keys()){assert.ok(build(s,id));tick(s,600)}
 const copy=structuredClone(s)
 tick(s,120)
 for(let i=0;i<480;i++) tick(copy,.25)
 assert.deepEqual(s,copy)
})
