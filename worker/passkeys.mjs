import {randomBytes,createHash} from 'node:crypto'
import {Buffer} from 'node:buffer'
import {
 generateAuthenticationOptions,generateRegistrationOptions,
 verifyAuthenticationResponse,verifyRegistrationResponse
} from '@simplewebauthn/server'

const token=()=>randomBytes(24).toString('base64url')
const digest=s=>createHash('sha256').update(s).digest('hex')
const day=86400000
const reply=(data,status=200,extra={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...extra}})
const cookie=(value,seconds)=>({'Set-Cookie':'__Host-context='+value+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age='+seconds})
const denied=()=>reply({error:'Sign in again with your passkey.'},401)
const badLink=()=>reply({error:'This setup link expired or has already been used. If you saved a passkey, sign in instead.'},403)

// One owner per deployment. Synchronous SQLite operations make challenges
// and invites single-use even when two verification requests overlap.
export class Passkeys {
 constructor(ctx,env){
   this.origin=env.PRIVATE_ORIGIN
   this.rpID=new URL(this.origin).hostname
   this.sql=ctx.storage.sql
   this.sql.exec('CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, value TEXT, expires INTEGER)')
 }
 put(id,value,expires=null){
   this.sql.exec('INSERT OR REPLACE INTO records VALUES(?,?,?)',id,JSON.stringify(value),expires)
 }
 get(id,consume=false){
   const query=consume?'DELETE FROM records WHERE id=? RETURNING value':'SELECT value FROM records WHERE id=?'
   const row=this.sql.exec(query,id).toArray()[0]
   return row&&JSON.parse(row.value)
 }
 async fetch(request){
   const path=new URL(request.url).pathname
   const session=request.headers.get('Cookie')?.match(/(?:^|; *)__Host-context=([\w-]{32})(?:;|$)/)?.[1]
   const sid='s:'+digest(session||'')
   this.sql.exec('DELETE FROM records WHERE expires <= ?',Date.now())
   if(path==='/auth/check')return session&&this.get(sid)?reply({ok:true}):denied()
   if(path==='/auth/logout'){
     this.get(sid,true)
     return reply({ok:true},200,cookie('',0))
   }
   const data=await request.json().catch(()=>null)
   if(!data)return denied()
   // These two routes are restricted to the owner's app token at the edge.
   if(path==='/auth/invite'){
     const code=token(),label=['Phone','iPad','Test'].includes(data.label)?data.label:'Device'
     const expires=Date.now()+day
     this.put('i:'+digest(code),label,expires)
     return reply({link:this.origin+'/#pair='+code,expires})
   }
   if(path==='/auth/revoke'){
     if(!['Test','Phone','iPad','Device'].includes(data.label))return denied()
     for(const row of this.sql.exec('SELECT id,value FROM records').toArray()){
       const v=JSON.parse(row.value)
       if(v===data.label||v.label===data.label)this.get(row.id,true)
     }
     return reply({ok:true})
   }
   if(path==='/auth/options'){
     const invite=data.code?'i:'+digest(String(data.code)):null
     const label=invite&&this.get(invite)
     if(invite&&!label)return badLink()
     const rpID=this.rpID
     const options=invite?await generateRegistrationOptions({
       rpName:'Context Generator',rpID,userName:'Context Generator · '+label,
       supportedAlgorithmIDs:[-7,-257],
       authenticatorSelection:{residentKey:'required',userVerification:'required',authenticatorAttachment:'platform'}
     }):await generateAuthenticationOptions({rpID,userVerification:'required'})
     const id=token()
     this.put('c:'+id,{challenge:options.challenge,invite,label},Date.now()+300000)
     return reply({options,id})
   }
   if(path!=='/auth/verify')return denied()
   const pending=this.get('c:'+data.id,true)
   if(!pending)return denied()
   const {challenge,invite}=pending
   const response=data.credential
   const params={response,expectedChallenge:challenge,expectedOrigin:this.origin,expectedRPID:this.rpID,requireUserVerification:true}
   let label
   try{
     if(invite){
       const result=await verifyRegistrationResponse({...params,supportedAlgorithmIDs:[-7,-257]})
       if(!result.verified)return denied()
       const {id,publicKey,counter}=result.registrationInfo.credential
       if(this.get('p:'+id))return denied()
       label=this.get(invite,true)
       if(!label)return badLink()
       this.put('p:'+id,{label,id,counter,key:Buffer.from(publicKey).toString('base64url')})
     }else{
       const key='p:'+response.id
       const saved=this.get(key)
       if(!saved)return denied()
       const result=await verifyAuthenticationResponse({...params,credential:{
         id:saved.id,counter:saved.counter,publicKey:Buffer.from(saved.key,'base64url')
       }})
       if(!result.verified||this.get(key)?.counter!==saved.counter)return denied()
       label=saved.label
       this.put(key,{...saved,counter:result.authenticationInfo.newCounter})
     }
   }catch{return denied()}
   const value=token()
   this.put('s:'+digest(value),{label},Date.now()+30*day)
   return reply({ok:true},200,cookie(value,30*86400))
 }
}
