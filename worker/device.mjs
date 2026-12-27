import {readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {pathToFileURL} from 'node:url'
export const origin='https://context-generator-api.context-generator.workers.dev'
export async function device(action,label){
 if(!['Phone','iPad','Test'].includes(label)||!['invite','revoke'].includes(action))throw Error('Expected invite or revoke, then Phone or iPad.')
 const token=readFileSync(homedir()+'/.context-generator-access','utf8').trim()
 const res=await fetch(origin+'/auth/'+action,{method:'POST',redirect:'error',headers:{
   Authorization:'Bearer '+token,Origin:origin,'Content-Type':'application/json'
 },body:JSON.stringify({label})})
 if(!res.ok)throw Error('Device management returned '+res.status)
 return res.json()
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=await device(...process.argv.slice(2))
 console.log(result.link||'Revoked')
}
