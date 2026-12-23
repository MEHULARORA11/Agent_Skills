// A reviewed view can replace the presentation of a validated lesson. The
// article, static explanation and export contract remain data-only.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,lstatSync,mkdirSync,writeFileSync,existsSync,realpathSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {inspect} from './check.mjs'
import {segment,plain} from './contract.mjs'

export const loader='components/Enhance.tsx'
const files=['Lab.tsx','Lab.module.css','proof.json']
const marker='  // Article-specific lesson views'
function ordinary(path){
  assert(lstatSync(path).isFile(),'Only regular lesson files are accepted')
  return readFileSync(path,'utf8')
}

export function checkProof(proof,ids){
  assert(proof&&typeof proof==='object'&&!Array.isArray(proof)&&Object.keys(proof).length,'Missing browser cases')
  for(const [id,steps] of Object.entries(proof)){
    assert(segment.test(id)&&ids.includes(id),'Unknown lesson '+id)
    assert(Array.isArray(steps)&&steps.length>=2,'Test a change and recovery for '+id)
    for(const step of steps){
      assert(Object.keys(step).every(k=>['button','slider','textbox','value','before','after','observe'].includes(k)),'Unknown action field')
      const actions=['button','slider','textbox'].filter(k=>Object.hasOwn(step,k))
      assert(actions.length===1,'Specify exactly one action')
      plain(step[actions[0]],'control label')
      if(step.slider)assert(['ArrowLeft','ArrowRight','Home','End'].includes(step.value),'Use a real slider key')
      if(step.textbox)assert(typeof step.value==='string'&&step.value.length<=250,'Invalid input case')
      if(step.observe)assert(Object.hasOwn(proof,step.observe),'Unknown linked lesson')
      plain(step.before,'expected starting evidence')
      plain(step.after,'expected changed evidence')
      assert(step.before!==step.after,'The observation must change')
    }
    const local=steps.filter(s=>!s.observe||s.observe===id)
    assert(local.length>=2&&local.at(-1).after===local[0].before,'Demonstrate restoration of the initial evidence')
  }
}

