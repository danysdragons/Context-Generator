// Different techniques within a family still share a visual language.
// Deal a different family to each slot before choosing a specific medium.
export const mixedStyle='Mix styles'
const media=[
 {
  'Surreal film photography':'Analog colour negative, tactile grain, a plausible scene with one impossible physical detail.',
  'Black and white photography':'Silver gelatin print, dramatic pools of black, bright highlights and fine grain. Strictly monochrome.',
  'Documentary photography':'Candid colour street photograph, available light, unposed expressions, slight motion blur and imperfect framing.'
 },
 {
  'Cut-paper collage':'Hand-cut coloured paper, curled edges and layered cast shadows. Cobalt, vermilion and warm ivory.',
  'Clay miniatures':'A handmade stop-motion set sculpted in coloured clay. Fingerprints, tiny props, soft studio shadows and a shallow depth of field.',
  'Textile art':'Appliqué and embroidery on heavy linen. Thick ochre yarn, moss green felt, visible running stitches and loose threads.'
 },
 {
  'Gouache illustration':'Opaque gouache on board. Broad angular brushwork and flat planes of tomato red, apricot and inky blue.',
  'Watercolour':'Loose translucent watercolour on cold-pressed paper, pale mineral washes, wet edges and generous untouched white space.',
  'Oil painting':'Thick palette-knife oils, visible ridges of paint, deep umber shadows and concentrated warm light.'
 },
 {
  'Linocut':'Rough hand-carved linocut in black ink on straw-coloured paper. Bold silhouettes and rhythmic gouged lines.',
  'Risograph':'Two-colour risograph. Fluorescent pink and deep indigo, offset layers, grainy dots and graphic shapes.',
  'Woodblock print':'Hand-printed woodblock, fine dark outlines, visible woodgrain, graduated jade and rust inks.'
 },
 {
  'Vintage science fiction':'1970s science fiction illustration, precise airbrush gradients, chrome reflections and electric violet against black.',
  'Pixel art':'Low-resolution pixel art. Chunky square pixels, sharp stepped contours, deliberate dithering and a limited arcade palette.',
  'Low-poly 3D':'Stylized low-poly 3D render. Faceted geometry, matte pastel surfaces and long lilac shadows.'
 },
 {
  'Ink wash':'Expressive black ink wash, sweeping calligraphic brush marks and misty negative space, a single red accent.',
  'Coloured pencil':'Layered coloured pencil on dark paper. Bright overlapping hatching, soft edges and glints of lemon yellow.',
  'Charcoal drawing':'Smudged charcoal and white chalk on grey paper. Gestural contours and bold erased highlights.'
 }
]
const techniques=Object.assign({},...media)
export const styles=[mixedStyle,...Object.keys(techniques)]

// Subject, action and viewpoint go together so small subjects and large
// environments each get an appropriate composition.
const subjects={
 portrait:['Tightly cropped character portrait, attention on the eyes and hands','a beekeeper lifting a veil','a masked carnival performer backstage','a jeweller examining a strange find','a diver removing a helmet'],
 wildlife:['An intimate animal encounter at eye level','two ravens exchanging a gift','a fox testing thin ice','an octopus opening a puzzle box','an elephant calf imitating its mother'],
 stillLife:['Overhead still life, clues to a recent event arranged on a surface','a magician’s half-packed suitcase','a breakfast interrupted by a power cut','a torn map in a watchmaker’s workshop','the contents of a deep-sea explorer’s pockets'],
 architecture:['A vast architectural space seen from far below, strong converging lines','a multistorey greenhouse built around a lift','a flooded underground theatre','a library carved into a salt mine','a railway station suspended from cables'],
 action:['Freeze a split second of movement along a strong diagonal','a bicycle race through a fruit market','a goalkeeper diving in the rain','a stampede of runaway parade floats','a dancer leaping through a curtain of beads'],
 abstract:['Nonfigurative, edge-to-edge composition with no horizon or literal scenery','a rigid lattice dissolving into a flowing current','two opposing rhythms colliding','a quiet centre surrounded by explosive fragments','a spiral splitting into nested echoes'],
 miniature:['Extreme macro view, a hidden world magnified until it fills the frame','a beetle crossing a cracked seed pod','crystals forming on a rusty spring','mushroom gills sheltering tiny luminous eggs','a bubble caught between woven threads'],
 gathering:['A busy ensemble scene, multiple small interactions at different depths','a midnight auction of peculiar objects','a village preparing for a kite festival','an orchestra rehearsing in a laundromat','a crowded ferry in a sudden squall'],
 invention:['A single intricate invention in profile against a spare backdrop, inner workings exposed','a clockwork pollinator','a portable cloud collector','a musical instrument operated by tides','a mechanical kitchen for tiny chefs'],
 landscape:['A sweeping aerial view with tiny details conveying scale','salt flats crossed by a mysterious procession','floating farms in a river delta','a glacier revealing the remains of a city','a canyon threaded with hanging gardens'],
 interior:['Frame the scene through a doorway, quiet and lived-in, nobody present','a botanist’s cabin after a storm','an abandoned hotel lobby reclaimed by birds','a secret room beneath a bakery','a night train compartment left in a hurry'],
 fable:['Playful visual storytelling with exaggerated proportions and expressive poses','a snail delivering an urgent parcel','a giant learning to sew','two shadows arguing over their owner','a bear running a lost property desk']
}

