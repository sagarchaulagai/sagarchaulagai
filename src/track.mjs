// Draw the preview from the actual recording, one RMS value per bar.
import {writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {svg,type} from './pixels.mjs'
const result = spawnSync('ffmpeg',['-loglevel','error','-i','docs/rooftops.mp3','-ac','1','-ar','4000','-f','s16le','pipe:1'])
if(result.status !== 0)throw Error(result.error || result.stderr.toString())
const pcm = new Int16Array(result.stdout.buffer,result.stdout.byteOffset,result.stdout.length/2)
const levels=Array.from({length:78},(_,i)=>{
  const chunk=pcm.slice(i*pcm.length/78,(i+1)*pcm.length/78)
  return Math.sqrt(chunk.reduce((a,x)=>a+x*x,0)/chunk.length)
})
const peak = Math.max(...levels)
const wave=levels.map((v,i)=>{
  const h = Math.max(4,2*Math.round(21*Math.pow(v/peak,2)))
  const color=['#ffc075','#ff9883','#e692e9','#ae98ff','#9da7fc','#73cfdc','#77e8cd'][Math.floor(i/12)]
  return `<rect fill="${color}" x="${426+i*5}" y="${41-h/2}" width="3" height="${h}"/>`
}).join('\n')
const bar=svg(920,82,'Play Rooftops of Bhaktapur',`
<rect x="1" y="1" width="918" height="80" rx="12" fill="#1c1b40" stroke="#4d4774" stroke-width="2"/>
<circle cx="45" cy="41" r="24" fill="#ffbe6b"/>
<path d="M39 30v22l17-11Z" fill="#1c1b40"/>
<style>.phone{display:none}@media(max-width:520px){.phone{display:inline}.wide{display:none}}</style>
<g class="phone">${type("Rooftops of Bhaktapur",96,22,5,"#fff2d1")}</g>
<g class="wide">${type("Rooftops of Bhaktapur",92,32,2.43,"#fff2d1")}
${wave}</g>
<text x="865" y="48" font-size="21" font-weight="bold" text-anchor="middle" font-family="monospace" fill="#eee1ff">1:17</text>`)
writeFileSync('docs/art/track.svg',bar)
