import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,mkdirSync,symlinkSync,cpSync,rmSync,existsSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {inspect} from '../skills/publish-learning/scripts/check.mjs'
import {compose} from '../skills/publish-learning/scripts/lesson.mjs'
import {overlay,sendSnapshot,verifyBuild,verifyPreview} from '../skills/publish-learning/scripts/release.mjs'

const base=fileURLToPath(new URL('../',import.meta.url))
const plan=JSON.parse(readFileSync(join(base,'examples/prints.json'),'utf8'))
const id=plan.meta.id, fixture=join(base,'examples/drafts',id)
function temp(t){
  const root=mkdtempSync(join(tmpdir(),'lesson-test-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  return root
}
function draft(t){
  const folder=join(temp(t),id)
  cpSync(fixture,folder,{recursive:true})
  return folder
}
function edit(root,from,to){
  const path=join(root,'index.mdx')
  const before=readFileSync(path,'utf8'),after=before.replace(from,to)
  assert.notEqual(after,before)
  writeFileSync(path,after)
}
test('reproducible draft, computed data, refuses overwrite',t=>{
  const out=temp(t)
  const result=inspect(compose(plan,out,out))
  assert.deepEqual(result.files,inspect(fixture).files)
  for(const {input,output} of JSON.parse(result.files.get('data/bike-loads.json')).cases)
    assert(output*8>=input && (output-1)*8<input)
  assert.throws(()=>compose(plan,out,out),/EEXIST/)
})
test('inert code trace',t=>{
  const p=structuredClone(plan),dir=temp(t)
  p.parts=['## Trace\n\nInspect two lines.',{kind:'CodeStepper',id:'sum',title:'Partial sum',
    data:{schemaVersion:1,source:'synthetic',language:'js',listing:'let n = 1\nn += 2',
      steps:[{from:1,to:1,label:'Start',state:'n is 1'},{from:2,to:2,label:'Add',state:'n is 3'}]},
    notes:['Assign the first value.','Add two.'],explain:'The second line uses the first value to compute the total.'}]
  const root=compose(p,dir,dir)
  assert.equal(inspect(root).head.interactionTier,1)
  edit(root,'n is 3','n is 2')
  assert.throws(()=>inspect(root),/trace/)
})
for(const kind of ['ScrollStory','AnimatedDiagram'])test(kind+' matches local stills',t=>{
  const dir=temp(t)
  mkdirSync(join(dir,'assets'))
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
  const steps=['one','two'].map(key=>{
    const image='./assets/'+key+'.png'
    writeFileSync(join(dir,image),png)
    return {image,alt:'Test shape '+key,label:'Moment '+key,...(kind==='ScrollStory'?{key}:{durationMs:800})}
  })
  const p=structuredClone(plan)
  p.parts=['## Two changes\n\nTest stills.',{kind,id:'states',title:'States',notes:['First state','Second state'],
    explain:'The second state follows the first.',data:{schemaVersion:1,source:'synthetic',[kind==='ScrollStory'?'steps':'frames']:steps}}]
  const root=compose(p,join(dir,'out'),dir)
  assert.equal(inspect(root).files.size,4)
  edit(root,'width={1}','width={3}')
  assert.throws(()=>inspect(root),/dimensions/)
})
for(const [label,from,to] of [
  ['markup title','title: Why','title: "**Wrong**"\n# Why'],
  ['module','Eight prints','import X from "example"\n\nEight prints'],
  ['expression','Eight prints','{1+2} prints'],
  ['raw HTML','Eight prints','<script />\n\nEight prints'],
  ['wrong answer','Answer Two prints','Answer One print'],
  ['numeric contradiction','| 9 | 2 |','| 9 | 3 |'],
  ['wrong tier','interactionTier: 2','interactionTier: 1'],
  ['duplicate YAML','status: draft','status: published\nstatus: draft'],
  ['missing fallback',/<\/?StaticFallback>/g,''],
  ['unknown component',/ParameterExplorer/g,'Surprise'],
  ['executable prop','model="lookup"','model={process.exit()}'],
  ['event','model="lookup"','model="lookup" onClick="anything"'],
  ['traversal','./data/bike-loads.json','../data/bike-loads.json'],
  ['private path','Eight prints','/Users/example/home'],
  ['dangerous link','Eight prints','[link](javascript:alert)'],
  ['undisclosed assistance','aiAssistance: substantive','aiAssistance: none'],
  ['missing file','./data/bike-loads.json','./data/unused.json']
])test('reject '+label,t=>{
  const dir=draft(t)
  edit(dir,from,to)
  assert.throws(()=>inspect(dir))
})
test('reject extra notes and symlinks',t=>{
  const root=draft(t)
  writeFileSync(join(root,'data/private.json'),'{}')
  assert.throws(()=>inspect(root),/Unreferenced/)
  const other=draft(t)
  symlinkSync(join(other,'index.mdx'),join(other,'data/pointer.json'))
  assert.throws(()=>inspect(other),/symlink/)
})

function git(cwd,...args){
  return execFileSync('git',args,{cwd,encoding:'utf8'}).trim()
}
function repo(t){
  const dir=temp(t),remote=join(dir,'test.git'),site=join(dir,'site')
  git(dir,'init','-q','--bare','-b','main',remote)
  git(dir,'init','-q','-b','main',site)
  git(site,'config','user.name','Fixture')
  git(site,'config','user.email','fixture@example.invalid')
  git(site,'config','commit.gpgsign','false')
  git(site,'remote','add','origin',remote)
  writeFileSync(join(site,'package.json'),'{}')
  writeFileSync(join(site,'keep.txt'),'unchanged')
  git(site,'add','package.json','keep.txt')
  git(site,'commit','-qm','Initial')
  git(site,'push','-q','origin','main')
  const sha=git(site,'rev-parse','HEAD')
  return {site,remote,sha,report:overlay(site,fixture)}
}
// Simulate expected output paths. These fixtures do not run the site.
function output(root){
  const url='https://example.invalid/writing/'+id+'/'
  for(const [key,txt] of Object.entries({
    ['writing/'+id+'/index.html']:'<h1>Test</h1>Static explanation '+url,
    'writing/index.html':url,'feed.xml':'<rss><channel><item><link>'+url+'</link><content:encoded><![CDATA[<p>test</p>]]></content:encoded></item></channel></rss>',
    'feed.json':JSON.stringify({items:[{url,content_html:'<p>test</p>'}]})
  })){
    const path=join(root,'dist',key)
    mkdirSync(dirname(path),{recursive:true});writeFileSync(path,txt)
  }
}
test('docs-only repository keeps source private',t=>{
  const root=temp(t)
  assert.throws(()=>overlay(root,fixture),/renderer/)
  assert(!existsSync(join(root,'content')))
})
test('existing identity blocks replay',t=>{
  assert.throws(()=>overlay(repo(t).site,fixture),/already exists/)
})
test('no rendered output, no release',t=>{
  const {site,sha,remote,report}=repo(t)
  assert.throws(()=>sendSnapshot(site,sha,id,report.digest))
  assert.equal(git(remote,'rev-parse','main'),sha)
})
test('exact single commit to bare Git and preserved unrelated file',t=>{
  const {site,remote,sha,report}=repo(t)
  output(site)
  const result=sendSnapshot(site,sha,id,report.digest)
  assert.equal(git(remote,'rev-parse','main'),result.sha)
  assert.equal(git(remote,'rev-parse','main^'),sha)
  assert.equal(git(remote,'show','main:keep.txt'),'unchanged')
  assert.equal(git(remote,'diff','--name-only',sha,'main').split('\n').length,3)
  assert.match(git(remote,'show','main:content/posts/'+id+'/index.mdx'),/status: published/)
  assert.equal(inspect(fixture).head.status,'draft')
})
test('stale base, unrelated edits or changed digest stop publication',t=>{
  const {site,sha,remote,report}=repo(t)
  output(site)
  assert.throws(()=>verifyBuild(site,id,'invalid'),/changed/)
  writeFileSync(join(site,'keep.txt'),'user edit')
  assert.throws(()=>sendSnapshot(site,sha,id,report.digest),/tracked files/)
  git(site,'commit','-qam','User change')
  git(site,'push','-q','origin','main')
  const changed=git(remote,'rev-parse','main')
  git(site,'checkout','-q','--detach',sha)
  assert.throws(()=>sendSnapshot(site,sha,id,report.digest),/main changed/)
  assert.equal(git(remote,'rev-parse','main'),changed)
})

test('RSS route alone does not prove an item has a body',t=>{
  const {site,report}=repo(t)
  output(site)
  writeFileSync(join(site,'dist/feed.xml'),'<rss><channel><item><link>https://example.invalid/writing/'+id+'/</link></item></channel></rss>')
  assert.throws(()=>verifyBuild(site,id,report.digest),/RSS/)
})
test('repeatable skill instructions produce a checked article through the CLI',t=>{
  const dir=temp(t),guide=readFileSync(join(base,'skills/publish-learning/references/bundle.md'),'utf8')
  const input=JSON.parse(guide.split('```json\n')[1].split('\n```')[0])
  writeFileSync(join(dir,'plan.json'),JSON.stringify(input))
  const run=(name,...args)=>execFileSync(process.execPath,[join(base,'skills/publish-learning/scripts',name+'.mjs'),...args],{cwd:dir,encoding:'utf8'})
  const first=run('lesson','plan.json','drafts')
  assert.equal(first,run('check','drafts/'+input.meta.id))
  assert.equal(inspect(join(dir,'drafts',input.meta.id)).head.status,'draft')
})

function areaPlan(){
  return JSON.parse(readFileSync(join(base,'skills/publish-learning/assets/area-plan.json'),'utf8'))
}
test('installed example compares image areas, exports both lessons and checks interpretation',t=>{
  const plan=areaPlan(), dir=temp(t), root=compose(plan,dir,dir)
  const {report}=inspect(root)
  assert.deepEqual(report.components,['KnowledgeCheck','ScenarioLab'])
  const lab=plan.parts[3].data
  for(const [i,row] of lab.scenarios.entries())
    assert.deepEqual(row.values,[12*8/2**i,8*8/2**i])
  edit(root,'| 24 | 16 |','| 48 | 16 |')
  assert.throws(()=>inspect(root),/Chart and table differ/)
  edit(root,'| 48 | 16 |','| 24 | 16 |')
  edit(root,'Only four rows remain','Only two rows remain')
  assert.throws(()=>inspect(root),/Missing scenario explanation/)
})
test('chart and inline modes reject unsupported states and properties',t=>{
  const dir=temp(t)
  for(const mutate of [
    d=>d.labels.reverse().fill('same'), d=>d.view='pie', d=>d.scenarios[0].values.pop(),
    d=>d.scenarios[1].values[0]=-1, d=>d.scenarios[0].note='why',
    d=>d.scenarios.forEach(s=>s.values=[1,2]), d=>d.run='x'
  ]){
    const p=areaPlan()
    mutate(p.parts[3].data)
    assert.throws(()=>compose(p,dir,dir),{code:'ERR_ASSERTION'})
  }
  const p=areaPlan()
  p.parts[3].data.view='line'
  const root=compose(p,dir,dir)
  inspect(root)
  edit(root,'presentation="inline"','presentation="buses"')
  assert.throws(()=>inspect(root),/Unsupported presentation/)
})
test('allow only an empty .gitkeep beside articles',t=>{
  const root=temp(t), file=join(root,'content/posts/.gitkeep')
  writeFileSync(join(root,'package.json'),'{}')
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,'unexpected')
  assert.throws(()=>overlay(root,fixture),/layout/)
  writeFileSync(file,'')
  assert.equal(overlay(root,fixture).id,id)
})
test('a valid private preview still cannot pass the public send gate',t=>{
  const {site,sha,report}=repo(t)
  output(site)
  const path=join(site,'dist/writing',id,'index.html')
  writeFileSync(path,'<meta name="robots" content="noindex">'+readFileSync(path,'utf8'))
  assert.equal(verifyPreview(site,id,report.digest).digest,report.digest)
  assert.throws(()=>sendSnapshot(site,sha,id,report.digest),/Invalid article output/)
  assert.equal(git(site,'rev-parse','HEAD'),sha)
})
