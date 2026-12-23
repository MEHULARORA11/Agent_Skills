import assert from 'node:assert/strict'
import {readFileSync, readdirSync, lstatSync} from 'node:fs'
import {join,basename,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {parseDocument,visit,isAlias} from 'yaml'
import {unified} from 'unified'
import parse from 'remark-parse'
import gfm from 'remark-gfm'
import mdx from 'remark-mdx'
import {segment,tiers,validateData,plain,dimensions} from './contract.mjs'

const decoder=new TextDecoder('utf-8',{fatal:true})
const parser=unified().use(parse).use(gfm).use(mdx)
const fields='contractVersion id slug title description status publishedAt tags language interactionTier learningObjective estimatedExplorationMinutes disclosures'.split(' ')
const textOf=n=>n.value??(n.children??[]).map(textOf).join(n.type==='paragraph'||n.type==='heading'?'':' ').trim()
const flat=n=>[n,...(n.children??[]).flatMap(flat)]
const okId=x=>typeof x==='string' && segment.test(x)
const compact=s=>s.replace(/\s+/g,' ').trim()
const pathFor=(type,path)=> {
  assert(typeof path==='string' && path.startsWith('./'+type+'/') &&
    /^\.\/(?:data\/[a-z0-9]+(?:-[a-z0-9]+)*\.json|assets\/[a-z0-9]+(?:-[a-z0-9]+)*\.png)$/.test(path),'Invalid local path')
  return path.slice(2)
}
export function manuscriptBlocks(text){
  const tree=parser.parse(text)
  assert(!flat(tree).some(n=>n.type.startsWith('mdx')||n.type==='html'),'Keep the manuscript free of components')
  return tree.children.map(n=>({type:n.type,start:n.position.start.offset,end:n.position.end.offset}))
}
export function splitDocument(src){
  const match=/^---\n([\s\S]+?)\n---\n([\s\S]*)$/.exec(src.replaceAll('\r\n','\n'))
  assert(match,'Missing YAML frontmatter')
  const doc=parseDocument(match[1],{uniqueKeys:true})
  assert(!doc.errors.length&&!doc.warnings.length,'Malformed YAML or duplicate property')
  visit(doc,(_key,n)=>assert(!isAlias(n)&&!n?.tag&&!n?.anchor,'YAML anchors, aliases and explicit tags are forbidden'))
  const head=doc.toJS({maxAliasCount:0})
  assert(head&&typeof head==='object'&&!Array.isArray(head),'Expected YAML mapping')
  return {head,body:match[2],yaml:match[1]}
}
function metadata(h,yaml,id) {
  assert(Object.keys(h).every(k=>fields.includes(k)),'Outside the new-post profile. Check the content spec.')
  assert(h.contractVersion===1 && okId(h.id)&&h.id===id&&id.length<=64,'Invalid contract or bundle ID')
  assert(okId(h.slug)&&h.slug.length<=96&&h.slug!=='page','Invalid or reserved slug')
  plain(h.title,'title',110); plain(h.description,'description',220,20)
  for (const label of [h.title,h.description]) {
    const parts=parser.parse(label).children
    assert(parts.length===1 && parts[0].type==='paragraph' && parts[0].children.every(n=>n.type==='text'),'Use plain title and description')
  }
  assert(['draft','published'].includes(h.status),'Only new articles')
  if(h.status==='published'||h.publishedAt!==undefined){
    assert(/^publishedAt: (['"])\d{4}-\d\d-\d\d\1$/m.test(yaml)&&
      new Date(h.publishedAt).toISOString().slice(0,10)===h.publishedAt && h.publishedAt<=new Date().toISOString().slice(0,10),'Use a quoted current or past UTC date')
  }
  const tags=h.tags===undefined?[]:h.tags
  assert(Array.isArray(tags)&&tags.every(x=>['technology','design','ideas'].includes(x))&&new Set(tags).size===tags.length,'Use distinct approved tags')
  assert(h.language===undefined||h.language==='en','English only')
  assert(h.disclosures?.aiAssistance==='substantive'&&Object.keys(h.disclosures).length===2,'Substantive AI disclosure required')
  plain(h.disclosures.aiNote,'disclosure',500,20)
  if(h.interactionTier>0||h.learningObjective!==undefined) plain(h.learningObjective,'objective',240,20)
  if(h.interactionTier>=2||h.estimatedExplorationMinutes!==undefined){
    const m=h.estimatedExplorationMinutes
    assert(Number.isInteger(m)&&m>0&&m<=30,'Exploration minutes required in 1–30')
  }
}
function props(node) {
  const p=Object.create(null)
  for(const a of node.attributes){
    assert(a.type==='mdxJsxAttribute'&&typeof a.name==='string'&& !Object.hasOwn(p,a.name),'Invalid or repeated attribute')
    let v=a.value
    if(typeof v!=='string'){
      assert(v?.type==='mdxJsxAttributeValueExpression'&&/^[1-9]\d*$/.test(v.value)&&['width','height'].includes(a.name),'Use literal attributes only')
      v=Number(v.value)
    }
    p[a.name]=v
  }
  return p
}
function exact(obj,keys) {assert.deepEqual(Object.keys(obj).sort(),keys.split(' ').sort(),'Expected props '+keys)}
function parity(kind,d,f) {
  const nodes=flat(f), text=compact(textOf(f)), rows=d.frames??d.steps
  const contains=s=>assert(text.includes(compact(s)),'Missing static explanation detail for '+kind)
  const figs=nodes.filter(n=>n.name==='Figure').map(props)
  if(kind==='ScenarioLab'){
    contains(d.measure)
    contains(d.source)
    const tables=nodes.filter(n=>n.type==='table')
    assert.equal(tables.length,1,'One table required')
    assert.deepEqual(tables[0].children.map(row=>row.children.map(textOf)),
      [[d.condition,...d.labels],...d.scenarios.map(c=>[c.label,...c.values.map(String)])],'Chart and table differ')
    const paragraphs=nodes.filter(n=>n.type==='paragraph').map(textOf)
    for(const c of d.scenarios)assert(paragraphs.includes(c.label+' — '+c.note),'Missing scenario explanation')
  }else if(kind==='ParameterExplorer'){
    const tables=nodes.filter(n=>n.type==='table')
    assert.equal(tables.length,1,'One table required')
    const cells=tables[0].children.map(row=>row.children.map(textOf))
    assert.deepEqual(cells.shift(),[d.inputLabel+' ('+d.inputUnit+')',d.outputLabel+' ('+d.outputUnit+')'],'Check headings and units')
    assert.deepEqual(cells,d.cases.map(c=>[String(c.input),String(c.output)]),'Static results differ from observations')
  }else if(kind==='KnowledgeCheck'){
    contains(d.question)
    const list=nodes.find(n=>n.type==='list')
    assert.deepEqual(list?.children.map(textOf),d.options.map(o=>o.label),'Option order or wording differs')
    const solution=nodes.filter(n=>n.type==='paragraph'&&textOf(n).startsWith('Answer '))
    assert.deepEqual(solution.map(textOf),['Answer '+d.options.find(o=>o.key===d.answer).label],'Incorrect static answer')
    d.options.forEach(o=>contains(o.rationale))
  }else if(kind==='ScrollStory'){
    assert.deepEqual(nodes.filter(n=>n.type==='heading'&&n.depth===3).map(textOf),rows.map(s=>s.label),'Static headings differ')
    assert.deepEqual(figs.map(p=>[p.src,p.alt]),rows.map(s=>[s.image,s.alt]),'Static stills differ')
  }else {
    const lines=nodes.find(n=>n.type==='list'&&n.ordered)?.children.map(textOf)
    assert(lines?.length===rows.length,'Numbered sequence missing')
    rows.forEach((s,i)=>assert(lines[i].startsWith(s.label)&&(!s.state||
      lines[i].includes(s.state)&&lines[i].includes('lines '+s.from+'–'+s.to)),'Static trace disagrees at step '+(i+1)))
    if(kind==='CodeStepper') assert.equal(nodes.find(n=>n.type==='code')?.value,d.listing,'Static listing differs')
    else assert.deepEqual(figs.map(p=>p.src),[rows[0].image,rows.at(-1).image],'Initial and final stills required')
  }
}
function compare(p,f,read){
  exact(p,'id title before after beforeLabel afterLabel difference')
  plain(p.difference,'comparison conclusion',1600,20)
  const figures=f.children.filter(n=>n.name==='Figure').map(props)
  assert.equal(figures.length,2,'Expected a pair of static figures')
  const images=['before','after'].map((side,i)=>{
    const label=p[side+'Label']
    plain(label,'comparison label',60)
    assert(label!=='Side by side'&&figures[i].src===p[side]&&figures[i].caption.startsWith(label+'. '),'Check comparison labels and order')
    return read(pathFor('assets',p[side]))
  })
  const [[w,h],[x,y]]=images.map(dimensions)
  assert(w*y===x*h&&!images[0].equals(images[1]),'Use distinct images of equal aspect ratio')
  assert(p.beforeLabel!==p.afterLabel&&figures[0].alt!==figures[1].alt,'Describe the difference in both labels and alternatives')
  assert(f.children.some(n=>n.type==='paragraph'&&textOf(n)===p.difference),'Missing static comparison conclusion')
}
export function inspect(folder) {
  const root=resolve(folder),files=new Map(),used=new Set(),ids=new Set(),inventory=[]
  function collect(prefix=''){
    assert(lstatSync(join(root,prefix)).isDirectory(),'No symlink directories')
    for(const item of readdirSync(join(root,prefix),{withFileTypes:true})){
      const path=prefix+item.name
      if(!prefix&&['data','assets'].includes(path)&&item.isDirectory()){collect(path+'/'); continue}
      assert(item.isFile() && (path==='index.mdx'||prefix&&pathFor(prefix.slice(0,-1),'./'+path)===path),'Unexpected file or symlink in article')
      files.set(path,readFileSync(join(root,path)))
    }
  }
  collect()
  function read(key) {
    assert(files.has(key),'Missing '+key)
    used.add(key)
    return files.get(key)
  }
  const {head,body,yaml}=splitDocument(decoder.decode(read('index.mdx')))
  metadata(head,yaml,basename(root))
  for(const [key,bytes] of files) if(!key.endsWith('.png')){
    assert(!/(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|github_pat_\w{20,}|gh[pousr]_\w{20,}|sk-[a-zA-Z0-9_-]{24,}|AKIA[0-9A-Z]{16}|\/Users\/[^/\s]+\/|\/home\/[^/\s]+\/)/.test(decoder.decode(bytes)),'Possible secret or local path in '+key)
  }
  const ast=parser.parse(body)
  let level=1, tier=0
  function walk(n,parent){
    if(n.type==='heading'){
      assert(n.depth>=2&&n.depth<=4&&n.depth<=level+1,'Check heading levels')
      level=n.depth
    }
    if(n.type==='link'||n.type==='definition'){
      assert(/^(https:\/\/|\/(?!\/)|#)/.test(n.url)&&!/[\\\s]/.test(n.url),'Use HTTPS, root paths or fragments')
      if(n.url.startsWith('https:')){
        const url=new URL(n.url)
        assert(!url.username&&!url.password,'Credentials in URL')
      }
    }
    assert(!['image','imageReference','html'].includes(n.type),'Use Figure and local stills')
    if(n.type.startsWith('mdx')){
      assert(n.type==='mdxJsxFlowElement','Unexpected expression, module or inline component')
      const p=props(n),k=n.name
      if(k==='StaticFallback'){
        assert(Object.hasOwn(tiers,parent?.name)&&!n.attributes.length&&textOf(n).length>=20,'Invalid fallback')
      }else if(k==='Figure'){
        exact(p,'src alt width height caption')
        assert(!n.children.length,'Figure must be empty')
        plain(p.alt,'alt',300); plain(p.caption,'caption')
        assert.deepEqual(dimensions(read(pathFor('assets',p.src))),[p.width,p.height],'Wrong still dimensions')
      }else{
        assert(Object.hasOwn(tiers,k)&&parent.type==='root','Unsupported or nested component')
        assert(okId(p.id)&&!ids.has(p.id),'Duplicate or invalid instance ID')
        ids.add(p.id); plain(p.title,'control title',120)
        if(k==='ScrollStory') assert.equal(level,2,'Enclose ScrollStory in H2')
        const [f]=n.children
        assert(n.children.length===1&&f.name==='StaticFallback','Exactly one direct StaticFallback required')
        if(k==='Compare')compare(p,f,read)
        else{
          const inline=Object.hasOwn(p,'presentation')
          if(inline||k==='ScenarioLab')assert(p.presentation==='inline'&&k!=='ScrollStory','Unsupported presentation')
          exact(p,'id title data'+(k==='ParameterExplorer'?' model':'')+(inline?' presentation':''))
          if(k==='ParameterExplorer') assert.equal(p.model,'lookup','Expected lookup model')
          const data=decoder.decode(read(pathFor('data',p.data)))
          const d=JSON.parse(data)
          assert.equal(data.trim(),JSON.stringify(d,null,2),'Use canonical two-space JSON with unique keys')
          validateData(k,d)
          const sizes=(d.steps??d.frames??[]).filter(s=>s.image).map(s=>dimensions(read(pathFor('assets',s.image))))
          if(k==='AnimatedDiagram') assert(sizes.every(([w,h])=>w*sizes[0][1]===h*sizes[0][0]),'Inconsistent frame ratios')
          parity(k,d,f)
        }
        inventory.push(k);tier=Math.max(tier,tiers[k])
      }
    }
    for(const child of n.children??[])walk(child,n)
  }
  walk(ast)
  assert(ast.children.some(n=>n.type==='paragraph'&&textOf(n).trim()),'Explain the lesson in prose')
  assert.equal(head.interactionTier,tier,'Tier mismatch')
  assert.equal(used.size,files.size,'Unreferenced files must stay private')
  const hash=createHash('sha256')
  for(const key of [...files.keys()].sort())hash.update(key+'\0'+files.get(key).length+'\0').update(files.get(key))
  const report={id:head.id,slug:head.slug,status:head.status,components:inventory,files:[...files.keys()].sort(),digest:hash.digest('hex')}
  return {head,files,report,lessonIds:[...ids]}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try{assert(process.argv[2],'node check.mjs BUNDLE');console.log(inspect(process.argv[2]).report)}
  catch(e){console.error('Article check failed. '+(e.code==='ERR_ASSERTION'?e.message.split('\n')[0]:'Check JSON, MDX syntax and file paths'));process.exitCode=1}
}