export function readKit(dir,article){
  const {lessonIds,report}=inspect(article)
  assert(lstatSync(dir).isDirectory(),'Supply the reviewed view directory')
  const source=Object.fromEntries(files.map(name=>[name,ordinary(join(dir,name))]))
  const proof=JSON.parse(source['proof.json'])
  checkProof(proof,lessonIds)
  const code=source['Lab.tsx'],css=source['Lab.module.css']
  assert(code.includes('export default')&&code.includes('data-scene')&&code.includes('data-evidence')&&css.trim(),'Provide a complete React view, scene, readable result and styles')
  // Fast rejection of common mistakes. This check is not a sandbox. Review
  // the full source before applying a kit or running any site tooling.
  assert(!/dangerouslySetInnerHTML|\b(?:fetch|eval|require|import|Function|WebSocket|XMLHttpRequest|Worker)\s*\(|document\.cookie|localStorage|sessionStorage|process\.env|<\s*(?:script|iframe|object|embed)\b/i.test(code),'Unexpected executable, storage or network access')
  assert(!/@import|url\s*\(|:global/i.test(css),'Scope styles locally and use local visual primitives')
  for(const [,name] of code.matchAll(/\b(?:from|import)\s*["']([^"']+)["']/g))
    assert(['react','lucide-react','../../model','./Lab.module.css'].includes(name),'Unexpected lab dependency '+name)
  assert(!/(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|github_pat_\w{20,}|gh[pousr]_\w{20,}|sk-[a-zA-Z0-9_-]{24,}|AKIA[0-9A-Z]{16}|\/Users\/[^/\s]+\/|\/home\/[^/\s]+\/)/.test(code+'\n'+css),'Possible secret or local path in lab')
  const digest=createHash('sha256').update(report.id+'\0'+JSON.stringify(source)).digest('hex')
  return {digest,proof,source}
}

export function register(text,id,keys){
  assert(segment.test(id)&&keys.length&&keys.every(k=>segment.test(k))&&new Set(keys).size===keys.length,'Invalid lesson path')
  function once(before,after){
    assert(text.split(before).length===2,'Unexpected Enhance.tsx layout. Reconcile the site adapter.')
    text=text.replace(before,()=>after)
  }
  if(!text.includes(marker)){
    const anchor='export function Enhance({ unit }: { unit: Widget }) {'
    once(anchor,'const articleViews: Record<string, () => Promise<{ default: Control }>> = {\n'+marker+'\n};\n'+anchor)
    once('const inline = !!unit.presentation;', 'const view = articleViews[unit.id];\n  const inline = !!view || !!unit.presentation;')
    const lazy='import(/* webpackChunkName: "teaching" */ "./Teaching")'
    once(lazy+'.then','(view ? view() : '+lazy+').then')
    once('}, [attempt]);','}, [attempt, view]);')
  }
  assert(!text.includes('"'+id+'--'),'Article already has registered views')
  const entries=keys.map(k=>'  "'+id+'--'+k+'": () => import("./experiments/'+id+'/Lab"),')
  once(marker,[marker,...entries].join('\n'))
  return text
}

function kitPaths(id,baseSource,kit){
  const {source,proof}=kit
  const dir='components/experiments/'+id+'/'
  return {[loader]:register(baseSource,id,Object.keys(proof)),
    [dir+'Lab.tsx']:source['Lab.tsx'],[dir+'Lab.module.css']:source['Lab.module.css']}
}

export function attach(root,id,dir,reviewed){
  assert(segment.test(id),'Bad article ID')
  const kit=readKit(dir,join(root,'content/posts',id))
  assert.equal(kit.digest,reviewed,'Review the exact lab revision before attaching it')
  const saved=join(dirname(root),'reviewed-lab')
  assert(!existsSync(saved),'Use a fresh rehearsal directory')
  const parent=join(root,'components','experiments')
  assert(lstatSync(join(root,'components')).isDirectory(),'Unsafe components path')
  if(!existsSync(parent))mkdirSync(parent)
  assert(lstatSync(parent).isDirectory(),'Unsafe experiments path')
  const paths=kitPaths(id,ordinary(join(root,loader)),kit)
  mkdirSync(join(parent,id))
  for(const [key,value] of Object.entries(paths))if(key!==loader)writeFileSync(join(root,key),value,{flag:'wx'})
  writeFileSync(join(root,loader),paths[loader])
  mkdirSync(saved)
  for(const [file,body] of Object.entries(kit.source))writeFileSync(join(saved,file),body,{flag:'wx'})
  return kit
}

export function verifyKit(root,id,baseSource,reviewed){
  const dir=join(root,'components/experiments',id)
  assert.equal(realpathSync(dir),join(realpathSync(root),'components/experiments',id),'Unexpected lab directory')
  const kit=readKitFromRoot(root,id)
  assert.equal(kit.digest,reviewed,'Lab or checks changed after review')
  const paths=kitPaths(id,baseSource,kit)
  for(const [file,expected] of Object.entries(paths))assert.equal(ordinary(join(root,file)),expected,'Unreviewed change to '+file)
  return {...kit,paths:Object.keys(paths)}
}

// Browser assertions stay beside the disposable checkout, outside the site.
export function readKitFromRoot(root,id){
  const saved=join(dirname(root),'reviewed-lab')
  return readKit(saved,join(root,'content/posts',id))
}

if(process.argv[1]&&existsSync(process.argv[1])&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href){
  const [, ,article,dir]=process.argv
  assert(article&&dir,'node lab.mjs ARTICLE_DIR LAB_DIR')
  const {digest,proof}=readKit(resolve(dir),resolve(article))
  console.log({digest,lessons:Object.keys(proof)})
}
