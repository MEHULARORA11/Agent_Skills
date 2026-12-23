// Original art for this sample. Run with node draw.mjs TRUSTED_SITE PRIVATE_DIR.
// The article receives only the rendered PNG files.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'

const [, ,site,out]=process.argv
const sharp=createRequire(resolve(site,'package.json'))('sharp')
const dest=join(out,'assets')
mkdirSync(dest,{recursive:true})
const points=[0,1,2,3,4,5,6,7,8,9,10,11,12]
const x=n=>56+44*n
const ink='#f7f4ff', violet='#c8b7ff', gold='#ffcf66', sea='#60f4db'
const label=(at,y,txt,fill,size=29)=>`<text x="${at}" y="${y}" fill="${fill}" font-size="${size}" font-family="sans-serif" font-weight="bold" text-anchor="middle">${txt}</text>`
function scene(marks,dot,heading){
  const moving=dot!==null
  const included=n=>n>=5&&n<=7
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="624" viewBox="0 0 640 312">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stop-color="#16162c"/><stop offset="1" stop-color="#342964"/>
      </linearGradient>
      <pattern id="hazard" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
        <rect width="16" height="16" fill="#693d47"/><rect width="5" height="16" fill="#99554b"/>
      </pattern>
    </defs>
    <rect width="640" height="312" fill="url(#sky)"/>
    ${Array.from({length:40},(_,i)=>`<rect x="${(i*317+13)%640}" y="${(i*i*19+5)%130}" width="3" height="3" fill="#968acd" opacity=".6"/>`).join('')}
    <path d="M0 94h24V84h33v12h17v10h40V87h18V73h32V62h30v19h22v10h24v16h37v37H0zm640-32h-42v19h-22v20h-40V76h-35v17h-44v15h-27V87h-27v10h-48v52h285z" fill="#443879"/>
    <path d="M0 122h56v-13h46v9h48V99h35v15h38v10h55v32h86v-41h58v-12h38v20h70v-15h49v-9h61v79H0z" fill="#302653"/>
    ${label(320,47,'Wall  5–7',gold,30)}
    <rect x="276" y="64" width="88" height="134" rx="4" fill="url(#hazard)" stroke="${gold}" stroke-width="4"/>
    <path d="M56 146H584" stroke="${violet}" stroke-width="5"/>
    ${points.map(n=>`<path d="M${x(n)} 141v14" stroke="${ink}" stroke-width="3"/>`).join('')}
    ${marks.map(n=>`<path d="M${x(n)} 128l18 18-18 18-18-18z" fill="${sea}" stroke="#13142d" stroke-width="4"/>
      ${included(n)?`<circle cx="${x(n)}" cy="146" r="26" fill="none" stroke="${ink}" stroke-width="4"/>`:''}`).join('')}
    ${moving?`<circle cx="${x(dot)}" cy="146" r="25" fill="#13142d" stroke="${ink}" stroke-width="4"/><circle cx="${x(dot)}" cy="146" r="14" fill="${sea}"/>`:''}
    ${[...new Set(moving?[0,6,12]:marks)].map(n=>label(x(n),230,n,ink,32)).join('')}
    <rect y="248" width="640" height="64" fill="#121327"/>
    ${label(320,291,heading,moving&&dot===6?gold:sea,31)}
  </svg>`
}
for(const [name,marks,dot,heading] of [
  ['start',[0,12],0,'Checked at 0'],
  ['middle',[0,12],6,'No check at 6'],
  ['end',[0,12],12,'Checked at 12'],
  ['two',[0,6,12],null,'1 hit'],
  ['three',[0,4,8,12],null,'0 hits']
]){
  const bytes=await sharp(Buffer.from(scene(marks,dot,heading))).png({palette:true}).toBuffer()
  writeFileSync(join(dest,name+'.png'),bytes,{flag:'wx'})
}
