// A small offline synth. Make a stereo master from the same calendar the player draws.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const {weeks,bpm} = JSON.parse(readFileSync('docs/score.json'))
const rate=44100, beat=60/bpm, tau=Math.PI*2
const size = Math.round((weeks.length*2*beat + 3)*rate)
const L=new Float32Array(size), R=new Float32Array(size)
const busL=new Float32Array(size), busR=new Float32Array(size)
let seed=73
function random(){
  seed = Math.imul(seed,1664525)+1013904223 >>> 0
  return seed/4294967296
}
function noise(){return 2*random()-1}

function mix(at, seconds, amp, pan, wet, fn){
  const first=Math.round(at*beat*rate)
  const n=Math.min(Math.floor(seconds*rate),size-first)
  const l=amp*Math.sqrt(1-pan),r=amp*Math.sqrt(1+pan)
  for(let j=0;j<n;j++){
    const a=fn(j/rate)*Math.min(1,(n-j)/400)
    const i=j+first
    L[i]+=a*l
    R[i]+=a*r
    if(wet){busL[i]+=a*l*wet;busR[i]+=a*r*wet}
  }
}

function note(voice, at, key, amp, length, pan=0){
  const w=tau*440*Math.pow(2,(key-69)/12)
  const sine=Math.sin, fall=Math.exp
  if(voice==='bell'){
    mix(at,2.1,amp,pan,.7,t=>{
      const x=w*t+.001*w*sine(22*t)*t
      return (1-fall(-530*t))*fall(-2.35*t)*(sine(x)+.33*sine(2.005*x)*fall(-3*t)+.16*sine(3.99*x)*fall(-9*t))
    })
  }else if(voice==='keys'){
    mix(at,beat*length+.42,amp,pan,.3,t=>{
      const x=w*t+.12*sine(t*9)
      const env=(1-fall(-135*t))*fall(-1.24*t-8*Math.max(0,t-length*beat))
      return env*(sine(x+.84*fall(-4.2*t)*sine(2*x))+.20*sine(1.003*x)+.12*sine(2.002*x))
    })
  }else if(voice==='lead'){
    mix(at,beat*length+.32,amp,pan,.55,t=>{
      const x=w*t+.15*sine(33*t)*Math.min(1,t*4)
      const env=(1-fall(-68*t))*fall(-1.6*t-12*Math.max(0,t-length*beat))
      return env*(sine(x)+.18*sine(3*x)+.075*sine(5*x)+.31*sine(1.005*x))
    })
  }else if(voice==='bass'){
    mix(at,beat*length+.15,amp,0,0,t=>{
      const x=w*t+.28*(1-fall(-90*t))
      return (1-fall(-70*t))*fall(-.85*t-21*Math.max(0,t-length*beat))*(sine(x)+.26*sine(2*x)+.09*sine(3*x))
    })
  }
}

function drums(at,kind,amp){
  let last=0,avg=0
  if(kind==='kick') mix(at,.46,amp,0,0,t=>{
    const x=tau*49*t+8.5*(1-Math.exp(-46*t))
    return (1-Math.exp(-980*t))*Math.exp(-11*t)*(Math.sin(x)+.16*noise()*Math.exp(-190*t))
  })
  if(kind==='rim') mix(at,.3,amp,-.07,.17,t=>{
    avg=.66*avg+.34*noise()
    return Math.exp(-18*t)*(1.8*avg+.42*Math.sin(tau*186*t)*Math.exp(-28*t)+.16*Math.sin(tau*325*t)*Math.exp(-44*t))
  })
  if(kind==='hat') mix(at,.13,amp,.23,.055,t=>{
    const a=noise(),y=a-last
    last=a
    avg=.55*avg+.45*y
    return avg*Math.exp(-52*t)
  })
}

// Two beats per week. Each day has a sixteenth note slot, followed by a rest.
// A busier day raises the bell through a D major pentatonic scale.
const bells=[74,76,78,81,83,86,88]
weeks.forEach((week,i)=>[...week].forEach((n,j)=>{
  if(+n) note('bell',i*2+j*.25+(j%2)*.035,bells[n-1],.16+.007*n,2,(j-3)*.13)
}))

