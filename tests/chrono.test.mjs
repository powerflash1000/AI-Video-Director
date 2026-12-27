import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const source=readFileSync(new URL('../studio.js',import.meta.url),'utf8')
const {pilot,plan,updatePilot,oldChrono,reviews}=vm.runInNewContext(source+'\n;({pilot,plan,updatePilot,oldChrono,reviews})')
test('Chrono expressions, wrist and safe area follow the sheet and studio settings',()=>{
 const p=pilot(),s=p.scenes[0]
 assert.equal(plan(p).scenes[0].animationPrompt,null)
 reviews.set(s,{url:'blob:test',width:720,height:1280,scores:[2,2,2,2]})
 const prompt=plan(p).scenes[0].animationPrompt
 for(const part of ['O-shaped mouth','left wrist only','orange scarf','before impact','bottom 20%','6 seconds']) assert.ok(prompt.includes(part),part)
})
test('upgrade original pilot defaults without replacing custom text',()=>{
 const p=pilot(),s=p.scenes[0]
 p.character=oldChrono
 s.motion='Tilt up as the clock drops towards him.'
 assert.deepEqual(updatePilot(p),pilot())
 p.character=oldChrono
 s.motion='custom motion'
 assert.equal(updatePilot(p).scenes[0].motion,'custom motion')
 p.character='custom character'
 assert.equal(updatePilot(p).character,'custom character')
})
