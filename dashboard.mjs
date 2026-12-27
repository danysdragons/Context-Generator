import {readFile} from 'node:fs/promises'
import {homedir} from 'node:os'
import {generateDashboard} from './dashboard-core.mjs'
export {brief} from './dashboard-core.mjs'

async function credential(openai){
 const file=openai?'.openai_key':'.gemini_images_key'
 const env=openai?'OPENAI_API_KEY':'GEMINI_API_KEY'
 const fromFile=await readFile(homedir()+'/'+file,'utf8').catch(()=> '')
 return fromFile.trim()||process.env[env]?.trim()
}

export function dashboard(...args){
 return generateDashboard(credential,...args)
}
