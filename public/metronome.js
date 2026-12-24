import {accent} from './content.js'
import {icon} from './icons.js'

const button=document.querySelector('#tick')
const strip=document.querySelector('#beats')
const sounds={
 wood:['wood',1],key:['key',1],deep:['wood',.68],bright:['key',1.35]
}
let session,pattern
const samples=new Map()

function playback(active){
 button.innerHTML=icon(active?'stop':'play')
 button.setAttribute('aria-label',active?'Stop metronome':'Start metronome')
}
export function displayMeter(m){
 if(m===pattern)return
 stopMeter()
 pattern=m
 document.querySelector('#speed').textContent=m.bpm+' BPM · '+m.beats+'/4'
 strip.replaceChildren(...Array.from({length:m.beats},(_,i)=>{
   const mark=document.createElement('span')
   mark.className=i===0?'strong':accent(m.beats,i)>.5?'secondary':''
   return mark
 }))
}
export function stopMeter(){
 if(session){
   clearInterval(session.timer)
   cancelAnimationFrame(session.frame)
   session.bus.disconnect()
   session=null
 }
 for(const mark of strip.children)mark.classList.remove('active')
 playback(false)
}
export async function toggleMeter(ctx){
 if(session)return stopMeter()
 const state=session={bus:ctx.createGain()}
 state.bus.connect(ctx.destination)
 playback(true)
 const {beats,bpm,sound}=pattern
 const [file,rate]=sounds[sound]
 try{
   await ctx.resume()
   if(!samples.has(file)){
     const response=await fetch('./'+file+'.wav')
     if(!response.ok)throw Error()
     samples.set(file,await ctx.decodeAudioData(await response.arrayBuffer()))
   }
 }catch{
   if(session===state){
     stopMeter()
     document.querySelector('#status').textContent='Could not load the metronome sound. Check the local server.'
   }
   return
 }
 if(session!==state)return
 const start=ctx.currentTime+.05,period=60/bpm
 let next=0,shown=-1
 function schedule(){
   const now=ctx.currentTime
   // Skip elapsed beats if the browser suspended timers.
   next=Math.max(next,Math.ceil((now-start)/period))
   while(start+next*period<now+.15){
     const i=next%beats
     const source=ctx.createBufferSource(),level=ctx.createGain()
     source.buffer=samples.get(file)
     source.playbackRate.value=rate*(i===0?1.3:1)
     level.gain.value=accent(beats,i)
     source.connect(level).connect(state.bus)
     source.start(start+next*period)
     next++
   }
 }
 function draw(){
   const i=Math.floor((ctx.currentTime-start)/period)%beats
   if(i!==shown){
     strip.children[shown]?.classList.remove('active')
     strip.children[i]?.classList.add('active')
     shown=i
   }
   state.frame=requestAnimationFrame(draw)
 }
 schedule()
 state.timer=setInterval(schedule,30)
 draw()
}
window.addEventListener('pagehide',stopMeter)
