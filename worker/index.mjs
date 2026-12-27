export {Passkeys} from './passkeys.mjs'
import { Buffer } from 'node:buffer'
import { timingSafeEqual } from 'node:crypto'
import { generateDashboard } from '../dashboard-core.mjs'
import { models, ratios } from '../public/models.js'

const encoder=new TextEncoder()
const paths=['/session','/dashboard','/image']
function authorized(request,secret){
 if(!secret||secret.length<32)return false
 const actual=encoder.encode(request.headers.get('Authorization')||'')
 const expected=encoder.encode('Bearer '+secret)
 return actual.length===expected.length&&timingSafeEqual(actual,expected)
}

async function image({model,size,ratio,prompt},env,headers){
 if(typeof model!=='string'||!Object.hasOwn(models,model)||!models[model].includes(size)||!ratios.includes(ratio)||
    typeof prompt!=='string'||!prompt.trim()||prompt.length>6500)return {error:'Invalid image request.'}
 const openai=model.startsWith('gpt')
 const key=openai?env.OPENAI_API_KEY:env.GEMINI_API_KEY
 if(!key)return {error:'This image provider is not configured.'}
 const url=openai?'https://api.openai.com/v1/images/generations':'https://generativelanguage.googleapis.com/v1beta/interactions'
 const body=openai?{model,prompt,size,n:1,quality:'medium',output_format:'jpeg'}:
   {model,input:prompt,store:false,response_format:{type:'image',mime_type:'image/jpeg',image_size:size,aspect_ratio:ratio}}
 // Do not forward credentials on redirects. This workerd version rejects redirect: 'error'.
 const response=await fetch(url,{
   method:'POST',redirect:'manual',signal:AbortSignal.timeout(300000),
   headers:{'Content-Type':'application/json',...(openai?{Authorization:'Bearer '+key}:{'x-goog-api-key':key,'Api-Revision':'2026-05-20'})},
   body:JSON.stringify(body)
 })
 if(!response.ok)return {error:'Image provider returned '+response.status+'. Check access, model and credits.'}
 const data=await response.json()
 const item=openai?data.data?.[0]:data.steps?.filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).find(b=>b.type==='image')
 const encoded=openai?(item?.b64_json||item?.image_base64):item?.data
 if(typeof encoded!=='string'||!encoded.length)return {error:'No image was returned.'}
 return new Response(Buffer.from(encoded,'base64'),{headers:{...headers,'Content-Type':'image/jpeg'}})
}

export default {
 async fetch(request,env){
   const path=new URL(request.url).pathname
   const origin=request.headers.get('Origin')
   const mobile=!!env.PRIVATE_ORIGIN&&origin===env.PRIVATE_ORIGIN&&new URL(request.url).origin===origin
   const blocked=()=>new Response(null,{status:403})
   if(!mobile&&(!env.APP_ORIGIN||origin!==env.APP_ORIGIN))return blocked()
   if(mobile&&path.startsWith('/auth/')){
     if(request.method!=='POST'||request.headers.get('Content-Type')!=='application/json'||Number(request.headers.get('Content-Length')||Infinity)>32000)return blocked()
     const admin=path==='/auth/invite'||path==='/auth/revoke'
     if(admin&&!authorized(request,env.APP_TOKEN))return blocked()
     if(!admin&&!['/auth/options','/auth/verify','/auth/check','/auth/logout'].includes(path))return blocked()
     if(!admin&&!(await env.LIMITER.limit({key:'auth:'+request.headers.get('CF-Connecting-IP')})).success)return Response.json({error:'Please wait a minute before trying again.'},{status:429})
     return env.PASSKEYS.getByName('owner').fetch(request)
   }
   if(!paths.includes(path))return blocked()
   const headers={
     'Access-Control-Allow-Origin':env.APP_ORIGIN,'Vary':'Origin','Cache-Control':'no-store',
     'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Authorization, Content-Type',
     'X-Content-Type-Options':'nosniff'
   }
   const json=(data,status=200)=>Response.json(data,{headers,status})
   if(request.method==='OPTIONS')return new Response(null,{headers,status:204})
   if(request.method!=='POST'||request.headers.get('Content-Type')!=='application/json')return json({error:'Expected JSON POST.'},400)
   if(mobile){
     const check=await env.PASSKEYS.getByName('owner').fetch(origin+'/auth/check',{headers:{Cookie:request.headers.get('Cookie')||''}})
     if(!check.ok)return check
   }else if(!authorized(request,env.APP_TOKEN))return json({error:'Invalid access code.'},401)
   if(path==='/session')return json({google:!!env.GEMINI_API_KEY,openai:!!env.OPENAI_API_KEY})
   if(!request.headers.has('Content-Length')||Number(request.headers.get('Content-Length'))>32000)return json({error:'Invalid request size.'},413)
   const input=await request.json().catch(()=>null)
   if(!input||typeof input!=='object')return json({error:'Invalid request.'},400)
   try{
     const {success}=await env.LIMITER.limit({key:'owner'})
     if(!success)return json({error:'Generation limit reached. Wait one minute.'},429)
     if(path==='/dashboard'){
       const credential=openai=>openai?env.OPENAI_API_KEY:env.GEMINI_API_KEY
       return json(await generateDashboard(credential,input.model,input.task,input.goal))
     }
     const result=await image(input,env,headers)
     return result instanceof Response?result:json(result)
   }catch{return json({error:'Provider request failed. Try again later.'},502)}
 }
}
