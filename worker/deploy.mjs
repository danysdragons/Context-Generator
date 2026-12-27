// Run from the repository root after authenticating Wrangler.
// Provider secrets travel over a pipe, never through argv or a tracked file.
import {spawnSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'

const cli='./node_modules/.bin/wrangler'
const dry=process.argv.includes('--dry-run')
const options={encoding:'utf8',env:{...process.env,WRANGLER_HIDE_BANNER:'true'}}
function key(file,variable){
 try{return readFileSync(join(homedir(),file),'utf8').trim()}
 catch(e){if(e.code!=='ENOENT')throw e;return process.env[variable]?.trim()}
}
function secrets(){
 const identity=spawnSync(cli,['whoami','--json'],options)
 if(identity.status!==0||!JSON.parse(identity.stdout).loggedIn)throw Error('Run npx wrangler login first.')
 const OPENAI_API_KEY=key('.openai_key','OPENAI_API_KEY')
 const GEMINI_API_KEY=key('.gemini_images_key','GEMINI_API_KEY')
 if(!OPENAI_API_KEY||!GEMINI_API_KEY)throw Error('Both API keys are required.')
 const file='.context-generator-access'
 const APP_TOKEN=key(file,'CONTEXT_GENERATOR_ACCESS')||randomBytes(32).toString('hex')
 if(!/^[0-9a-f]{64}$/.test(APP_TOKEN))throw Error('Invalid app code.')
 try{writeFileSync(join(homedir(),file),APP_TOKEN,{flag:'wx',mode:0o600})}
 catch(e){if(e.code!=='EEXIST')throw e}
 return {OPENAI_API_KEY,GEMINI_API_KEY,APP_TOKEN}
}
const input=JSON.stringify(dry?{APP_TOKEN:'dummy',OPENAI_API_KEY:'dummy',GEMINI_API_KEY:'dummy'}:secrets())
const args=['deploy','--secrets-file','/dev/stdin']
if(dry)args.push('--dry-run')
const result=spawnSync(cli,args,{...options,input,stdio:['pipe','inherit','inherit']})
process.exitCode=result.status??1
