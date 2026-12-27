import {mobile} from './mobile.js'
import {vocabulary} from './static.js'

// This is a scoped app credential. Provider keys never enter this module.
let service,token
export function disconnect(){
 service=token=undefined
}
export async function connect(url,code){
 const endpoint=url.trim().replace(/\/$/,'')
 if(!/^https:\/\/context-generator-api\.[a-z0-9-]+\.workers\.dev$/.test(endpoint))throw Error('Enter the HTTPS workers.dev address for context-generator-api.')
 if(!/^[0-9a-f]{64}$/.test(code))throw Error('Enter the 64-character app code. Never enter a provider key.')
 const response=await call(endpoint,code,'session',{})
 if(!response.ok)throw Error('The Worker rejected that code.')
 const status=await response.json()
 if(!status.google&&!status.openai)throw Error('No provider is configured on the Worker.')
 service=endpoint
 token=code
 localStorage.setItem('context-generator.endpoint',endpoint)
}
function call(url,code,path,body){
 if(mobile)return fetch('/'+path,{method:'POST',credentials:'same-origin',redirect:'error',
   headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 return fetch(url+'/'+path,{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
   headers:{Authorization:'Bearer '+code,'Content-Type':'application/json'},body:JSON.stringify(body)})
}
function draw(s){
 const pool=vocabulary.filter(w=>!s.exclude?.includes(w))
 const take=n=>Array.from({length:n},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 const pictures=Array.from({length:s.images},()=>{
   const words=take(s.seeds)
   return {words,prompt:s.style+'. Combine '+words.join(', ')+' into one unexpected scene. A clear focal point, expressive light and bold contrasts. Full bleed, no letters or text.'}
 })
 return {pictures,words:take(s.words)}
}
export async function cloudPost(path,data){
 if(path==='draw')return draw(data)
 const {model,size,ratio,prompt}=data
 const response=await call(service,token,path,path==='image'?{model,size,ratio,prompt}:data)
 if(mobile&&response.status===401)return {error:'Session expired. Reload to sign in again.'}
 if(response.headers.get('Content-Type')!=='image/jpeg')return response.json()
 const url='./cloud-images/'+crypto.randomUUID()+'.jpeg'
 const blob=await response.blob()
 const cache=await caches.open('context-generator-images')
 await cache.put(url,new Response(blob,{headers:{'Content-Type':'image/jpeg'}}))
 return {url}
}
const urls=new Map()
export async function loadPicture(img,url){
 if(!url.startsWith('./cloud-images/')){
   img.src=url
   return
 }
 if(!urls.has(url)){
   const response=await (await caches.open('context-generator-images')).match(url)
   if(!response){img.alt='Image no longer available on this device';return}
   urls.set(url,URL.createObjectURL(await response.blob()))
 }
 img.src=urls.get(url)
}
