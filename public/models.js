export const models = {
  'gemini-3.1-flash-lite-image': ['1K'],
  'gemini-3.1-flash-image': ['0.5K','1K','2K','4K'],
  'gemini-nano-banana-2.1': ['1K','2K','4K'],
  'gemini-nano-banana-3': ['1K','2K','4K','8K'],
  'gpt-image-2.6-flare': ['1536x1024','1024x1024','1024x1536','1792x1008'],
  'gpt-image-2.6-sunburst': ['1536x1024','1024x1024','1024x1536','1792x1008']
}
export const ratios=['4:3','1:1','3:2','16:9','3:4']
export const defaults={model:Object.keys(models)[0],size:'1K',ratio:'4:3',images:3,seeds:3,words:6,strokes:4,steps:3,tones:2,style:'Surreal film photography'}
export const limits={images:[1,6],seeds:[2,5],words:[3,12],strokes:[3,6],steps:[2,5],tones:[2,6]}
export const styles=['Surreal film photography','Cut-paper collage','Gouache illustration','Vintage science fiction','Black and white photography']
export const dashboardModels=['gpt-6-luna','gemini-4-hydrogen']
