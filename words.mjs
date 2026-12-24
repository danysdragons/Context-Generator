import { rolldown } from '../random-words/node_modules/rolldown/dist/index.mjs'
import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'

// Bundle the sibling app's TypeScript and safety metadata without writing to it.
const bundle = await rolldown({input:'./word-entry.ts'})
const {output} = await bundle.generate({format:'esm'})
const {generateSets, DEFAULT_FILTERS} = await import('data:text/javascript;base64,'+Buffer.from(output[0].code).toString('base64'))
await bundle.close()
const db = new DatabaseSync('../random-words/public/data/words.sqlite',{readOnly:true})
const pool = db.prepare(`SELECT word, family_key AS familyKey, quality_score AS qualityScore, pos
 FROM words WHERE word=lemma AND length BETWEEN 4 AND 9 AND dialect_us=1
 AND word NOT GLOB '*[^a-z]*' AND commonness='common' AND pos IN ('noun','adjective','verb')
 AND frequency_band IN ('core','familiar') AND offensive_hint=0 AND proper_noun_hint=0 AND acronym_hint=0 AND quality_score>=70`).all()
db.close()
export function draw(n, nouns=false, exclude=[]){
 const candidates=pool.filter(w=>(!nouns||w.pos==='noun')&&!exclude.includes(w.word))
 const [set]=generateSets(candidates,[],{...DEFAULT_FILTERS,wordsPerSet:n,setCount:1,seed:randomUUID()})
 return set.words.map(w=>w.word)
}
