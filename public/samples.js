const prompts=[
  "Mountain, field, needle. A colossal polished silver sewing needle threaded with a long flowing bright red ribbon stands upright in a field of yellow alpine wildflowers, distant snowcapped peaks and rich cyan sky. Surreal analog color photograph, crisp sunny light, poetic and playful, bold centered composition, no text.",
  "Candle, thunder, signal. A single tiny red lighthouse shaped like a burning wax candle, melting wax sides, glowing flame, on an isolated jagged dark sea stack surrounded by crashing blue waves beneath towering peach thunderclouds at sunset. Surreal cinematic color film still, deep teal shadows, luminous warm light, no text.",
  "Ocean, time, travel. A bright orange vintage train snakes across an arched stone viaduct through a lush green coastal valley above a turquoise ocean. A gigantic pale cream planet with elegant thin slanted rings fills the pastel blue sky. Dreamlike retrofuturist travel photography, detailed, sunny, bold graphic composition, no text."
]
export const previousSamples=['mountain field needle','candle thunder signal','ocean time travel'].map((s,i)=>({
   words:s.split(' '),url:'./sample/'+s.split(' ')[0]+'.jpeg',prompt:prompts[i]
 }))
export const samples=[
  {
    "style": "Black and white photography",
    "topic": "action",
    "words": [
      "city",
      "shelter",
      "value"
    ],
    "prompt": "Black and white photography. Silver gelatin print, dramatic pools of black, bright highlights and fine grain. Strictly monochrome. Freeze a split second of movement along a strong diagonal. Starting point: a bicycle race through a fruit market. Reimagine the subject using these cues as integral details or events: city, shelter, value. One image, no captions, lettering or watermark.",
    "url": "./sample/race.jpeg"
  },
  {
    "style": "Clay miniatures",
    "topic": "wildlife",
    "words": [
      "system",
      "notice",
      "street"
    ],
    "prompt": "Clay miniatures. A handmade stop-motion set sculpted in coloured clay. Fingerprints, tiny props, soft studio shadows and a shallow depth of field. An intimate animal encounter at eye level. Starting point: an octopus opening a puzzle box. Reimagine the subject using these cues as integral details or events: system, notice, street. One image, no captions, lettering or watermark.",
    "url": "./sample/octopus.jpeg"
  },
  {
    "style": "Risograph",
    "topic": "fable",
    "words": [
      "tree",
      "compass",
      "glass"
    ],
    "prompt": "Risograph. Two-colour risograph. Fluorescent pink and deep indigo, offset layers, grainy dots and graphic shapes. Playful visual storytelling with exaggerated proportions and expressive poses. Starting point: a giant learning to sew. Reimagine the subject using these cues as integral details or events: tree, compass, glass. One image, no captions, lettering or watermark.",
    "url": "./sample/giant.jpeg"
  }
]