// Rhodes chords, gently staggered by hand. Bar 25 returns home to D.
const changes=[
  [31,54,59,62,69], [33,52,59,61,66], [30,52,57,61,64], [35,54,57,62,66],
  [31,54,57,59,62], [33,52,57,61,66], [38,54,57,61,64], [35,50,57,61,66]
]
const motif=[
  [[.56,71,.35],[1,69,.64],[2.55,66,.35],[3,62,.65]],
  [[0,64,1.3],[1.54,66,.3],[2,69,.62]],
  [[.04,64,.52],[.57,61,.25],[1.06,57,.7],[2.57,61,.37],[3.05,64,.47],[3.57,69,.32]],
  [[0,66,1.2],[1.58,62,.34],[2,59,.95]],
  [[.54,62,.4],[1.03,66,1],[2.55,69,.35],[3.02,71,.7]],
  [[0,69,.56],[1.02,64,.65],[2.56,61,.4],[3.04,64,.45]],
  [[0,66,1.5],[2.05,69,.38],[2.55,66,.35],[3.07,64,.52]],
  [[0,62,1.25],[2.55,59,.4],[3.03,61,.63]]
]
for(let b=0;b<26;b++){
  const bar=4*b, k=b%8, last=b===25
  const [root,...voicing]=changes[last?6:b===24?5:k]
  const full=b>=4&&b<24
  const chord=(pos,dur,a)=>voicing.forEach((pitch,i)=>{
    note('keys',bar+pos+i*.018,pitch,a*(1+noise()*.07),dur,(i-1.5)*.26)
  })
  chord(0,last?4:1.32,.069)
  if(!last)chord(1.55,.55,.035)
  if(b<25)chord(b%2?2.52:2.77,.87,.05)
  if(b>=2)note('bass',bar+.018,root,.21,last?3.4:1.42)
  if(full){
    note('bass',bar+1.56,root+12,.112,.38)
    note('bass',bar+2.54,root,.17,1.02)
    if(b%2)note('bass',bar+3.57,root+7,.12,.33)
    drums(bar,'kick',.47)
    drums(bar+2.54,'kick',.39)
    if(b%4===2)drums(bar+1.75,'kick',.24)
    if(b%4===3)drums(bar+3.56,'kick',.3)
    drums(bar+1.032,'rim',.224)
    drums(bar+3.03,'rim',.237)
    if(b%4===3)drums(bar+3.79,'rim',.12)
  }
  if(b>=2&&b<24)for(let j=0;j<8;j++)drums(bar+.5*j+(j%2)*.055+random()*.014,'hat',(j%2?.07:.125)+noise()*.011)
  if(full&&b<21)for(const [pos,pitch,len] of motif[k])note('lead',bar+pos,pitch,.081,len,-.09)
}


// Cross feedback with a dotted eighth echo and short, darker early reflections.
for(const [time,level,cross] of [[.75*beat,.33,.34],[.106,.13,.22],[.073,.13,.24],[.041,.16,.24]]){
  const d=Math.round(time*rate)
  const a=new Float32Array(d),b=new Float32Array(d)
  let l=0,r=0
  for(let i=0;i<size;i++){
    const j=i%d
    l+=.28*(a[j]-l); r+=.28*(b[j]-r)
    L[i]+=r*level; R[i]+=l*level
    a[j]=busL[i]+cross*r; b[j]=busR[i]+cross*l
  }
}
const pcm=new Float32Array(2*size)
for(let i=0;i<size;i++){
  const fade=Math.min(1,i/128,(size-i)/(2*rate))
  pcm[i*2]=.92*fade*Math.tanh(1.65*L[i])
  pcm[i*2+1]=.92*fade*Math.tanh(1.65*R[i])
}
const result=spawnSync('ffmpeg',[
  '-hide_banner','-loglevel','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0',
  '-c:a','libmp3lame','-b:a','160k','-metadata','title=Rooftops of Bhaktapur',
  '-metadata','artist=Sagar Chaulagain','docs/rooftops.mp3'
],{input:Buffer.from(pcm.buffer)})
if(result.status!==0)throw Error(result.error||result.stderr.toString())
