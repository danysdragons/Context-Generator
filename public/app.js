import {samples,previousSamples} from './samples.js'
import {imageDefaults,topics,moods,realities} from './round-images.js'
import {privateSite,mobile,signIn,logout} from './mobile.js'
if(mobile)await signIn()
import {cloudPost,connect,disconnect,loadPicture} from './cloud.js'
import {staticRound,staticBoard} from './static.js'
const hosted=mobile||location.hostname.endsWith('.github.io')||!['/','/index.html'].includes(location.pathname)
let offline=hosted&&!mobile
const storeKey=name=>hosted?'context-generator.'+name:name
import {tasks,starterBoard} from './tasks.js'
import {imageRequest,windows} from './board-images.js'
import {displayMeter,stopMeter,toggleMeter} from './metronome.js'
import {dashboardModels,defaults,models,ratios,styles,limits} from './models.js'
import {gesture,odor,tones,glyph,pitches,attention,meter} from './content.js'
import {icon} from './icons.js'
const $=s=>document.querySelector(s)
const el=(tag,text,cls='')=>Object.assign(document.createElement(tag),{textContent:text,className:cls})
const starter={
 id:1, settings:defaults, words:['patient','bridge','watch','read','ivory','fragile'],
 pictures:samples,
 gesture:'Cup your hands as if holding water, lift them to your ear, then slowly open your fingers.',
 odor:'Sun-warmed pine needles after rain, with a faint trace of burnt sugar.',
 notes:tones(2)
}
let settings=JSON.parse(localStorage[storeKey('settings')]||'null')||{...defaults}
// Old settings didn't distinguish the default film look from a manual choice.
if(!settings.subjects&&settings.style==='Surreal film photography')settings.style=defaults.style
settings={...defaults,...settings}
settings.dashboardModel??=dashboardModels[0]
if(settings.strokes>6)settings.strokes=defaults.strokes
let rounds=JSON.parse(localStorage[storeKey('rounds')]||'null')||[starter]
// Upgrade previously saved rounds once, preserving their other prompts.
for(const r of rounds){
 if(!r.symbol||r.symbol[1].startsWith('M')){
   if(r.settings.strokes>6)r.settings.strokes=defaults.strokes
   r.symbol=glyph(r.settings.strokes)
 }
 if(!r.meter){
   r.meter=meter()
   r.attention=attention()
 }
}
let index=rounds.length-1,busy=false
if(showingBoard()){
 const remembered=rounds.findIndex(r=>r.id===Number(sessionStorage[storeKey('activeRound')]))
 if(remembered>=0)index=remembered
}
const current=()=>rounds[index]
const label=r=>'Round '+String(r.id).padStart(2,'0')
const save=()=>localStorage[storeKey('rounds')]=JSON.stringify(rounds)
const dialog=$('dialog'), body=$('#body')
function open(title,large=false){
 $('dialog h3').textContent=title
 body.replaceChildren()
 dialog.classList.toggle('large',large)
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover'))dialog.close()}
$('#logo').innerHTML=Array.from({length:12},(_,i)=>'<rect x="-2.6" y="-23" width="5.2" height="20" rx="1" transform="rotate('+i*30+')"/>').join('')
for(const b of document.querySelectorAll('[data-icon]')){
 b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon))
 if(b.textContent)b.setAttribute('aria-label',b.textContent)
}
async function post(path,data){
 if(hosted&&!offline)return cloudPost(path,data)
 if(offline){
   if(path==='draw')return staticRound(data,samples,previousSamples)
   if(path==='dashboard')return staticBoard(data)
   throw Error('Local server required')
 }
 const response=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!response.ok)throw Error('Request failed')
 return response.json()
}
function render(){
 const r=current()
 sessionStorage[storeKey('activeRound')]=r.id
 displayMeter(r.meter)
 $('#attention p').textContent=r.attention
 $('#title').textContent=label(r)
 $('#prev').disabled=!index
 $('#next').disabled=index===rounds.length-1
 $('#chips').replaceChildren(...r.words.map(w=>el('span',w)))
 $('#gesture p').textContent=r.gesture
 $('#odor p').textContent=r.odor
 const path=r.symbol.join('')
 const [x,y]=path.slice(1).split(' ')
 $('#art').innerHTML='<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path/><circle r="4" stroke="#fffefa" stroke-width="1" fill="var(--accent)"/></svg>'
 $('#art path').setAttribute('d',path)
 $('#art circle').setAttribute('cx',x)
 $('#art circle').setAttribute('cy',y)
 $('#art').title='Start at the orange dot and trace in one motion'
 $('#pitches').replaceChildren(...r.notes.map(w=>el('span',w)))
 $('#wave').innerHTML=Array.from({length:60},(_,i)=>{
   const t=i/60*r.notes.length
   const h=2+Math.sin(Math.PI*(t%1))*(10+9*Math.sin(i*3.9+pitches.indexOf(r.notes[Math.floor(t)])))
   return '<path stroke="currentColor" stroke-width="2.3" stroke-linecap="round" d="M'+(2+i*4)+' '+(22-h)+'v'+2*h+'"/>'
 }).join('')
 renderPictures()
}
function renderPictures(){
 hidePrompt()
 const r=current(),box=$('#pictures')
 box.style.gridTemplateColumns='repeat('+(r.pictures.length===4?2:Math.min(3,r.pictures.length))+',minmax(0,1fr))'
 box.replaceChildren(...r.pictures.map((p,i)=>{
   if(!p.url){
     const panel=el('div',p.error||'Creating image…','picture placeholder')
     if(p.error){
       const retry=el('button','Retry')
       retry.disabled=busy
       retry.onclick=()=>work(async()=>{await requestPicture(p,r)})
       panel.append(retry)
     }else panel.classList.add('loading')
     return panel
   }
   return pictureButton(p,'Image '+(i+1),p.words.join(', '),r.settings)
 }))
}
const tooltip=el('div')
tooltip.id='imagePrompt'
tooltip.role='tooltip'
tooltip.hidden=true
document.body.append(tooltip)
let tooltipTarget
function hidePrompt(){
 tooltip.hidden=true
 tooltipTarget?.removeAttribute('aria-describedby')
 tooltipTarget=null
}
function showPrompt(target,prompt){
 hidePrompt()
 tooltipTarget=target
 tooltip.textContent=prompt
 tooltip.hidden=false
 target.setAttribute('aria-describedby',tooltip.id)
 const rect=target.getBoundingClientRect()
 const left=rect.left+(rect.width-tooltip.offsetWidth)/2
 tooltip.style.left=Math.max(10,Math.min(left,innerWidth-tooltip.offsetWidth-10))+'px'
 const below=rect.bottom+8
 const above=rect.top-tooltip.offsetHeight-8
 tooltip.style.top=Math.max(8,Math.min(below+tooltip.offsetHeight>innerHeight&&above>0?above:below,innerHeight-tooltip.offsetHeight-8))+'px'
}
window.addEventListener('scroll',hidePrompt,true)
window.addEventListener('resize',hidePrompt)
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePrompt()})
function pictureButton(p,title,alt,s){
   const b=el('button','','picture')
   const img=new Image()
   loadPicture(img,p.url)
   img.alt=alt
   b.append(img)
   b.insertAdjacentHTML('beforeend','<span class="expand">'+icon('expand')+'</span>')
   b.onpointerenter=e=>{if(e.pointerType==='mouse')showPrompt(b,p.prompt)}
   b.onpointerleave=hidePrompt
   b.onfocus=()=>{if(b.matches(':focus-visible'))showPrompt(b,p.prompt)}
   b.onblur=hidePrompt
   b.onclick=()=>{
     hidePrompt()
     open(title,true)
     body.append(img.cloneNode(),el('small',p.prompt))
     body.append(el('small',[p.style,topics[p.topic],s.model,s.size,s.model.startsWith('gemini')?s.ratio:'','JPEG'].filter(Boolean).join(' · ')))
     const link=el('a','Download image')
     link.href=img.src
     link.download=p.url.split('/').pop()
     body.append(link)
   }
   return b
}
$('#art').onclick=()=>{open('Line art',true);body.append($('.glyph').cloneNode(true),el('small',$('#art').title))}
function go(i){stop();stopMeter();index=i;render()}
$('#prev').onclick=()=>go(index-1)
$('#next').onclick=()=>go(index+1)
$('#history').onclick=()=>{
 if(showingBoard()){
   open('Dashboard history')
   boards.forEach((card,i)=>{
     const b=el('button',card.title,'record')
     b.append(el('small',card.model))
     b.onclick=()=>{showBoard(i);dialog.close()}
     body.prepend(b)
   })
   return
 }
 open('History')
 rounds.forEach((r,i)=>{
   const b=el('button',label(r),'record')
   if(r.pictures[0].url){
     const thumb=new Image()
     loadPicture(thumb,r.pictures[0].url)
     b.append(thumb)
   }
   else b.append(el('small',r.words.slice(0,3).join(', ')))
   b.onclick=()=>{go(i);dialog.close()}
   body.prepend(b)
 })
}
async function work(fn){
 if(busy)return
 busy=true
 $('#status').textContent=''
 $('#generate').disabled=true
 $('#generate').innerHTML=icon('shuffle')+'Generating…'
 try{await fn();save()}catch{$('#status').textContent='Could not save or load the round. Check the local server and browser storage.'}
 finally{
   busy=false
   $('#generate').disabled=false
   $('#generate').innerHTML=icon('shuffle')+'Generate round'
   renderPictures()
 }
}
async function requestPicture(p,r){
 delete p.error
 renderPictures()
 try{Object.assign(p,await post('image',{...r.settings,prompt:p.prompt}))}
 catch{p.error='Cannot reach the local server.'}
 renderPictures()
 save()
}
$('#generate').onclick=()=>work(async()=>{
 const s={...settings}
 const previous=rounds.at(-1).pictures.map(({words,topic,style,idea})=>({words,topic,style,idea}))
 const r={...await post('draw',{...s,previous}),settings:s,id:rounds.at(-1).id+1,gesture:gesture(s.steps),odor:odor(),notes:tones(s.tones),symbol:glyph(s.strokes),attention:attention(),meter:meter()}
 rounds.push(r)
 if(rounds.length>100)rounds.shift()
 go(rounds.length-1)
 save()
 if(!offline)await Promise.all(r.pictures.map(p=>requestPicture(p,r)))
})
for(const r of rounds)for(const p of r.pictures)if(!p.url&&!p.error)p.error='Generation interrupted.'
for(const [key,fn] of Object.entries({words:async r=>{
 const excluded=r.pictures.flatMap(p=>p.words)
 const data=await post('draw',{...r.settings,exclude:excluded})
 return data.words
},symbol:r=>glyph(r.settings.strokes),notes:r=>tones(r.settings.tones),gesture:r=>gesture(r.settings.steps),odor,attention})){
 const b=el('button','','redraw')
 b.innerHTML=icon('refresh')
 b.title='Regenerate '+(key==='symbol'?'line art':key)
 b.onclick=async()=>{
   const r=current()
   if(key==='notes')stop()
   try{r[key]=await fn(r);save();render()}catch{$('#status').textContent='Could not refresh this prompt.'}
 }
 $('#'+key).append(b)
}
$('#settings').onclick=()=>{
 open('Settings')
 if(hosted)cloudSettings()
 const f=el('form')
 body.append(f)
 dialog.scrollTop=0
 if(!hosted&&['localhost','127.0.0.1'].includes(location.hostname)){
   const panel=el('div')
   f.append(panel)
   post('invite',{}).then(({code,url})=>{
     if(!code)return
     const link=el('a',url)
     link.href=url+'#pair='+code
     panel.append(el('h2','Local network'),link,el('p','Pairing code '+code),
       el('small','Enter this code on one device or share the link with it. Valid for 10 minutes. Use only on trusted Wi-Fi. Paired devices can use API credits.'))
   }).catch(()=>{})
 }
 const fields={}
 let selectedTopics
 function field(key,title,options){
   const l=el('label',title)
   const c=el(options?'select':'input')
   if(options)for(const o of options)c.add(new Option(o,o))
   else Object.assign(c,{type:'number',required:true,min:limits[key][0],max:limits[key][1]})
   c.value=settings[key]
   c.name=key
   l.append(c);f.append(l);fields[key]=c
 }
 if(!offline){
 field('dashboardModel','Dashboard model',dashboardModels)
 f.append(el('small','Mental dashboard uses one text request per generation.'))
 f.append(el('h2','Image settings'))
 field('model','Image model',Object.keys(models))
 field('size','Image size',models[settings.model])
 field('ratio','Aspect ratio',ratios)
 const hint=el('small')
 f.append(hint)
 function update(){
   const model=fields.model.value, sizes=models[model]
   fields.ratio.parentElement.style.display=model.startsWith('gpt')?'none':'flex'
   fields.size.replaceChildren(...sizes.map(v=>new Option(v,v)))
   fields.size.value=model===settings.model?settings.size:sizes.includes('1K')?'1K':sizes[0]
   fields.size.disabled=sizes.length===1
   hint.textContent=(sizes.length===1?'Flash Lite supports 1K JPEG only. ':'')+'Each new image uses the selected provider’s API credits.'
 }
 fields.model.onchange=update
 update()
 f.append(el('h2','Round image content'))
 field('style','Image style',styles)
 field('reality','Realism',realities)
 field('mood','Mood',moods)
 const group=el('fieldset','','subjects')
 group.append(el('legend','Subjects'),el('small','Choose one or more. Each round mixes your choices before repeating them.'))
 const grid=el('div')
 selectedTopics=[]
 for(const [value,title] of Object.entries(topics)){
   const item=el('label',title)
   const box=Object.assign(el('input'),{type:'checkbox',name:'subjects',value,checked:settings.subjects.includes(value)})
   selectedTopics.push(box)
   item.prepend(box)
   grid.append(item)
 }
 const toggle=el('button','Clear all')
 toggle.type='button'
 function updateChoices(){
   toggle.textContent=selectedTopics.every(c=>c.checked)?'Clear all':'Select all'
   selectedTopics[0].setCustomValidity(selectedTopics.some(c=>c.checked)?'':'Choose at least one subject.')
 }
 toggle.onclick=()=>{
   const checked=!selectedTopics.every(c=>c.checked)
   for(const box of selectedTopics)box.checked=checked
   updateChoices()
 }
 grid.onchange=updateChoices
 updateChoices()
 group.append(toggle,grid)
 f.append(group)
 for(const [key,title,placeholder] of [['include','Subject or theme','e.g. Life on a distant planet'],['avoid','Avoid','e.g. Vehicles, faces, neon colours']]){
   const l=el('label',title,'direction')
   const c=Object.assign(el('input'),{type:'text',name:key,maxLength:220,placeholder,value:settings[key]})
   l.append(c)
   fields[key]=c
   f.append(l)
 }
 const reset=el('button','Reset image preferences')
 reset.type='button'
 reset.onclick=()=>{
   for(const k of ['style','mood','reality','include','avoid'])fields[k].value=imageDefaults[k]
   for(const box of selectedTopics)box.checked=true
   updateChoices()
 }
 f.append(el('small','Optional directions apply to every image in new rounds and are sent to the image provider. Leave the theme blank for a different idea in each image.'),reset)
 }
 f.append(el('h2','Round settings'))
 const labels=['Images per round','Seed words per image','Displayed words','Line art segments','Gesture steps','Number of tones']
 Object.keys(limits).forEach((k,i)=>{if(!offline||i>=2)field(k,labels[i])})
 f.append(el('button','Save settings','primary saveSettings'))
 f.onsubmit=e=>{
   e.preventDefault()
   if(selectedTopics)settings.subjects=selectedTopics.filter(c=>c.checked).map(c=>c.value)
   for(const [k,c] of Object.entries(fields))settings[k]=c.type==='number'?Number(c.value):c.value
   localStorage[storeKey('settings')]=JSON.stringify(settings)
   updateTask()
   renderBoardImages()
   dialog.close()
   $(showingBoard()?'#boardStatus':'#status').textContent='Settings saved for the next generation.'
 }
}
let context,playing
$('#tick').onclick=()=>toggleMeter(context??=new AudioContext())
function stop(){
 if(playing){
   playing.abort()
   playing=null
 }
 $('#play').innerHTML=icon('play')
 $('#play').setAttribute('aria-label','Play tones')
 for(const s of $('#pitches').children)s.classList.remove('on')
}
$('#play').onclick=async()=>{
 if(playing)return stop()
 context??=new AudioContext()
 const controller=playing=new AbortController()
 await context.resume()
 if(controller.signal.aborted)return
 $('#play').innerHTML=icon('stop')
 $('#play').setAttribute('aria-label','Stop tones')
 for(const [i,note] of current().notes.entries()){
   if(controller.signal.aborted)return
   const s=$('#pitches').children[i]
   s.classList.add('on')
   const osc=context.createOscillator(),gain=context.createGain(),now=context.currentTime
   osc.type='sine'
   osc.frequency.value=440*2**(([0,2,4,5,7,9,11,12,14,16,17,19][pitches.indexOf(note)]-9)/12)
   gain.gain.setValueAtTime(0,now).linearRampToValueAtTime(.15,now+.018).setValueAtTime(.15,now+.5).linearRampToValueAtTime(0,now+.57)
   osc.connect(gain).connect(context.destination)
   controller.signal.addEventListener('abort',()=>osc.disconnect(),{once:true})
   osc.start();osc.stop(now+.58)
   await new Promise(resolve=>setTimeout(resolve,780))
   s.classList.remove('on')
 }
 if(playing===controller)stop()
}
stop()
render()
save()

