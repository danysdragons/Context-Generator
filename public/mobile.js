export const privateSite='https://context-generator-api.context-generator.workers.dev'
export const mobile=location.origin===privateSite
function decode(s){
 return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
}
function encode(bytes){
 return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
function serialize(credential){
 if(credential.toJSON)return credential.toJSON()
 const response={}
 for(const field of ['clientDataJSON','attestationObject','authenticatorData','signature','userHandle']){
   const value=credential.response[field]
   if(value)response[field]=encode(value)
 }
 return {id:credential.id,rawId:encode(credential.rawId),type:credential.type,response,
   clientExtensionResults:credential.getClientExtensionResults()}
}
async function auth(route,payload={}){
 const response=await fetch('/auth/'+route,{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify(payload),redirect:'error'})
 const result=await response.json()
 if(!response.ok)throw Error(result.error||'Could not complete sign-in.')
 return result
}
export async function logout(){
 await auth('logout')
 location.replace('/')
 location.reload()
}
export async function signIn(){
 const match=location.hash.match(/^#pair=([A-Za-z0-9_-]{32})$/)
 let code=match?.[1]
 if(code)history.replaceState(null,'','/')
 const modal=document.createElement('dialog')
 modal.id='access'
 modal.innerHTML=`<h2>Context Generator</h2><h3></h3><p></p>
   <button class="primary" disabled>Preparing…</button>
   <button class="switch">Use an existing passkey</button>
   <small role="status"></small>`
 document.body.append(modal)
 modal.oncancel=e=>e.preventDefault()
 modal.showModal()
 const submit=modal.querySelector('.primary'),alternate=modal.querySelector('.switch'),status=modal.querySelector('small')
 let id,options
 async function prepare(){
   submit.disabled=true
   alternate.hidden=!code
   modal.querySelector('h3').textContent=code?'Set up this device':'Welcome back'
   modal.querySelector('p').textContent=code?
     'Save a passkey to use your private generator. Confirm with Face ID, Touch ID or your device lock.':
     'Use a saved passkey to open your private generator. For first-time setup, open your invitation link.'
   submit.textContent=code?'Create passkey':'Sign in with passkey'
   if(!window.PublicKeyCredential){
     status.textContent='Open this link in Safari or Chrome on a device with a screen lock.'
     return
   }
   try{
     const data=await auth('options',{code})
     id=data.id
     options=data.options
     options.challenge=decode(options.challenge)
     if(options.user)options.user.id=decode(options.user.id)
     submit.disabled=false
   }catch(e){status.textContent=e.message}
 }
 alternate.onclick=()=>{code=null;status.textContent='';prepare()}
 try{
   if(!code&&await auth('check')){modal.remove();return}
 }catch{/* No active session. */}
 await new Promise(resolve=>{
   submit.onclick=async()=>{
     submit.disabled=alternate.disabled=true
     status.textContent=''
     try{
       // Keep the WebAuthn operation directly inside the tap for Safari.
       const cred=code?await navigator.credentials.create({publicKey:options}):await navigator.credentials.get({publicKey:options})
       await auth('verify',{id,credential:serialize(cred)})
       modal.remove()
       resolve()
     }catch(e){
       status.textContent=e.name==='NotAllowedError'?'Sign-in was cancelled or no passkey was available. Open the link in Safari or Chrome and try again.':e.message
       alternate.disabled=false
       await prepare()
     }
   }
   prepare()
 })
}
