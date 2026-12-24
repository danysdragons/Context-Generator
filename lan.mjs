import {hostname, networkInterfaces} from 'node:os'
import {randomBytes,randomInt} from 'node:crypto'
import {BlockList} from 'node:net'

export function lanAccess(port){
 if(process.env.LAN==='0')return
 const privateRanges=new BlockList()
 privateRanges.addSubnet('10.0.0.0',8)
 privateRanges.addSubnet('172.16.0.0',12)
 privateRanges.addSubnet('192.168.0.0',16)
 const nic=Object.entries(networkInterfaces())
   .filter(([name])=>process.env.LAN_INTERFACE?name===process.env.LAN_INTERFACE:/^(en|eth|wl)/.test(name))
   .flatMap(([,addresses])=>addresses)
   .find(a=>a.family==='IPv4'&&!a.internal&&privateRanges.check(a.address))
 if(!nic)return
 const subnet=new BlockList()
 subnet.addSubnet(nic.address,Number(nic.cidr.split('/')[1]))
 const address=nic.address
 const hosts=[address+':'+port]
 if(hostname().endsWith('.local'))hosts.push(hostname().toLowerCase()+':'+port)
 const url='http://'+hosts[0]+'/'
 const session=randomBytes(32).toString('hex')
 let code,expires=0,failures=[]
 function invite(){
   if(Date.now()>=expires){
     code=String(randomInt(100000,1000000))
     expires=Date.now()+600000
   }
   return {code,url}
 }
 function authorize(req,res){
   if(!hosts.includes(req.headers.host?.toLowerCase())||!subnet.check(req.socket.remoteAddress)){
     res.writeHead(403).end()
     return false
   }
   if(req.headers.cookie?.split(/; */).includes('context_session='+session))return true
   res.setHeader('Cache-Control','no-store')
   if(req.method==='GET'&&['/','/index.html'].includes(req.url)){
     res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(pairPage)
   }else if(req.method==='POST'&&req.url==='/pair'&&req.headers.origin==='http://'+req.headers.host){
     const now=Date.now()
     failures=failures.filter(t=>now-t<60000)
     if(failures.length>=8)res.writeHead(429).end()
     else if(now<expires&&req.headers['x-pair-code']===code){
       expires=0
       res.writeHead(204,{'Set-Cookie':'context_session='+session+'; HttpOnly; SameSite=Strict; Path=/'}).end()
     }else{
       failures.push(now)
       res.writeHead(403).end()
     }
   }else res.writeHead(401).end()
   return false
 }
 return {address,invite,authorize,url}
}

const pairPage=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pair with Context Generator</title>
<style>body{background:#f8f7f2;color:#24251f;font:17px/1.5 system-ui;margin:12vh auto;padding:20px;max-width:400px}h1{font:36px Georgia}input,button{font:inherit;padding:12px;border-radius:10px;border:1px solid #ddd}input{width:8em}button{background:#ed542e;color:white}</style>
<h1>Context Generator</h1>
<p>Open Settings in the app on the host computer and enter the six-digit code under Local network.</p>
<form><input aria-label="Pairing code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required placeholder="Pairing code"> <button>Pair device</button></form><p role="status"></p>
<script>
const form=document.querySelector('form'),input=document.querySelector('input')
form.onsubmit=async e=>{
 e.preventDefault()
 const r=await fetch('/pair',{method:'POST',headers:{'X-Pair-Code':input.value}})
 if(r.ok)location.reload()
 else document.querySelector('[role=status]').textContent=r.status===429?'Wait one minute and try again.':'Reopen Settings on the host for a valid code.'
}
if(/^#pair=[0-9]{6}$/.test(location.hash)){
 input.value=location.hash.slice(6)
 history.replaceState(null,'','/')
 form.requestSubmit()
}
</script>`
