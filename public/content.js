const pick=a=>a[Math.floor(Math.random()*a.length)]
function sample(a,n){
 const copy=[...a]
 return Array.from({length:n},()=>copy.splice(Math.floor(Math.random()*copy.length),1)[0])
}
export function gesture(n){
 const first=pick(['Cup both hands at your chest','Hold one palm up like a tray','Raise two fingers beside your cheek','Cross your wrists loosely','Make a small circle with your thumb and forefinger','Hold your hands as if cradling a bird'])
 const moves=sample(['trace a slow spiral in the air','tilt your head to one side','tap your shoulder twice','draw an invisible curtain aside','turn your palms outward','follow your thumb with your eyes','bring your fingertips together','lift one elbow like a wing'],n-2)
 const end=pick(['let your hands fall like leaves','flick an invisible drop from your fingers','open both hands like a book','freeze for a breath','point toward the floor','blow a speck of dust off your palm'])
 return [first,...moves,'then '+end].join(', ')+'.'
}
export function odor(){
 return pick(['Freshly cracked cedar','Hot pavement after rain','A damp wool coat','Bitter orange peel','Warm beeswax','Crushed mint leaves','A box of old photographs','Woodsmoke on cold air','Sun-warmed hay','Wet clay','Dark roasted coffee','Pine needles underfoot'])+
 pick([', with a faint trace of ',', cut through by the sharp scent of ',', giving way to ', ' and a lingering hint of '])+
 pick(['burnt sugar','sea salt','bruised basil','match smoke','ripe pears','leather polish','cold iron','lemon zest','cloves','vanilla','black pepper','fresh ink'])+'.'
}
export const pitches=['C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5']
export const tones=n=>sample(pitches,n)

// A continuous, open stroke. Each family keeps wide gaps between turns.
export function glyph(n){
 const family=pick(['wave','curl','switchback'])
 const flipX=pick([1,-1]), flipY=pick([1,-1]), transpose=Math.random()<.4
 const points=Array.from({length:n+1},(_,i)=>{
   const t=i/n
   let x=78*t-39, y
   if(family==='wave') y=(i===0||i===n)?0:(i%2?1:-1)*(20+Math.random()*10)
   if(family==='curl'){
     const a=t*Math.PI*(1.1+.22*n)
     const radius=43-28*t
     x=radius*Math.cos(a)
     y=radius*Math.sin(a)
   }
   if(family==='switchback')y=[-29,-29,29,29][i%4]
   return transpose?[y*flipY,x*flipX]:[x*flipX,y*flipY]
 })
 // Interpolate with shared tangents so the hand never has to stop at a corner.
 const pair=p=>p.map(v=>(50+v).toFixed(1)).join(' ')
 const handle=(i,d)=>pair(points[i].map((v,j)=>v+d*((points[i+1]||points[i])[j]-(points[i-1]||points[i])[j])/6))
 return points.slice(1).map((p,i)=>(i?'':'M'+pair(points[0]))+' C'+handle(i,1)+' '+handle(i+1,-1)+' '+pair(p))
}

export function attention(){
 const side=pick(['left','right'])
 const opposite=side==='left'?'right':'left'
 const distance=pick(['30 cm','half a metre','one metre'])
 const start=pick([distance+' to the '+side+' of your '+pick(['waist','knees','shoulders']),distance+' in front of your '+pick(['chest','forehead','navel']),distance+' behind your '+side+' shoulder'])
 const middle=pick(['the base of your neck','your '+side+' ear','the centre of your chest','the space between your eyebrows','your '+opposite+' hip'])
 const end=pick(['curve upwards to the '+opposite,'spiral out towards the '+side,'sweep down to the floor in front of you','trace a wide arc over your head','drift straight back into the space behind you'])
 return 'Rest your attention '+start+'. Let it glide to '+middle+', then '+end+'.'
}
// Pick the range first so the wider fast ranges don't crowd out slow tempos.
const tempoRanges=[[20,49],[50,79],[80,119],[120,179],[180,240]]
export function meter(){
 const [low,high]=pick(tempoRanges)
 const bpm=low+Math.floor(Math.random()*(high-low+1))
 return {bpm,beats:pick([3,4]),sound:pick(['wood','key','deep','bright'])}
}
export function accent(beats,i){
 return i===0?1:beats===4&&i===2?.72:.46
}
