import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './index.mjs'
import {starterBoard,tasks} from '../public/tasks.js'

const env={APP_ORIGIN:'https://danysdragons.github.io',APP_TOKEN:'a'.repeat(64),LIMITER:{limit:async()=>({success:true})},OPENAI_API_KEY:'test-openai',GEMINI_API_KEY:'test-google'}
function send(path,body={},options={},bindings=env){
 const data=JSON.stringify(body)
 const headers={Origin:env.APP_ORIGIN,Authorization:'Bearer '+env.APP_TOKEN,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(data)),...options}
 return worker.fetch(new Request('https://example.invalid/'+path,{method:'POST',headers,body:data}),bindings)
}
test('deny untrusted origins, incorrect access codes and missing secrets',async()=>{
 assert.equal((await send('session',{}, {Origin:'https://example.org'})).status,403)
 assert.equal((await send('session',{}, {Authorization:'Bearer bad'})).status,401)
 assert.equal((await send('session',{}, {},{...env,APP_TOKEN:''})).status,401)
 assert.deepEqual(await (await send('session')).json(),{openai:true,google:true})
 assert.equal((await send('image',{}, {},{...env,LIMITER:{limit:async()=>({success:false})}})).status,429)
})
test('routes fixed provider requests and returns only the image or dashboard',async t=>{
 const [leftQuestion,frontQuestion,rightQuestion]=tasks.focus.questions
 const board={...starterBoard,leftQuestion,frontQuestion,rightQuestion}
 const image=Buffer.from('sample').toString('base64')
 const calls=[]
 t.mock.method(globalThis,'fetch',async(url,request)=>{
   calls.push(url)
   if(url.endsWith('/interactions'))return Response.json({steps:[{type:'model_output',content:[{type:'image',data:image}]}]})
   if(url.endsWith('/generations'))return Response.json({data:[{b64_json:image}]})
   if(url.endsWith('generateContent'))return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(board)}]}}]})
   return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify(board)}]}]})
 })
 for(const model of ['gpt-6-luna','gemini-4-hydrogen']){
   const r=await send('dashboard',{model,task:'focus'})
   assert.equal((await r.json()).title,board.title)
 }
 for(const [model,size] of [['gpt-image-2.6-flare','1536x1024'],['gemini-3.1-flash-lite-image','1K']]){
   const r=await send('image',{model,size,ratio:'4:3',prompt:'A forest'})
   assert.equal(await r.text(),'sample')
 }
 await send('image',{model:'bogus'})
 assert.equal(calls.length,4)
})
test('provider routes reject redirects without forwarding credentials or reading the response body',async t=>{
 const mock=t.mock.method(globalThis,'fetch',async(url,init)=>{
   assert.equal(init.redirect,'manual')
   return new Response('Redirect',{status:307,headers:{Location:'https://example.invalid'}})
 })
 for(const [path,body] of [
   ['image',{model:'gemini-3.1-flash-lite-image',size:'1K',ratio:'4:3',prompt:'Boat'}],
   ['image',{model:'gpt-image-2.6-flare',size:'1536x1024',ratio:'4:3',prompt:'Boat'}],
   ['dashboard',{model:'gemini-4-hydrogen'}],
   ['dashboard',{model:'gpt-6-luna'}]
 ]){
   const reply=await send(path,body)
   assert.match((await reply.json()).error,/307/)
 }
 assert.equal(mock.mock.callCount(),4)
})
