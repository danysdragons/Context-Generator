import {chromium} from '../random-words/node_modules/playwright/index.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(r.method()!=='GET')errors.push(r.method())})
 const base='https://danysdragons.github.io/Context-Generator/'
 if(!process.env.LIVE_PAGES){
   await page.route(base+'**',route=>{
     const file=new URL(route.request().url()).pathname.slice('/Context-Generator/'.length)
     return route.fulfill({path:'public/'+(file||'index.html')})
   })
 }
 page.setDefaultTimeout(8000)
 await page.goto(base)
 await page.waitForSelector('.edition')
 assert.equal(await page.locator('.picture img').evaluateAll(imgs=>imgs.filter(i=>i.naturalWidth).length),3)
 await page.click('#generate')
 assert.equal(await page.innerText('#title'),'Round 02')
 assert.equal(await page.locator('#chips span').count(),6)
 await page.click('#tick')
 await page.waitForSelector('#beats .active')
 await page.click('#tick')
 await page.click('a[href="#dashboard"]')
 await page.selectOption('#task','recall')
 await page.fill('#goal','Remember three items')
 await page.click('#newBoard')
 assert.equal(await page.innerText('#concept'),'Remember three items')
 assert.equal(await page.isVisible('#makeWide'),false)
 assert.deepEqual(errors,[])
 const worker='https://context-generator-api.example.workers.dev'
 const code='a'.repeat(64)
 const calls=[]
 await page.route(worker+'/**',async route=>{
   const r=route.request()
   assert.equal(r.headers().authorization,'Bearer '+code)
   calls.push(r.url())
   const headers={'Access-Control-Allow-Origin':new URL(base).origin}
   if(r.url().endsWith('/image'))return route.fulfill({headers,path:'public/sample/candle.jpeg',contentType:'image/jpeg'})
   return route.fulfill({headers,json:{google:true,openai:true}})
 })
 await page.click('#settings')
 await page.fill('input[type=url]',worker)
 await page.fill('input[type=password]',code)
 await page.click('button:text-is("Connect")')
 await page.waitForSelector('[name=model]')
 await page.fill('[name=images]','1')
 await page.click('button:text-is("Save settings")')
 await page.click('a[href="#rounds"]')
 await page.click('#generate')
 await page.waitForSelector('#pictures img[src^="blob:"]')
 assert.deepEqual(calls,[worker+'/session',worker+'/image'])
 assert.equal(await page.evaluate(token=>JSON.stringify(localStorage).includes(token),code),false)
 await page.reload()
 await page.waitForSelector('#pictures img[src^="blob:"]')
 assert.deepEqual(errors.filter(e=>e!=='POST'),[])
 console.log('Pages smoke test passed')
} finally {await browser.close()}
