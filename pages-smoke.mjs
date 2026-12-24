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
 console.log('Pages smoke test passed')
} finally {await browser.close()}