export const topics={
 portrait:'Portraits',wildlife:'Animals',stillLife:'Still life',architecture:'Architecture',
 action:'Action',abstract:'Abstract',miniature:'Close-ups',gathering:'Crowds',
 invention:'Inventions',landscape:'Landscapes',interior:'Interiors',fable:'Fables'
}
export const moods=['Mix moods','Quiet and reflective','Playful','Uncanny','Dramatic','Joyful','Melancholy','Tense']
export const realities=['Mix realism','Realistic','Dreamlike','Fantastical']
export const imageDefaults={style:mixedStyle,subjects:Object.keys(topics),mood:moods[0],reality:realities[0],include:'',avoid:''}

function pick(list){
 return list[Math.floor(Math.random()*list.length)]
}

// Use every available option before repeating one. When the pool is
// restricted, prefer unseen options before reusing the previous round.
function deal(values,avoid,n){
 const pool=[]
 return Array.from({length:n},()=>{
   if(!pool.length)pool.push(...values)
   const fresh=pool.filter(v=>!avoid.includes(v))
   const value=pick(fresh.length?fresh:pool)
   pool.splice(pool.indexOf(value),1)
   return value
 })
}

export function roundPictures(settings,seeds){
 const {images,seeds:count,style,previous=[],subjects:selected,mood,reality,include,avoid}={...imageDefaults,...settings}
 const recent=Array.isArray(previous)?previous.slice(0,6):[]
 const used=recent.map(p=>p?.style)
 const allowed=Object.keys(subjects).filter(t=>selected.includes(t))
 const categories=deal(allowed.length?allowed:Object.keys(subjects),recent.map(p=>p?.topic),images)
 const families=deal(media,[],images)
 const tones=deal(moods.slice(1),[],images)
 const modes=deal(realities.slice(1),[],images)
 const usedIdeas=recent.map(p=>p?.idea)
 return categories.map((topic,i)=>{
   const words=seeds.slice(i*count,(i+1)*count)
   const choices=Object.keys(families[i]).filter(s=>!used.includes(s))
   const medium=style===mixedStyle?pick(choices.length?choices:Object.keys(families[i])):style
   const [view,...scenes]=subjects[topic]
   const idea=deal(scenes,usedIdeas,1)[0]
   usedIdeas.push(idea)
   const tone=mood===moods[0]?tones[i]:mood
   const mode=reality===realities[0]?modes[i]:reality
   const realistic=mode==='Realistic'
   const technique=realistic&&medium==='Surreal film photography'?'Analog colour negative, tactile grain, an unusual but physically plausible perspective.':techniques[medium]
   const prompt=[
     medium+'. '+technique,
     'Subject category: '+topics[topic]+'. '+view+'.',
     tone+' mood. '+(realistic?'Keep the scene physically plausible. Interpret any fantasy elements as real-world props or performances.':mode+' interpretation.'),
     include.trim()?'Primary subject or theme: '+include.trim()+'.':'Starting point: '+idea+'.',
     (topic==='abstract'?'Translate these cues into shape, texture and rhythm':'Weave these cues into supporting details or associations')+': '+words.join(', ')+'.',
     avoid.trim()?'Exclude '+avoid.trim()+', even if suggested by the cues or examples.':'',
     'One image, no captions, lettering or watermark.'
   ].filter(Boolean).join(' ')
   return {style:medium,topic,idea,words,prompt}
 })
}
