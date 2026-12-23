import assert from 'node:assert/strict'
import {readFileSync, mkdirSync, writeFileSync, lstatSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {stringify} from 'yaml'

import {segment,tiers,validateData,plain,dimensions,attr,literal} from './contract.mjs'
import {inspect} from './check.mjs'

function block(p,write,still) {
  const {kind,id,title,data:d,explain,notes}=p
  plain(id,'instance ID'); assert(segment.test(id),'Invalid instance ID')
  plain(title,'title',120); plain(explain,'fallback interpretation',1600,20)
  if(kind==='Compare'){
    assert(!Object.hasOwn(p,'data')&&!Object.hasOwn(p,'presentation'),'Compare uses two local stills')
    const figures=[p.before,p.after].map(side=>{
      assert(/^\.\/assets\/[a-z0-9]+(?:-[a-z0-9]+)*\.png$/.test(side.image),'Expected a local PNG still')
      plain(side.label,'comparison label',60)
      plain(side.alt,'alt',300)
      plain(side.caption,'caption',420)
      const [w,h]=still(side.image)
      return '<Figure src="'+side.image+'" alt="'+attr(side.alt)+'" width={'+w+'} height={'+h+'} caption="'+attr(side.label+'. '+side.caption)+'" />'
    })
    return '<Compare id="'+id+'" title="'+attr(title)+'" before="'+p.before.image+'" after="'+p.after.image+
      '" beforeLabel="'+attr(p.before.label)+'" afterLabel="'+attr(p.after.label)+'" difference="'+attr(explain)+'">\n<StaticFallback>\n\n'+
      [...figures,literal(explain)].join('\n\n')+'\n\n</StaticFallback>\n</Compare>'
  }
  validateData(kind,d)
  const file='./data/'+id+'.json'
  write(file, JSON.stringify(d,null,2)+'\n')
  const parts=[]
  if(kind==='ScenarioLab'){
    const row=items=>'| '+items.map(value=>literal(String(value))).join(' | ')+' |'
    parts.push(literal(d.measure+' · '+d.source),
      [row([d.condition,...d.labels]),row(Array(d.labels.length+1).fill('---')),
        ...d.scenarios.map(c=>row([c.label,...c.values]))].join('\n'),
      ...d.scenarios.map(c=>literal(c.label+' — '+c.note)))
  } else if(kind==='ParameterExplorer'){
    parts.push('| '+literal(d.inputLabel+' ('+d.inputUnit+')')+' | '+literal(d.outputLabel+' ('+d.outputUnit+')')+' |\n| --- | --- |\n'+
      d.cases.map(c=>'| '+c.input+' | '+c.output+' |').join('\n'))
  } else if(kind==='KnowledgeCheck'){
    parts.push(literal(d.question),d.options.map(o=>'- '+literal(o.label)).join('\n'),
      'Answer '+literal(d.options.find(o=>o.key===d.answer).label),
      ...d.options.map(o=>literal(o.label)+' — '+literal(o.rationale)))
  } else {
    const rows=d.steps??d.frames
    assert(Array.isArray(notes)&&notes.length===rows.length,'Supply one note per step or frame')
    notes.forEach(n=>plain(n,'step explanation'))
    if(kind==='CodeStepper'){
      const fence='\x60\x60\x60'
      parts.push(fence+d.language+'\n'+d.listing+'\n'+fence,rows.map((s,i)=>
        (i+1)+'. '+literal(s.label)+' (lines '+s.from+'–'+s.to+'). '+literal(s.state)+' '+literal(notes[i])).join('\n'))
    } else {
      const figures=rows.map((s,i)=>{
        const [w,h]=still(s.image)
        return '<Figure src="'+s.image+'" alt="'+attr(s.alt)+'" width={'+w+'} height={'+h+'} caption="'+attr(notes[i])+'" />'
      })
      if(kind==='ScrollStory') rows.forEach((s,i)=>parts.push('### '+literal(s.label),literal(notes[i]),figures[i]))
      else parts.push(rows.map((s,i)=>(i+1)+'. '+literal(s.label)+' — '+literal(notes[i])).join('\n'),figures[0],figures.at(-1))
    }
  }
  parts.push(literal(explain))
  const model=kind==='ParameterExplorer'?' model="lookup"':''
  const presentation=p.presentation??(kind==='ScenarioLab'?'inline':undefined)
  if(presentation!==undefined)assert(presentation==='inline'&&kind!=='ScrollStory','Unsupported presentation')
  const mode=presentation?' presentation="inline"':''
  return '<'+kind+' id="'+id+'" title="'+attr(title)+'"'+model+mode+' data="'+file+'">\n<StaticFallback>\n\n'+
    parts.join('\n\n')+'\n\n</StaticFallback>\n</'+kind+'>'
}

export function compose(plan,parent,source) {
  const {meta,parts}=plan
  assert(typeof meta.id==='string' && segment.test(meta.id) && meta.id.length<=64,'Invalid article ID')
  assert(Array.isArray(parts)&&parts.length,'Missing article')
  const root=resolve(parent,meta.id)
  const outputs=new Map()
  const write=(p,data)=>{assert(!outputs.has(p),'Repeated path'); outputs.set(p,data)}
  const still=p=>{
    if(!outputs.has(p)){
      assert(lstatSync(join(source,'assets')).isDirectory() && lstatSync(join(source,p)).isFile(),'Use regular local images')
      write(p,readFileSync(join(source,p)))
    }
    return dimensions(outputs.get(p))
  }
  const body=parts.map(p=>typeof p==='string'?p:block(p,write,still)).join('\n\n')
  const head={...meta,contractVersion:1,status:'draft',
    interactionTier:Math.max(0,...parts.map(p=>typeof p==='string'?0:tiers[p.kind])),
    disclosures:{aiAssistance:'substantive',aiNote:plan.aiNote}}
  delete head.publishedAt
  const yaml=stringify(head,{lineWidth:0})
  write('index.mdx','---\n'+yaml+'---\n\n'+body.trim()+'\n')
  mkdirSync(parent,{recursive:true})
  mkdirSync(root,{mode:0o700})
  for(const [file,bytes] of outputs){
    mkdirSync(resolve(root,file,'..'),{recursive:true})
    writeFileSync(join(root,file),bytes,{flag:'wx'})
  }
  return root
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const [, ,input,parent]=process.argv
    assert(input&&parent,'node lesson.mjs PLAN.json PRIVATE_OUTPUT_PARENT')
    const root=compose(JSON.parse(readFileSync(input,'utf8')),parent,resolve(input,'..'))
    console.log(inspect(root).report)
  } catch(e) {
    const msg=e.code==='ERR_ASSERTION'?e.message.split('\n')[0]:'Check JSON, MDX syntax and file paths'
    console.error('Draft generation stopped. '+msg)
    process.exitCode=1
  }
}
