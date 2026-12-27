import test from 'node:test'
import assert from 'node:assert/strict'
import { draw } from './words.mjs'
import { gesture, glyph, tones, odor } from './public/content.js'
import { limits, defaults, models } from './public/models.js'

test('largest round has separate seeds and displayed words, including redraws',()=>{
 const seeds=draw(limits.images[1]*limits.seeds[1],true)
 assert.equal(new Set(seeds).size,30)
 for(let i=0;i<5;i++){
   const list=draw(12,false,seeds)
   assert.equal(new Set(list).size,12)
   assert.ok(!list.some(word=>seeds.includes(word)))
 }
})
test('generator settings cover their full range',()=>{
 for(let n=3;n<=6;n++)assert.equal(glyph(n).length,n)
 for(let n=2;n<=6;n++)assert.equal(new Set(tones(n)).size,n)
 for(let n=2;n<=5;n++)assert.equal(gesture(n).split(', ').length,n)
 assert.ok(odor().endsWith('.'))
 assert.deepEqual(models[defaults.model],['1K'])
 assert.equal(defaults.images,3)
 assert.equal(defaults.tones,2)
})

import {meter,attention,accent} from './public/content.js'
test('attention paths and abstract curves',()=>{
 assert.match(attention(),/attention .+ glide to .+, then .+/)
 for(let n=3;n<=6;n++)assert.ok(glyph(n).every(path=>path.includes(' C')&&!path.includes('NaN')))
})
test('each tempo range has equal probability and includes both endpoints',t=>{
 const draws=[]
 t.mock.method(Math,'random',()=>draws.shift()??0)
 for(const [index,[low,high]] of [[20,49],[50,79],[80,119],[120,179],[180,240]].entries()){
   for(const [position,expected] of [[0,low],[.999999,high]]){
     draws.push((index+position)/5,position)
     assert.equal(meter().bpm,expected)
   }
 }
})
test('round tempo and downbeat emphasis',()=>{
 const m=meter()
 assert.ok([3,4].includes(m.beats)&&m.bpm>=20&&m.bpm<=240)
 assert.deepEqual([0,1,2].map(i=>accent(3,i)),[1,.46,.46])
 assert.deepEqual([0,1,2,3].map(i=>accent(4,i)),[1,.46,.72,.46])
})

import {imageRequest,windows} from './public/board-images.js'
test('window prompts use the selected format and panorama covers all views',()=>{
 const card={concept:'Harbour',anchor:'Amber sky',left:'Copper vane',front:'Silver ship',right:'Iron crane',connection:'Wind'}
 for(const model of Object.keys(models)){
   const settings={...defaults,model,size:models[model][0],ratio:'3:4'}
   const wide=imageRequest(card,'wide',settings)
   assert.equal(wide.ratio,'16:9')
   assert.ok(models[model].includes(wide.size))
   if(model.startsWith('gpt'))assert.equal(wide.size,'1792x1008')
   for(const k of windows){
     const single=imageRequest(card,k,settings)
     assert.equal(single.ratio,'3:4')
     assert.equal(single.size,settings.size)
     for(const text of [card[k],card.concept,card.anchor,settings.style]){
       assert.ok(single.prompt.includes(text)&&wide.prompt.includes(text))
     }
   }
 }
})

import {tasks,starterBoard} from './public/tasks.js'
import {brief} from './dashboard.mjs'
test('practical dashboards use the task, preserve a goal and omit local answers',()=>{
 for(const [task,t] of Object.entries(tasks)){
   const prompt=brief(task,'Personal goal')
   for(const part of [...t.roles,t.purpose,'Personal goal'])assert.ok(prompt.includes(part))
   for(const slot of [...windows,'wide']){
     const request=imageRequest({...starterBoard,task,notes:{left:'Private text'}},slot,defaults)
     assert.ok(request.prompt.includes('instructional memory aid'))
     assert.ok(!request.prompt.includes('Private text'))
   }
 }
})
