import {chromium} from '../random-words/node_modules/playwright/index.mjs'
import assert from 'node:assert/strict'

const browser=await chromium.launch()
try{
 const host=await browser.newPage(), device=await browser.newPage()
 host.setDefaultTimeout(5000)
 device.setDefaultTimeout(5000)
 await host.goto('http://127.0.0.1:4173/')
 await host.click('#settings')
 const invite=new URL(await host.locator('#modal a').getAttribute('href'))
 const base=invite.origin
 const code=invite.hash.slice(6)
 for(const path of ['/invite','/draw','/image','/dashboard']){
   const r=await device.request.post(base+path,{headers:{Origin:base},data:{}})
   assert.equal(r.status(),401)
 }
 await device.goto(base)
 await device.fill('input',code)
 await device.click('button')
 await device.waitForSelector('#generate')
 assert.equal(await device.locator('.edition').count(),0)
 const words=await device.innerText('#chips')
 await device.click('#words .redraw')
 await device.waitForFunction(w=>document.querySelector('#chips').innerText!==w,words)
 const reused=await host.request.post(base+'/pair',{headers:{Origin:base,'X-Pair-Code':code}})
 assert.equal(reused.status(),403)
 await device.click('#settings')
 assert.equal(await device.locator('#modal a').count(),0)
 console.log('LAN pairing, access controls, and word generation passed at',base)
}finally{await browser.close()}
