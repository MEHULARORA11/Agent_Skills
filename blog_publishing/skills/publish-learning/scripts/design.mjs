// Combine an independently readable manuscript with a private interaction plan.
// Only explicit public fields flow to lesson.mjs. Never interpret manuscript code.
import assert from 'node:assert/strict'
import {readFileSync,existsSync,realpathSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {checkProof} from './lab.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {plain,segment,tiers} from './contract.mjs'
import {compose} from './lesson.mjs'
import {inspect,manuscriptBlocks} from './check.mjs'

// A map is private editorial context. Both sides of the placement belong
// to the anchor so a revised explanation cannot silently inherit an old lab.
export function mapBlocks(markdown){
  const text=markdown.replaceAll('\r\n','\n').trim()
  const nodes=manuscriptBlocks(text)
  const sections=[]
  const content=nodes.map(n=>text.slice(n.start,n.end))
  return nodes.map(({type},i)=>{
    if(type==='heading'){
      const depth=content[i].match(/^#+/)?.[0].length??2
      sections.length=depth-1
      sections.push(content[i].replace(/^#+\s*/,''))
    }
    const section=sections.filter(Boolean).join(' / ')
    const block={type,section,text:content[i]}
    if(type==='paragraph'&&nodes[i+1]?.type==='paragraph'){
      const input=JSON.stringify([section,content[i],content[i+1]])
      block.anchor='b'+(i+1)+'-'+createHash('sha256').update(input).digest('hex').slice(0,12)
      block.interpretation=content[i+1]
    }
    return block
  })
}

export function assemble(markdown,plan,proof){
  const {meta,aiNote,brief,experiments}=plan
  for(const key of ['reader','question','misconception','throughline','transfer'])
    plain(brief?.[key],'brief.'+key,1000)
  assert(Array.isArray(experiments)&&experiments.length,'Plan the mechanism before composing')
  const text=markdown.replaceAll('\r\n','\n').trim()
  const blocks=manuscriptBlocks(text)
  const paragraphs=blocks.map(n=>n.type==='paragraph'?text.slice(n.start,n.end):null)
  const map=mapBlocks(text)
  const parts=[],ids=new Set(),custom=[]
  const mapped=experiments.some(e=>e.anchor!==undefined)
  let cursor=0
  for(const {anchor,view,afterParagraph,design,component} of experiments){
    let at
    if(mapped){
      assert(typeof anchor==='string'&&afterParagraph===undefined,'Use one mapped anchor per experiment')
      at=map.findIndex(b=>b.anchor===anchor)
      assert(at>=0&&blocks[at].start>=cursor,'Stale or out-of-order anchor. Remap the current manuscript.')
      assert(view==='native'||view==='standard','Choose the presentation from this block')
      plain(design?.claim,'claim',1000)
      plain(design?.mechanism,'mechanism',1000)
      plain(design?.alternative,'alternative',1000)
    }else{
      assert(view===undefined&&typeof afterParagraph==='string','Supply the exact preceding paragraph')
      at=paragraphs.indexOf(afterParagraph)
      assert(at>=0&&blocks[at].start>=cursor&&at===paragraphs.lastIndexOf(afterParagraph),'Choose one exact, unique paragraph in reading order')
    }
    assert(paragraphs[at+1],
      'Put a local prompt before and an interpretation after each experiment')
    for(const key of ['prediction','action','fixed','before','after','encoding','reason','continuity','recovery','mobile','check'])
      plain(design?.[key],'design.'+key,1000)
    assert(design.before!==design.after,'Describe a visible state change')
    const {id,kind}=component
    assert(typeof id==='string'&&segment.test(id)&&!ids.has(id),'Use a different ID for each experiment')
    assert(Object.hasOwn(tiers,kind),'Choose a supported component')
    if(view==='native')custom.push(id)
    ids.add(id)
    parts.push(text.slice(cursor,blocks[at].end).trim(),component)
    cursor=blocks[at].end
  }
  assert(experiments.some(e=>e.component.kind!=='KnowledgeCheck'),'A prediction alone cannot demonstrate a mechanism')
  if(mapped){
    assert.deepEqual(Object.keys(proof??{}).sort(),custom.sort(),'Browser cases must cover exactly the native views planned for this manuscript')
    if(custom.length)checkProof(proof,custom)
  }
  parts.push(text.slice(cursor).trim())
  return {meta,aiNote,parts}
}

if(process.argv[1]&&existsSync(process.argv[1])&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href){
  try{
    const [, ,draft,input,destination,proof]=process.argv
    if(draft==='map'){
      assert(input&&!destination,'node design.mjs map MANUSCRIPT.md')
      console.log(JSON.stringify(mapBlocks(readFileSync(input,'utf8')),null,2))
    }else{
      assert(draft&&input&&destination,'node design.mjs MANUSCRIPT.md PLAN.json PRIVATE_OUTPUT_PARENT [PROOF.json]')
      const plan=assemble(readFileSync(draft,'utf8'),JSON.parse(readFileSync(input,'utf8')),
        proof?JSON.parse(readFileSync(proof,'utf8')):undefined)
      console.log(inspect(compose(plan,destination,resolve(input,'..'))).report)
    }
  }catch(e){
    console.error('Design check stopped. '+(e.code==='ERR_ASSERTION'?e.message.split('\n')[0]:'Check private inputs and output paths'))
    process.exitCode=1
  }
}