const boards=JSON.parse(localStorage[storeKey('boards')]||'null')||[]
if(!boards.some(b=>b.task))boards.push({...starterBoard})
for(const [key,t] of Object.entries(tasks))$('#task').add(new Option(t.label,key))
function updateTask(){
 const t=tasks[$('#task').value]
 $('#goal').placeholder={
   focus:'Finish my draft without checking messages',
   plan:'Prepare for a weekend camping trip',
   decide:'Cycle or take the train to work?',
   recall:'Remember the three parts of my talk'
 }[$('#task').value]
 $('#taskHint').textContent=t.purpose+(offline?' Your goal stays in this browser.':' Your goal goes to '+settings.dashboardModel+' when you generate.')
}
$('#task').onchange=updateTask
const noteFields=[...windows,'outcome']
for(const key of noteFields){
 $('#'+key+'Note').oninput=e=>{
   selectedBoard.notes??={}
   selectedBoard.notes[key]=e.target.value
   try{
     localStorage[storeKey('boards')]=JSON.stringify(boards)
     $('#saveHint').textContent='Saved in this browser. Your answers stay here.'
   }catch{$('#saveHint').textContent='Storage full. These answers could not be saved.'}
 }
}
function showingBoard(){return location.hash==='#dashboard'}
function selectTab(){
 const board=showingBoard()
 $('#rounds').hidden=board
 $('#dashboard').hidden=!board
 if(board){stop();stopMeter()}
 for(const link of document.querySelectorAll('.tabs a')){
   if(link.hash===(board?'#dashboard':'#rounds'))link.setAttribute('aria-current','page')
   else link.removeAttribute('aria-current')
 }
 window.scrollTo(0,0)
}
let selectedBoard
const jobs=new WeakMap()
function renderBoardImages(){
 hidePrompt()
 const card=selectedBoard
 const state=jobs.get(card)||{}
 const pending=k=>state[k]==='pending'
 const windowsButton=$('#makeWindows'),wideButton=$('#makeWide')
 windowsButton.disabled=windows.some(pending)
 wideButton.disabled=pending('wide')
 windowsButton.textContent=windowsButton.disabled?'Creating window images…':windows.some(k=>card.images?.[k])?'Regenerate 3 window images':'Generate 3 window images'
 wideButton.textContent=wideButton.disabled?'Creating wide image…':card.images?.wide?'Regenerate wide image':'Generate wide image'
 const format=settings.model.startsWith('gpt')?settings.size:settings.size+' · '+settings.ratio
 $('#boardImageSettings').textContent=[settings.model,card.task?'Simple visual aids':settings.style,format,'Wide view uses 16:9'].join(' · ')
 for(const slot of [...windows,'wide']){
   const box=$('#'+slot+'View')
   box.replaceChildren()
   const pic=card.images?.[slot]
   if(pic){
     const title=slot==='wide'?'Wide view':slot[0].toUpperCase()+slot.slice(1)+' window'
     const b=pictureButton(pic,title,slot==='wide'?card.concept:card[slot],pic)
     b.style.aspectRatio=pic.model.startsWith('gpt')?pic.size.replace('x','/'):pic.ratio.replace(':','/')
     box.append(b)
   }
   if(pending(slot))box.append(el('div','Creating image…','imageProgress loading'))
   else if(state[slot]){
     const retry=el('button','Retry')
     retry.onclick=()=>generateBoardImages([slot])
     const msg=el('div',state[slot],'imageProgress')
     msg.append(retry)
     box.append(msg)
   }
 }
}
async function generateBoardImages(slots){
 const card=selectedBoard
 const state=jobs.get(card)||{}
 jobs.set(card,state)
 for(const slot of slots)state[slot]='pending'
 renderBoardImages()
 await Promise.all(slots.map(async slot=>{
   const request=imageRequest(card,slot,settings)
   try{
     const result=await post('image',request)
     if(result.url){
       card.images??={}
       card.images[slot]={...request,url:result.url}
       delete state[slot]
       try{localStorage[storeKey('boards')]=JSON.stringify(boards)}
       catch{$('#boardStatus').textContent='Images generated, but browser storage is full.'}
     }else state[slot]=result.error||'Image unavailable.'
   }catch{state[slot]='Cannot reach the image generator.'}
   if(card===selectedBoard)renderBoardImages()
 }))
}
$('#makeWindows').onclick=()=>generateBoardImages(windows)
$('#makeWide').onclick=()=>generateBoardImages(['wide'])
function showBoard(i){
 selectedBoard=boards[i]
 renderBoardImages()
 const card=boards[i]
 const t=tasks[card.task]
 $('#task').value=card.task||'focus'
 $('#goal').value=card.goal||''
 updateTask()
 $('#routineLabel').lastChild.textContent=t?'How to use it':'Follow the connection'
 $('#cueLabel').lastChild.textContent=t?'Return cue':'Shared detail'
 for(const [j,key] of windows.entries()){
   $('#'+key+'Role').textContent=t?.roles[j]||''
   $('#'+key+'Question').textContent=card[key+'Question']||t?.questions[j]||''
 }
 for(const key of noteFields){
   const input=$('#'+key+'Note')
   input.value=card.notes?.[key]||''
   input.parentElement.hidden=!t
 }
 $('#result').hidden=!t
 $('#outcome').textContent=card.outcome||''
 $('#saveHint').textContent='Answers are saved in this browser and never sent to the models.'
 $('#boardTitle').textContent=card.title
 $('#source').textContent='Dashboard '+String(i+1).padStart(2,'0')+' · '+(t?t.label+' · ':'')+card.model
 for(const k of ['concept','left','front','right','connection','anchor'])$('#'+k).textContent=card[k]
}
$('#newBoard').onclick=async()=>{
 const button=$('#newBoard'),status=$('#boardStatus')
 const model=settings.dashboardModel
 const task=$('#task').value,goal=$('#goal').value.trim()
 $('#task').disabled=$('#goal').disabled=true
 button.disabled=true
 button.textContent='Generating…'
 status.textContent=offline?'Preparing dashboard…':'Imagining three windows with '+model+'…'
 try{
   const card=await post('dashboard',{model,task,goal})
   if(card.error){status.textContent=card.error;return}
   boards.push(card)
   if(boards.length>100)boards.shift()
   showBoard(boards.length-1)
   status.textContent=''
   try{localStorage[storeKey('boards')]=JSON.stringify(boards)}
   catch{status.textContent='Dashboard created, but browser storage is full.'}
 }catch{status.textContent='Cannot reach the dashboard generator. Check the local server.'}
 finally{
   $('#task').disabled=$('#goal').disabled=false
   button.disabled=false
   button.innerHTML=icon('shuffle')+'Generate dashboard'
 }
}
function updateEdition(){
 $('.edition').textContent=mobile?'Signed in · Private generator · AI requests use provider credits.':offline?'Browser edition · Sample images and built-in exercises. Connect a private Worker in Settings for AI generation.':'Connected to your Worker · AI generation uses provider credits. Reload to disconnect.'
 $('.boardActions').style.display=offline?'none':''
 $('#boardImageSettings').style.display=offline?'none':''
 updateTask()
}
function cloudSettings(){
 if(mobile){
   const button=el('button','Sign out')
   button.onclick=async()=>{
     try{stop();stopMeter();await logout()}
     catch{button.textContent='Sign out failed. Retry'}
   }
   body.append(button)
   return
 }
 const link=el('a','Open private app with passkey','mobileSignIn')
 link.href=privateSite+'/'
 body.append(link)
 const panel=el('form')
 panel.append(el('h2','Private Worker'))
 body.append(panel)
 if(!offline){
   panel.append(el('button','Disconnect'))
   panel.onsubmit=e=>{
     e.preventDefault()
     disconnect()
     offline=true
     updateEdition()
     dialog.close()
   }
   return
 }
 const endpoint=el('input')
 endpoint.type='url'
 endpoint.required=true
 endpoint.placeholder='https://context-generator-api.…workers.dev'
 endpoint.value=localStorage.getItem('context-generator.endpoint')||privateSite
 const code=el('input')
 code.type='password'
 code.autocomplete='off'
 code.required=true
 for(const [title,input] of [['Worker URL',endpoint],['App code',code]]){
   const label=el('label',title)
   input.style.width='63%'
   label.append(input)
   panel.append(label)
 }
 const hint=el('small','Use your private app code only. Never enter API keys. The code stays in memory until you reload.')
 const submit=el('button','Connect','primary')
 panel.append(hint,submit)
 panel.onsubmit=async e=>{
   e.preventDefault()
   submit.disabled=true
   try{
     await connect(endpoint.value,code.value.trim())
     code.value=''
     offline=false
     updateEdition()
     dialog.close()
     $('#settings').click()
   }catch(err){hint.textContent=err.message;submit.disabled=false}
 }
}
if(hosted){
 $('.tabs').after(el('small','','wrap edition'))
 updateEdition()
}
window.addEventListener('hashchange',selectTab)
showBoard(boards.length-1)
selectTab()
