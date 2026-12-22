const select = id => document.getElementById(id)
const audio = select('track'), play = select('play'), seek = select('seek')
const choose = select('choose'), calendar = select('calendar')
const format = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2,'0')
let duration = Number(seek.max), weekLength, labels = [], hover = -1, active = -1

function tick(){
  const now = audio.currentTime
  seek.value = now
  seek.style.setProperty('--pos',100*now/duration+'%')
  select('elapsed').textContent = format(now)
  seek.setAttribute('aria-valuetext', format(now)+' of '+format(duration))
  if (!labels.length) return
  const index = Math.min(labels.length-1, Math.floor(now/weekLength))
  if (active===index) return
  calendar.children[active]?.classList.remove('current')
  active = index
  calendar.children[active].classList.add('current')
  choose.value = active
  choose.setAttribute('aria-valuetext',labels[active])
  select('week').textContent = labels[hover] || labels[active]
}
function setState(){
  const paused = audio.paused
  document.body.classList.toggle('playing', !paused)
  play.title = paused?'Play':'Pause'
  play.setAttribute('aria-label',play.title)
  play.querySelector('path').setAttribute('d',paused?'M6 3v18l15-9Z':'M5 4h5v16H5ZM14 4h5v16h-5Z')
}
function warn(){
  select('message').textContent='Playback was interrupted. Try again or download the MP3.'
}
async function toggle(){
  if (!audio.paused) return audio.pause()
  select('message').textContent=''
  try {await audio.play()} catch(err){if(err.name!=='AbortError')warn()}
}
function jump(t){
  audio.currentTime=t
  tick()
}
function metadata(){
  if(!Number.isFinite(audio.duration)) return
  duration=audio.duration
  seek.max=duration
  select('duration').textContent=format(duration)
}
play.addEventListener('click',toggle)
select('restart').addEventListener('click',()=>jump(0))
audio.addEventListener('loadedmetadata',metadata)
audio.addEventListener('error',warn)
audio.addEventListener('timeupdate',tick)
audio.addEventListener('seeked',tick)
audio.addEventListener('pause',setState)
audio.addEventListener('play',setState)
seek.addEventListener('input',()=>jump(Number(seek.value)))
document.addEventListener('keydown',e=>{
  if(e.code==='Space' && e.target===document.body){
    e.preventDefault()
    if(!e.repeat) toggle()
  }
})
metadata()

function loadScore({start,weeks,bpm}){
  const colors=['#302d4e','#6655ac','#9478de','#d88cc7','#fe987c','#ffaa66','#ffcf76','#fff1bc']
  const date = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
  weekLength=120/bpm
  weeks.forEach((week,i)=>{
    const first=Date.parse(start)+i*7*86400000
    const count=[...week].reduce((a,n)=>a+Number(n),0)
    labels.push(date.formatRange(first,first+6*86400000)+' · '+count+' contribution'+(count===1?'':'s'))
    const col=document.createElement('div')
    col.className='week'
    for(const n of week){
      const cell=document.createElement('div')
      cell.className='day'
      cell.style.setProperty('--color',colors[n])
      col.append(cell)
    }
    calendar.append(col)
  })
  function preview(index){
    calendar.children[hover]?.classList.remove('preview')
    hover=index
    calendar.children[hover]?.classList.add('preview')
    select('week').textContent=labels[hover] || labels[active]
  }
  function indexOf(e){
    const r=choose.getBoundingClientRect()
    return Math.max(0,Math.min(weeks.length-1, Math.floor((e.clientX-r.left)/r.width*weeks.length)))
  }
  // A range input gives keyboard navigation. Point to the whole column on touch screens.
  choose.addEventListener('input',()=>jump(Number(choose.value)*weekLength+.001))
  choose.addEventListener('pointerdown',e=>{
    e.preventDefault()
    choose.focus({preventScroll:true})
    choose.setPointerCapture(e.pointerId)
    jump(indexOf(e)*weekLength+.001)
  })
  choose.addEventListener('pointermove',e=>{
    const i=indexOf(e)
    preview(i)
    if(choose.hasPointerCapture(e.pointerId)&&active!==i) jump(i*weekLength+.001)
  })
  choose.addEventListener('pointerleave',()=>preview(-1))
  choose.addEventListener('pointerup',()=>preview(-1))
  tick()
}
fetch('score.json').then(r=>r.json()).then(loadScore).catch(()=>{
  document.querySelector('.map').hidden=true
})
