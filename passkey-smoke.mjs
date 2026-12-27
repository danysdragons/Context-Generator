import {chromium} from '../random-words/node_modules/playwright/index.mjs'
import assert from 'node:assert/strict'
import {device,origin} from './worker/device.mjs'
const browser=await chromium.launch()
try{
 for(const [width,height] of [[390,844],[820,1180]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true})
   page.on('pageerror',e=>console.error(e.message))
   page.on('response',r=>{if(r.url().includes('/auth/'))console.log(r.url().split('/').pop(),r.status())})
   page.setDefaultTimeout(9000)
   const session=await page.context().newCDPSession(page)
   await session.send('WebAuthn.enable')
   await session.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}})
   const {link}=await device('invite','Test')
   await page.goto(link)
   await page.waitForSelector('#access .primary:enabled')
   assert.equal(page.url(),origin+'/')
   await page.click('#access .primary')
   await page.waitForSelector('#access',{state:'detached'})
   const check=()=>page.evaluate(async()=>{const r=await fetch('/session',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});return r.status===200?await r.json():r.status})
   assert.deepEqual(await check(),{openai:true,google:true})
   await page.reload()
   await page.waitForSelector('.edition')
   assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true)
   await page.click('#settings')
   await page.click('button:text-is("Sign out")')
   await page.waitForSelector('#access .primary:enabled')
   assert.equal(await check(),401)
   await page.click('#access .primary')
   await page.waitForSelector('#access',{state:'detached'})
   assert.deepEqual(await check(),{openai:true,google:true})
   const replay=await page.request.post(origin+'/auth/options',{headers:{Origin:origin},data:{code:link.split('=')[1]}})
   assert.equal(replay.status(),403)
   await device('revoke','Test')
   assert.equal(await check(),401)
   await page.close()
   console.log('Passed',width,height)
 }
}finally{
 await browser.close()
 await device('revoke','Test')
}
