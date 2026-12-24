import {lanAccess} from './lan.mjs'
import {dashboard} from './dashboard.mjs'
import {createServer} from 'node:http'
import {readFile, readdir} from 'node:fs/promises'
import {homedir} from 'node:os'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {randomUUID} from 'node:crypto'
import {draw} from './words.mjs'
import {models, ratios, styles, limits} from './public/models.js'

const port=Number(process.env.PORT||4173)
const dir='output/multi-model-imagegen'
const skill=homedir()+'/.codex/skills/multi-model-imagegen/scripts/image_gen.py'
const run=promisify(execFile)
const mime={html:'text/html',css:'text/css',js:'text/javascript',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',wav:'audio/wav',svg:'image/svg+xml'}
const validCount=(key,v)=>Number.isInteger(v)&&v>=limits[key][0]&&v<=limits[key][1]
let active=0
async function image({model,size,ratio,prompt}){
 if(!Object.hasOwn(models,model)||!models[model].includes(size)||!ratios.includes(ratio)||typeof prompt!=='string'||!prompt.length||prompt.length>6500)
   return {error:'Invalid image settings.'}
 if(active>=6)return {error:'Image queue full. Try again shortly.'}
 const provider=model.startsWith('gpt')?'openai':'google'
 const flags=provider==='google'?['--image-size',size,'--aspect-ratio',ratio]:['--size',size,'--quality','medium']
 const prefix=randomUUID()
 active++
 try {
   await run('python3',[skill,'--endpoint-provider',provider,'--model-provider',provider,'--model',model,...flags,'--output-format','jpeg','--output-dir',dir,'--prefix',prefix,'--timeout','300','--prompt',prompt],{timeout:315000})
   const file=(await readdir(dir)).find(f=>f.startsWith(prefix+'.'))
   if(!file)throw Error()
   return {url:'/generated/'+file}
 } catch(e){
   const msg=e.stderr||''
   if(/402|insufficient_quota|billing_hard_limit/i.test(msg))return {error:'Provider credits exhausted. Add funds or change models in Settings.'}
   if(/401|credential.*missing|key.*not found|API key/i.test(msg))return {error:'Check the API key for '+provider+'.'}
   if(/429/.test(msg))return {error:'Rate limit reached. Try again later.'}
   return {error:'Image failed. Check the image skill, model and connection.'}
 } finally {active--}
}
const lan=lanAccess(port)
async function handle(req,res){
 const json=(data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
 try {
   const host=req.headers.host
   if(req.socket.localAddress==='127.0.0.1'){
     if(!['localhost:'+port,'127.0.0.1:'+port].includes(host))return json({},403)
     if(req.url==='/invite'&&req.method==='POST'&&req.headers.origin==='http://'+host){
       res.setHeader('Cache-Control','no-store')
       return json(lan?.invite()||{})
     }
   }else if(!lan.authorize(req,res))return
   if(req.method==='POST'){
     if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return json({},403)
     let body=''
     for await(const chunk of req){body+=chunk;if(body.length>16000)return json({},413)}
     const s=JSON.parse(body)
     if(req.url==='/dashboard')return json(await dashboard(s.model,s.task,s.goal))
     if(req.url==='/image')return json(await image(s))
     if(req.url!=='/draw'||!['words','seeds','images'].every(k=>validCount(k,s[k]))||!styles.includes(s.style))return json({},400)
     const seeds=draw(s.images*s.seeds,true)
     const scenes=['a surprising change of scale','an unexpected transformation','a mysterious journey','an impossible reflection','an unlikely habitat','a hidden doorway']
     const pictures=Array.from({length:s.images},(_,i)=>{
       const words=seeds.slice(i*s.seeds,(i+1)*s.seeds)
       return {words,prompt:`${s.style}. Combine these seeds into one unforgettable scene: ${words.join(', ')}. Use ${scenes[i]}, a clear focal point, expressive light and rich contrasting colors. Full bleed, no borders, letters or text.`}
     })
     return json({pictures,words:draw(s.words,false,seeds.concat(Array.isArray(s.exclude)?s.exclude:[]))})
   }
   let file=req.url==='/'?'/index.html':req.url
   if(!/^\/(sample\/|generated\/)?[\w-]+\.(html|css|js|jpeg|jpg|png|wav|svg)$/.test(file))return json({},404)
   const data=await readFile(file.startsWith('/generated/')?file.replace('/generated',dir):'public'+file)
   res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]})
   res.end(data)
 }catch{json({error:'Request failed'},400)}
}
createServer(handle).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
if(lan)createServer(handle)
 .on('error',e=>console.error('LAN unavailable:',e.message))
 .listen(port,lan.address,()=>console.log('Local network:',lan.url,'– open Settings on localhost to pair a device.'))
