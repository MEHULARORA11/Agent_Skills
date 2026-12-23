import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cpSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {assemble} from '../skills/publish-learning/scripts/design.mjs'
import {compose} from '../skills/publish-learning/scripts/lesson.mjs'
import {attach,checkProof,loader,readKit,register,verifyKit} from '../skills/publish-learning/scripts/lab.mjs'

const assets=fileURLToPath(new URL('./fixtures/',import.meta.url))
const sample=join(assets,'collision')
const id='missed-wall'
const source=[
  'export function Enhance({ unit }: { unit: Widget }) {',
  '  const inline = !!unit.presentation;',
  '  import(/* webpackChunkName: "teaching" */ "./Teaching").then((module) => {',
  '  }, [attempt]);','}'
].join('\n')
function fixture(t){
  const tmp=mkdtempSync(join(tmpdir(),'lab-review-'))
  t.after(()=>rmSync(tmp,{recursive:true,force:true}))
  const root=join(tmp,'site'),lab=join(tmp,'lab')
  const manuscript=readFileSync(join(sample,'manuscript.md'),'utf8')
  const plan=JSON.parse(readFileSync(join(sample,'plan.json')))
  const article=compose(assemble(manuscript,plan),join(root,'content/posts'),sample)
  mkdirSync(join(root,'components'))
  writeFileSync(join(root,loader),source)
  cpSync(join(sample,'lab'),lab,{recursive:true})
  const {digest}=readKit(lab,article)
  return {tmp,root,article,lab,digest}
}
test('a view can enhance one lesson while leaving its portable article untouched',t=>{
  const {root,article,lab,digest}=fixture(t)
  const before=readFileSync(join(article,'index.mdx'))
  attach(root,id,lab,digest)
  const checked=verifyKit(root,id,source,digest)
  assert.deepEqual(checked.paths,[loader,'components/experiments/missed-wall/Lab.tsx','components/experiments/missed-wall/Lab.module.css'])
  assert(!existsSync(join(root,'components/experiments',id,'proof.json')))
  assert.deepEqual(readFileSync(join(article,'index.mdx')),before)
  assert.match(readFileSync(join(root,loader),'utf8'),/missed-wall--subdivide/)
  assert.throws(()=>attach(root,id,lab,digest),/fresh/)
})
test('loader registration preserves previous articles and rejects drift and duplicates',()=>{
  const a=register(source,'a',['first','last'])
  const b=register(a,'b',['first'])
  assert.equal(b.match(/const articleViews/g).length,1)
  for(const key of ['a--first','a--last','b--first'])assert(b.includes(key))
  assert.throws(()=>register(b,'a',['another']),/already/)
  assert.throws(()=>register(source,'bad/path',['other']),/Invalid/)
  assert.throws(()=>register(source,'valid',['x','x']),/Invalid/)
  assert.throws(()=>register('new renderer','valid',['x']),/Unexpected/)
})
test('a changed review or unreviewed loader edit fails before publication',t=>{
  const {root,lab,digest}=fixture(t)
  assert.throws(()=>attach(root,id,lab,'different'),/exact lab revision/)
  assert.equal(readFileSync(join(root,loader),'utf8'),source)
  attach(root,id,lab,digest)
  const changed=join(root,loader)
  writeFileSync(changed,'// unrelated\n'+readFileSync(changed,'utf8'))
  assert.throws(()=>verifyKit(root,id,source,digest),/Unreviewed/)
})
test('reject a source edit after review and an unexpected dependency',t=>{
  const {root,article,lab,digest}=fixture(t)
  const code=join(lab,'Lab.tsx')
  writeFileSync(code,readFileSync(code,'utf8')+'\n// edited\n')
  assert.throws(()=>attach(root,id,lab,digest),/exact lab revision/)
  writeFileSync(code,'import "other-package"\n'+readFileSync(code,'utf8'))
  assert.throws(()=>readKit(lab,article),/dependency/)
})
test('lab proofs cover cross-section propagation, observations, keyboard and recovery',()=>{
  const proof={
    source:[
      {button:'Switch',before:'First',after:'Second'},
      {button:'Connect',observe:'target',before:'Idle',after:'Active'},
      {button:'Reset',before:'Second',after:'First'}
    ],
    target:[
      {slider:'Position',value:'End',before:'Idle',after:'Last'},
      {button:'Reset',before:'Last',after:'Idle'}
    ]
  }
  const keys=Object.keys(proof)
  checkProof(proof,keys)
  for(const change of [
    p=>delete p.target,
    p=>p.target.pop(),
    p=>p.target[0].value='Tab',
    p=>p.source[0].after=p.source[0].before,
    p=>p.source[0].selector='button',
    p=>p.source[0].slider='Other'
  ]){
    const broken=structuredClone(proof)
    change(broken)
    assert.throws(()=>checkProof(broken,keys))
  }
  assert.throws(()=>checkProof(proof,['source']),/Unknown lesson/)
})
test('independent calculation checks positions against the test fixture',()=>{
  const plan=JSON.parse(readFileSync(join(sample,'plan.json')))
  for(const row of plan.experiments.at(-1).component.data.cases){
    assert.equal(row.output,Math.floor(7*row.input/12)-Math.ceil(5*row.input/12)+1)
  }
})
