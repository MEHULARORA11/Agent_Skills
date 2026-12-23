import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {assemble} from '../skills/publish-learning/scripts/design.mjs'
import {compose} from '../skills/publish-learning/scripts/lesson.mjs'
import {inspect} from '../skills/publish-learning/scripts/check.mjs'

const example=fileURLToPath(new URL('../skills/publish-learning/assets/collision/',import.meta.url))
const text=readFileSync(join(example,'manuscript.md'),'utf8')
const plan=()=>JSON.parse(readFileSync(join(example,'plan.json'),'utf8'))
function render(t,p){
  const root=mkdtempSync(join(tmpdir(),'manuscript-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  return compose(assemble(text,p),root,example)
}

test('standalone prose survives insertion and the editorial plan stays private',t=>{
  const p=plan()
  const assembled=assemble(text,p)
  assert.equal(assembled.parts.filter(s=>typeof s==='string').join('\n\n'),text.trim())
  const {report,files}=inspect(render(t,p))
  assert.deepEqual(report.components,['AnimatedDiagram','Compare','ParameterExplorer'])
  assert.equal(files.size,8)
  const published=[...files.values()].map(f=>f.toString()).join('')
  for(const field of [p.brief.reader,...p.experiments.map(e=>e.design.check)])assert(!published.includes(field))
  for(const {input:n,output} of p.experiments[2].component.data.cases){
    // Count the integer lattice points between the two closed bounds.
    assert.equal(output,Math.floor(7*n/12)-Math.ceil(5*n/12)+1)
  }
})
test('placement requires an unambiguous prompt, an interpretation and reading order',()=>{
  const p=plan(),prompt=p.experiments[0].afterParagraph
  for(const body of [text.replace(prompt,'Changed question?'),text+'\n'+prompt,text.slice(0,text.indexOf(prompt)+prompt.length)])
    assert.throws(()=>assemble(body,p),/paragraph|interpretation/)
  p.experiments.reverse()
  assert.throws(()=>assemble(text,p),/reading order/)
})
test('code is inert and cannot masquerade as an insertion point',()=>{
  const p=plan(),prompt=p.experiments[0].afterParagraph
  assert.doesNotThrow(()=>assemble(text+'\n~~~ts\nlet xs: Array<T>\n~~~',p))
  assert.throws(()=>assemble(text.replace(prompt,'~~~\n'+prompt+'\n~~~'),p),/paragraph/)
  assert.throws(()=>assemble(text+'\n<Extra />',p),/components/)
})
test('reject missing reasoning, duplicate IDs, unchanged scenes and quiz-only shortcuts',()=>{
  for(const change of [
    p=>delete p.brief.transfer,
    p=>delete p.experiments[0].design.continuity,
    p=>p.experiments[0].design.before=p.experiments[0].design.after,
    p=>p.experiments[1].component.id=p.experiments[0].component.id,
    p=>p.experiments.forEach(e=>e.component.kind='KnowledgeCheck')
  ]){
    const p=plan()
    change(p)
    assert.throws(()=>assemble(text,p),{code:'ERR_ASSERTION'})
  }
})
test('comparisons reject missing evidence, path escapes, label drift and duplicated scenes',t=>{
  for(const change of [
    c=>c.after.image='../private.png',
    c=>c.after.image=c.before.image,
    c=>c.after.alt=c.before.alt,
    c=>c.after.label=c.before.label,
    c=>c.presentation='inline',
    c=>c.data={}
  ]){
    const p=plan()
    change(p.experiments[1].component)
    assert.throws(()=>inspect(render(t,p)),{code:'ERR_ASSERTION'})
  }
  const p=plan(),folder=render(t,p),file=join(folder,'index.mdx')
  const mdx=readFileSync(file,'utf8')
  writeFileSync(file,mdx.replace('caption="Two intervals.', 'caption="Four intervals.'))
  assert.throws(()=>inspect(folder),/labels/)
  writeFileSync(file,mdx.replace(p.experiments[1].component.explain,'Wrong conclusion'))
  assert.throws(()=>inspect(folder),/conclusion/)
})
