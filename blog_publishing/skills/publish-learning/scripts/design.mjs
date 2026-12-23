// Combine an independently readable manuscript with a private interaction plan.
// Only explicit public fields flow to lesson.mjs. Never interpret manuscript code.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {plain,segment,tiers} from './contract.mjs'
import {compose} from './lesson.mjs'
import {inspect,manuscriptBlocks} from './check.mjs'

export function assemble(markdown,plan){
  const {meta,aiNote,brief,experiments}=plan
  for(const key of ['reader','question','misconception','throughline','transfer'])
    plain(brief?.[key],'brief.'+key,1000)
  assert(Array.isArray(experiments)&&experiments.length,'Plan the mechanism before composing')
  const text=markdown.replaceAll('\r\n','\n').trim()
  const blocks=manuscriptBlocks(text)
  const paragraphs=blocks.map(n=>n.type==='paragraph'?text.slice(n.start,n.end):null)
  const parts=[],ids=new Set()
  let cursor=0
  for(const {afterParagraph,design,component} of experiments){
    assert(typeof afterParagraph==='string','Supply the exact preceding paragraph')
    const at=paragraphs.indexOf(afterParagraph)
    assert(at>=0&&blocks[at].start>=cursor&&at===paragraphs.lastIndexOf(afterParagraph),'Choose one exact, unique paragraph in reading order')
    assert(paragraphs[at+1],
      'Put a local prompt before and an interpretation after each experiment')
    for(const key of ['prediction','action','fixed','before','after','encoding','reason','continuity','recovery','mobile','check'])
      plain(design?.[key],'design.'+key,1000)
    assert(design.before!==design.after,'Describe a visible state change')
    const {id,kind}=component
    assert(typeof id==='string'&&segment.test(id)&&!ids.has(id),'Use a different ID for each experiment')
    assert(Object.hasOwn(tiers,kind),'Choose a supported component')
    ids.add(id)
    parts.push(text.slice(cursor,blocks[at].end).trim(),component)
    cursor=blocks[at].end
  }
  assert(experiments.some(e=>e.component.kind!=='KnowledgeCheck'),'A prediction alone cannot demonstrate a mechanism')
  parts.push(text.slice(cursor).trim())
  return {meta,aiNote,parts}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const [, ,draft,input,destination]=process.argv
    assert(draft&&input&&destination,'node design.mjs MANUSCRIPT.md PLAN.json PRIVATE_OUTPUT_PARENT')
    const plan=assemble(readFileSync(draft,'utf8'),JSON.parse(readFileSync(input,'utf8')))
    console.log(inspect(compose(plan,destination,resolve(input,'..'))).report)
  }catch(e){
    console.error('Design check stopped. '+(e.code==='ERR_ASSERTION'?e.message.split('\n')[0]:'Check private inputs and output paths'))
    process.exitCode=1
  }
}
