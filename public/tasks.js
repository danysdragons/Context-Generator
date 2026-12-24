// Each position has a stable job, even when the imagery changes.
export const tasks={
  focus:{
    label:'Stay focused',
    roles:['Set aside','Do now','Check progress'],
    purpose:'Keep distractions available without losing your place in the current task.',
    questions:['What can wait until later?','What one action needs your attention?','What will tell you it’s time to pause?']
  },
  plan:{
    label:'Plan a task',
    roles:['Get ready','Start here','Check the result'],
    purpose:'Turn an intention into a first step with a clear test for completion.',
    questions:['What must be on hand first?','What is the first visible action?','How will you know it worked?']
  },
  decide:{
    label:'Make a decision',
    roles:['First option','Deciding factor','Alternative'],
    purpose:'Compare two options against the same important criterion and identify what would change your choice.',
    questions:['What does the first option offer?','What matters most in this choice?','How does the alternative compare?']
  },
  recall:{
    label:'Remember something',
    roles:['First cue','Second cue','Final cue'],
    purpose:'Organize material into three memorable chunks, then test recall without looking.',
    questions:['What belongs with the first cue?','What belongs with the middle cue?','What belongs with the last cue?']
  }
}

export const starterBoard={
  model:'Built-in',task:'focus',title:'Return to one task',
  concept:'Picture three places on a desk. Use them to set interruptions aside and find your way back to the exact next action.',
  left:'Imagine a blue tray. Slip each unrelated thought into it as a separate card. You can come back to those cards later.',
  front:'A pool of light falls on one sheet of paper. Put only the next small action in the light, such as writing the opening sentence.',
  right:'Picture a green check box. Leave it open until you reach a specific stopping point, such as finishing the first paragraph.',
  connection:'When your attention wanders, put the thought in the tray. Return to the lit sheet and name your next action. Check the box only when you reach your stopping point.',
  anchor:'The circle of light marks the one action to return to.',
  outcome:'What will you do the next time you return to this task?'
}
