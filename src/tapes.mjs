import { writeFileSync } from 'node:fs'
import { svg, type, bitmap } from './pixels.mjs'

const ink = '#171531', paper = '#fff1d0'
const tapes = [
  {id:'aradia', number:1, name:'ARADIA', sub:'OFFLINE AUDIOBOOKS', label:2.4,
   palette:['#ffe196','#ffae54','#e25c42','#8d3650'],
   icon:['00011111000','00110001100','01100000110','11000000011','11000000011','11110001111','11110001111','11110001111','11110001111','01110001110','00000000000']},
  {id:'holocraft', number:2, name:'HOLOCRAFT', sub:'MINECRAFT HOLOGRAMS', label:2.25,
   palette:['#b3fff2','#4de4cc','#209da7','#37507b'],
   icon:['00001110000','00111111100','11111111111','00111111100','11001110011','11110101111','11110101111','11110101111','01110101110','00110101100','00010101000']},
  {id:'watch-together', number:3, name:'WATCH TOGETHER', sub:'SYNCED MOVIE NIGHTS', label:1.54,
   palette:['#fbe1ff','#cfacff','#9562d9','#543a91'],
   icon:['00000000000','11111111111','11110111111','11110011111','11110001111','11110000111','11110001111','11110011111','11110111111','11111111111','00000000000']}
]

function tape({id, number, name, sub, label, palette, icon}) {
  const [sun,base,shade,edge] = palette
  const rect = (x,y,w,h,c) => `<path fill="${c}" d="M${x} ${y}h${w}v${h}H${x}Z"/>`
  const deck = `M5 0H195V2H198V5H200V120H198V123H195V125H5V123H2V120H0V5H2V2H5Z`
  const screw = (x,y) => `<g transform="translate(${x} ${y})">
    <path d="M-2-4H2V-2H4V2H2V4H-2V2H-4V-2H-2Z" fill="${edge}"/>
    <path d="M-2-3H2V-1H3V2H1V3H-2V1H-3V-2H-2Z" fill="${ink}"/>
    <path d="M0-2v4M-2 0h4" stroke="${sun}" stroke-width="1"/></g>`
  const spool = (x,r) => `<g transform="translate(${x} 62)">
    <circle r="${r}" fill="${ink}" stroke="#524162" stroke-width="1.6"/>
    <circle r="14" fill="${ink}" stroke="#534666" stroke-width="1.5"/>
    <circle r="11.75" fill="${paper}"/>
    <circle r="8.75" fill="#231e42"/>
    <g class="spin" fill="${paper}">${Array.from({length:6},(_,i)=>`<path transform="rotate(${60*i})" d="M-1.6-10H1.6V-5.5H-1.6Z"/>`).join('')}</g></g>`
  const s = svg(400,250, name+' • '+sub,`
  <style>
    @keyframes turn{to{transform:rotate(360deg)}}
    @media(prefers-reduced-motion:no-preference){.spin{animation:turn ${10+number}s linear infinite}}
    .small{display:none}
    @media(max-width:175px){.large{display:none}.small{display:inline}}
  </style>
  <defs><clipPath id="glass"><rect x="44" y="47" width="112" height="30" rx="15"/></clipPath></defs>
  <g transform="translate(5 3.125) scale(1.95)">
  <path d="${deck}" fill="${ink}"/>
  <path fill="${edge}" d="M6 3H194V5H197V119H194V122H6V119H3V6H6Z"/>
  <path fill="${base}" d="M6 3H194V5H197V113H194V116H6V113H3V6H6Z"/>
  <path fill="${sun}" d="M6 3H194V5H6V113H3V6H6Z"/>
  <path fill="${shade}" d="M194 5H197V113H194V116H6V113H194Z"/>
  ${Array.from({length:10},(_,i)=>[3,187].map(x=>rect(x,37+i*5,10,2,shade)).join('')).join('')}
  ${rect(23,7,154,2,shade)}${rect(23,9,154,1,sun)}
  <path fill="${edge}" d="M20 13H180V16H184V93H180V97H20V93H16V16H20Z"/>
  <path fill="${ink}" d="M20 12H180V15H184V91H180V95H20V91H16V15H20Z"/>
  <path fill="${paper}" d="M21 14H179V17H182V41H18V17H21Z"/>
  <g class="large">
  ${rect(22,18,20,19,ink)}
  <path transform="translate(25.4 20.7) scale(1.22)" fill="${base}" d="${bitmap(icon)}"/>
  ${type(name,112,27.5-3.5*label,label,ink,1,true)}
  </g>
  <g class="small">${type(number===3?'WATCH':name,100,17,3,ink,1,true)}</g>
  ${rect(18,41,164,39,base)}
  ${rect(18,41,164,3,shade)}
  ${rect(18,45,164,2,sun)}
  ${rect(18,68,164,3,shade)}${rect(18,72,164,7,edge)}
  ${rect(18,52,164,13,paper)}
  ${type('0'+number, 31,54,1.15,ink,1,true)}
  <path fill="${ink}" d="M165 53l9 5-9 5Z"/>
  <rect x="40" y="43" width="120" height="38" rx="19" fill="${ink}"/>
  <rect x="43" y="46" width="114" height="32" rx="16" fill="#443758" stroke="${edge}" stroke-width="1.8"/>
  <g clip-path="url(#glass)">
  ${rect(77,53,46,18,'#81697c')}
  <path d="M83 53h12l-8 18H75ZM99 53h5l-8 18h-5Z" fill="#bfa4a1"/>
  ${Array.from({length:9},(_,i)=>rect(83+4*i,54,1,i%2===0 ? 4:2,ink)).join('')}
  ${spool(60, [0,30,22,25][number])} ${spool(140,[0,21,29,25][number])}
  </g>
  <g class="large">${type(sub,100,82,1.28,paper,1,true)}</g>
  <g class="small">${type(['','AUDIOBOOKS','MINECRAFT','TOGETHER'][number],100,80,1.93,paper,1,true)}</g>
  <path d="M34 116V112H37V106H40V101H43V98H157V101H160V106H163V112H166V116Z" fill="${ink}"/>
  <path d="M37 118V112H40V106H43V101H157V106H160V112H163V118Z" fill="${shade}"/>
  ${rect(43,101,114,2,sun)}${rect(37,118,126,4,edge)}
  ${[60,140].map(x=>`<circle cx="${x}" cy="113" r="5" fill="${edge}"/><circle cx="${x}" cy="114" r="3.5" fill="${ink}"/>`).join('')}
  ${[74,118].map(x=>rect(x,108,8,8,edge)+rect(x+1,110,6,6,ink)).join('')}
  ${screw(10,10)}${screw(190,10)}${screw(10,108)}${screw(190,108)}${screw(100,108)}
  </g>`)
  writeFileSync('docs/art/'+id+'.svg',s)
}
tapes.forEach(tape)
