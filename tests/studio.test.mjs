import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')
const source=read('studio.js')
const {pilot,plan,reviews}=vm.runInNewContext(source+'\n;({pilot,plan,reviews})')
test('pilot timing and overlay',()=>{
 const data=plan(pilot())
 assert.equal(data.duration,30)
 assert.equal(data.scenes.length,5)
 data.scenes.forEach((s,i)=>{assert.equal(s.start,i*6);assert.equal(s.end,i*6+6);assert.equal(Boolean(s.overlay),i===3);assert.match(s.imagePrompt,/left wrist/)})
 assert.equal(data.scenes[3].overlay.start,19.5)
 assert.equal(data.scenes[3].overlay.end,23.5)
})
test('animation requires portrait frame and all scores',()=>{
 const p=pilot(),s=p.scenes[0],command=()=>plan(p).scenes[0].animationPrompt
 assert.equal(command(),null)
 const r={url:'blob:test',width:1080,height:1920,scores:[2,2,2,1]}
 reviews.set(s,r);assert.equal(command(),null)
 r.scores[3]=2;assert.match(command(),/6 seconds/)
 assert.ok(!JSON.stringify(plan(p)).includes('blob:test'))
 r.width=1920;assert.equal(command(),null)
})
test('HTML provides unique controls for script',()=>{
 const html=read('index.html'),ids=Array.from(html.matchAll(/ id="([^"]+)"/g),m=>m[1])
 assert.equal(ids.length,new Set(ids).size)
 for(const [,id] of source.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(id),id)
 assert.match(html,/src="studio.js"/)
})
