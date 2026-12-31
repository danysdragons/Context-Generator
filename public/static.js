import {starterBoard,tasks} from './tasks.js'

// A small vocabulary drawn from the sibling random-words generator.
export const vocabulary='puzzle beauty brave city lively strong desert weather garden heart village follow echo temple plant nature child morning language silver fresh color vivid camera make change warm quiet clean open candle community fragile legend play world move transform recipe forest mountain teacher school anchor chamber artist resolve market castle solve travel listen watch country ocean horizon night whisper sacred escape valley imagine basket flower protect patient ancient bright wild modern path harvest green corner answer invent group people breeze event gentle lost dream company mirror strange journey area cloud canyon home engine notice meadow flame'.split(' ')

export function staticRound(settings,samples,other){
 const pictures=[...samples]
 if(other?.length)pictures[Math.floor(Math.random()*pictures.length)]=other[Math.floor(Math.random()*other.length)]
 for(let i=pictures.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[pictures[i],pictures[j]]=[pictures[j],pictures[i]]
 }
 const exclude=settings.exclude||pictures.flatMap(p=>p.words)
 const pool=vocabulary.filter(w=>!exclude.includes(w))
 const words=Array.from({length:settings.words},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 return {pictures,words}
}

const templates={
 focus:starterBoard,
 plan:{
   title:'Prepare the workbench',
   left:'Gather the essentials on a tray. Picture the empty space where a missing item belongs.',
   front:'Place one tool on the workbench. Imagine the first change you can make with it.',
   right:'Picture a finished example on a shelf. Pick one detail that will tell you the work is ready.',
   connection:'Check the tray, rehearse the first move, then compare the result with the example. If something is missing, start there.',
   anchor:'The tool in the middle points to the next move.',
   outcome:'What is your plan, in one sentence?'
 },
 decide:{
   title:'Weigh two options',
   left:'Place a token for your first option on the left pan of a scale.',
   front:'Picture the pivot. Name one criterion that matters and use it to judge both options.',
   right:'Put the alternative on the right pan. Imagine which option carries more weight on that criterion.',
   connection:'Compare the two sides using the same measure. If they balance, name one fact that could break the tie.',
   anchor:'The pivot reminds you to use one criterion at a time.',
   outcome:'Which option will you choose, or what do you need to find out?'
 },
 recall:{
   title:'Walk through three rooms',
   left:'Picture a blue door and hang an object representing the first idea on its handle.',
   front:'Imagine a bright table. Place a striking reminder of the second idea on it.',
   right:'Picture a window framing an image of the final idea.',
   connection:'Look away. Revisit the door, table and window in order. Say each idea from memory, then check your answers.',
   anchor:'Start again at the blue door whenever you lose your place.',
   outcome:'Which cue was hardest to recall, and how could you improve it?'
 }
}
export function staticBoard({task,goal}){
 const template=templates[task]
 return {...template,task,goal,model:'Built-in',concept:goal.trim()||tasks[task].purpose}
}
