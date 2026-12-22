import { readFileSync, writeFileSync } from 'node:fs'
import { bitmap, svg, type } from './pixels.mjs'

const sky = readFileSync('docs/art/bhaktapur.png','base64')
const star = 'M-1-5h2v3h1v1h3v2h-3v1h-1v3h-2v-3h-1v-1h-3v-2h3v-1h1Z'
const skyLights = [
  [35,105,0.65],[82,38,.32],[217,34,1],[315,57,.5],[361,23,.3],[415,81,.74],
  [513,42,.45],[531,105,.34],[554,15,.26],[610,77,.86],[663,28,.54],[144,231,.48],
  [483,149,.55],[34,194,.87],[254,206,.31],[31,17,.28],[385,160,.36],[486,67,.24],
  [759,21,.4],[810,47,.54],[407,189,.3],[648,95,.4],[95,180,.2],[282,75,.22]
]
const notes = 'M3 0h8v8h-1v1H7V6h3V2H4v8H3v1H0V8h3Z'
const pin = 'M2 0h5v1h1v1h1v5H8v1H7v1H6v1H5v1H4v-1H3V9H2V8H1V7H0V2h1V1h1ZM3 3v3h3V3Z'
const wordmark = [
  '011111110 00000000 00000000 00000000 0000000',
  '111111110 00000000 00000000 00000000 0000000',
  '111000000 01111110 01111111 01111110 1101111',
  '111000000 01111111 11111111 01111111 1111111',
  '011111110 00000111 11100111 00000111 1110000',
  '001111111 01111111 11100111 01111111 1110000',
  '000000111 11100111 11100111 11100111 1110000',
  '111111111 11111111 11111111 11111111 1110000',
  '111111110 01111011 01111111 01111011 1110000',
  '000000000 00000000 00000111 00000000 0000000',
  '000000000 00000000 01111111 00000000 0000000',
  '000000000 00000000 01111110 00000000 0000000'
]
const word = bitmap(wordmark)
const cover = svg(1086,362,"Namaste, I’m Sagar • Bhaktapur, Nepal",`
<defs>
  <clipPath id="frame"><rect width="1086" height="362" rx="15"/></clipPath>
  <path id="name" d="${word}"/>
  <linearGradient id="trail"><stop stop-color="#a5dbff" stop-opacity="0"/><stop offset="1" stop-color="#fff9cd"/></linearGradient>
</defs>
<style>
@keyframes glow{0%,100%{opacity:.25}45%{opacity:1}60%{opacity:.9}}
@keyframes song{0%{opacity:0;transform:translate(0,5px)}20%{opacity:1}65%{opacity:1}100%{opacity:0;transform:translate(-12px,-36px)}}
@keyframes fall{0%,76%,100%{opacity:0;transform:translate(0,0)}77%{opacity:0}78%{opacity:1}83%{opacity:0;transform:translate(-170px,55px)}}
@keyframes meter{0%,100%{transform:scaleY(.32)}24%{transform:scaleY(.86)}50%{transform:scaleY(.49)}73%{transform:scaleY(1)}}
@media(prefers-reduced-motion:no-preference){
 .spark{animation:glow 3s ease-in-out infinite}
 .note{opacity:0;animation:song 4.8s steps(22) infinite}
 .meteor{opacity:0;animation:fall 10s linear -6s infinite}
 .level{transform-origin:50% 100%;transform-box:fill-box;animation:meter 1.4s steps(5) infinite}
}
</style>
<g clip-path="url(#frame)">
<image width="1086" height="362" xlink:href="data:image/png;base64,${sky}"/>
${skyLights.map(([x,y,s],i)=>`<path fill="${i%2 ? '#ffedbf':'#ceeaff'}" transform="translate(${x} ${y}) scale(${s})" class="spark" style="animation-delay:-${i*.73}s;animation-duration:${2+i%4}s" d="${star}"/>`).join('\n')}
<g opacity="0" class="meteor"><path transform="translate(569 15) rotate(162)" stroke="url(#trail)" stroke-width="1.7" d="M-62 0H0"/><path transform="translate(569 15) scale(.6)" d="${star}" fill="#fff5cf"/></g>
<g transform="translate(740 138) scale(1.36)"><path class="note" fill="#fff6c2" d="${notes}"/></g>
<g transform="translate(757 122)"><path class="note" style="animation-delay:-2.4s" fill="#ffbc74" d="M3 0h2v1h2v1h1v2H6V3H5v6H4v1H0V7h3Z"/></g>
<g fill="#ffdf77" class="spark"><rect x="509" y="276" width="5" height="7"/><rect x="407" y="308" width="4" height="5"/><rect x="444" y="326" width="4" height="6"/><rect x="293" y="290" width="4" height="4"/><rect x="200" y="319" width="4" height="6"/></g>
${type("NAMASTE, I'M",59,58,2.45,'#ffc378',2)}
<g transform="translate(58 89) scale(7.15)">
<use xlink:href="#name" y="1.25" fill="#15113e"/>
<use xlink:href="#name" y=".7" fill="#e57b78"/>
<use xlink:href="#name" fill="#fff5d9"/>
</g>
<g fill="#ffb04f">${[17,35,48,30,19].map((h,i)=>`<rect class="level" x="${390+i*10}" y="${153-h}" width="6" height="${h}" style="animation-delay:-${[0,.37,.82,.26,.67][i]}s"/>`).join('')}</g>
<path transform="translate(60 192) scale(1.85)" fill-rule="evenodd" fill="#ffaf7a" d="${pin}"/>
${type("BHAKTAPUR, NEPAL",86,195,1.85,'#f1eaff',2)}
</g>`)
writeFileSync('docs/art/rooftop.svg',cover)


const musicTitle = ['Rooftops of','Bhaktapur'].map((line,i)=>
  ['#101135','#df7976','#fff3d3'].map((color,j)=>type(line,2,2+(2-j)*2+63*i,6.1,color)).join('')
).join('')
writeFileSync('docs/art/title.svg',svg(402,116,'Rooftops of Bhaktapur',musicTitle))
