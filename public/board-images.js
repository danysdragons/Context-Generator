import {tasks} from './tasks.js'
export const windows=['left','front','right']

export function imageRequest(card,slot,settings){
 const {style,model}=settings
 const wide=slot==='wide'
 const size=wide&&model.startsWith('gpt')?'1792x1008':settings.size
 const ratio=wide?'16:9':settings.ratio
 const task=tasks[card.task]
 if(task){
   const cue=k=>task.roles[windows.indexOf(k)]+' — '+card[k]
   const layout=wide
     ? 'One coherent visual aid with three equally spaced regions on a common baseline. Left: '+cue('left')+' Centre: '+cue('front')+' Right: '+cue('right')
     : 'Only one isolated mental cue for the '+slot+' window. '+cue(slot)
   const prompt=`Create a clear instructional memory aid. Purpose: ${card.concept} ${layout}. Visual reminder: ${card.anchor}. Make the function obvious from shape and placement. Use simple, bold silhouettes, consistent scale and a plain background. Show only the relevant objects, with no decorative scenery, lettering, invented measurements or numbers. Keep the visual language easy to redraw from memory.`
   return {model,size,ratio,prompt}
 }
 const scene=wide
   ? `One continuous wide panorama viewed at eye level. Arrange the three focal points in order across the landscape, with natural transitions and consistent scale and light. Left third: ${card.left} Centre: ${card.front} Right third: ${card.right} Visual link: ${card.connection}`
   : `Show only this view of the world, with a single clear focal point: ${card[slot]}`
 const prompt=`${style}. World: ${card.concept} Shared visual motif: ${card.anchor}. ${scene} Depict a single moment. Full bleed. No written words, interface, frames, panels or dividers.`
 return {model,size,ratio,prompt}
}
