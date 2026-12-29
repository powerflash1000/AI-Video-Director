import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const source=readFileSync(new URL('../studio.js',import.meta.url),'utf8')
const {filmScript,plan,pilot,scene}=runInNewContext(source+'\n;({filmScript,plan,pilot,scene})')
test('one timed script preserves the pilot without approving any image',()=>{
  const p=pilot(),data=plan(p),text=filmScript(data)
  assert.match(text,/30-second vertical 9:16/)
  assert.ok(text.includes(p.character))
  for(const [i,s] of p.scenes.entries()){
    assert.ok(text.includes(`${6*i}-${6*i+6}s | ${i+1}. ${s.name}`))
    for(const field of ['sound','motion','shot'])assert.ok(text.includes(s[field]))
  }
  assert.match(text,/19.5-23.5s.*32%.*مش لوحدك/)
  assert.ok(plan(p).scenes.every(s=>!s.approved&&s.animationPrompt===null))
})
test('idea alone, empty input, edits and reordered scenes',()=>{
  const p={idea:' ',scenes:[scene()]}
  assert.equal(filmScript(plan(p)),'')
  p.idea='مدينة تحت البحر'
  assert.match(filmScript(plan(p)),/مدينة تحت البحر[\s\S]*five connected/)
  p.scenes.unshift(scene('البداية','لقطة واسعة','اقتراب','','أهلا'))
  const text=filmScript(plan(p))
  assert.match(text,/12-second/)
  assert.match(text,/1.5-5.5s.*أهلا/)
  assert.match(text,/6-12s.*مشهد جديد/)
  assert.doesNotMatch(text,/Chrono/)
})
