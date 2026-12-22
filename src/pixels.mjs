// Small bitmap alphabet, also used on the cassette labels.
const font = {
  A:'0e11111f111111', B:'1e11111e11111e', C:'0f10101010100f', D:'1e11111111111e',
  E:'1f10101e10101f', F:'1f10101e101010', G:'0f10101711110f', H:'1111111f111111',
  I:'0e04040404040e', J:'0702020212120c', K:'11121418141211', L:'1010101010101f',
  M:'111b1515111111', N:'11191515131111', O:'0e11111111110e', P:'1e11111e101010',
  Q:'0e11111115120d', R:'1e11111e141211', S:'0f10100e01011e', T:'1f040404040404',
  U:'1111111111110e', V:'11111111110a04', W:'1111111515150a', X:'11110a040a1111',
  Y:'11110a04040404', Z:'1f01020408101f', 0:'0e11131519110e', 1:'040c040404040e',
  2:'1e01010e10101f', 3:'1e01010e01011e', 4:'02060a121f0202', 5:'1f10101e01011e',
  6:'0e10101e11110e', 7:'1f010204080808', 8:'0e11110e11110e', 9:'0e11110f01010e',
  ' ':'00000000000000', ',':'00000000000604', '.':'00000000000606', "'":'04040800000000',
  a:'00000e010f110f', f:'0608081e080808', h:'10101e11111111', k:'10101214181412',
  o:'00000e1111110e', p:'00001e11111e10', r:'00001619101010', s:'00000f100e011e',
  t:'00081e08080906', u:'0000111111130d',
  '/':'01010204081010', '-':'0000001f000000', '+':'0004041f040400'
}

export function bitmap(rows) {
  return rows.map((row,y) => Array.from(row.matchAll(/1+/g), ({index:x,0:s}) =>
    `M${x} ${y}h${s.length}v1H${x}Z`).join('')).join('')
}

export function type(str,x,y,scale,ink,gap=1,center=false) {
  const w = str.length*(5+gap)-gap
  const rows = Array.from({length:7},(_,i) => Array.from(str, c => {
    if (!font[c]) throw Error('Missing character ' + c)
    return parseInt(font[c].slice(i*2,i*2+2),16).toString(2).padStart(5,'0')
  }).join('0'.repeat(gap)))
  return `<path transform="translate(${center ? x-w*scale/2 : x} ${y}) scale(${scale})" fill="${ink}" d="${bitmap(rows)}"/>`
}
export function svg(w,h,title,content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
<title>${title}</title>
${content}
</svg>\n`
}
