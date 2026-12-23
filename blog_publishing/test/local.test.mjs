import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,rmSync,writeFileSync,readFileSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {tmpdir} from 'node:os'
import {advance,git,origin,outputs} from '../skills/publish-learning/scripts/local.mjs'
import {discovery,localPort} from '../skills/publish-learning/scripts/visibility.mjs'

function temp(t){
  const root=mkdtempSync(join(tmpdir(),'blog-refresh-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  return root
}
function write(root,file,body){
  const path=join(root,file)
  mkdirSync(dirname(path),{recursive:true})
  writeFileSync(path,body)
}
function lagging(t,path='content/posts/new-post/index.mdx'){
  const dir=temp(t), source=join(dir,'source'), root=join(dir,'working')
  git(dir,'init','-q','-b','main',source)
  git(source,'config','user.name','Test')
  git(source,'config','user.email','test@example.invalid')
  git(source,'config','commit.gpgsign','false')
  write(source,'keep.txt','unchanged')
  git(source,'add','keep.txt')
  git(source,'commit','-qm','site')
  git(dir,'clone','-q',source,root)
  const base=git(root,'rev-parse','HEAD')
  write(source,path,'article')
  git(source,'add',path)
  git(source,'commit','-qm','new article')
  const sha=git(source,'rev-parse','HEAD')
  git(root,'fetch','-q','origin','main')
  return {root,base,sha}
}

test('a post-only fast-forward and repeat refresh keep the exact same commit',t=>{
  const {root,sha}=lagging(t)
  advance(root,sha)
  advance(root,sha)
  assert.equal(git(root,'rev-parse','HEAD'),sha)
  assert.equal(git(root,'status','--porcelain'),'')
  assert.equal(readFileSync(join(root,'keep.txt'),'utf8'),'unchanged')
  assert.equal(readFileSync(join(root,'content/posts/new-post/index.mdx'),'utf8'),'article')
})

test('wrong remote, branch and local changes stop sync without discarding edits',t=>{
  const {root,base,sha}=lagging(t)
  assert.throws(()=>origin(root),/destination/)
  git(root,'checkout','-qb','editing')
  assert.throws(()=>advance(root,sha),/main/)
  git(root,'checkout','-q','main')
  write(root,'notes.txt','untracked')
  assert.throws(()=>advance(root,sha),/dirty/)
  rmSync(join(root,'notes.txt'))
  write(root,'keep.txt','work in progress')
  assert.throws(()=>advance(root,sha),/dirty/)
  assert.equal(readFileSync(join(root,'keep.txt'),'utf8'),'work in progress')
  assert.equal(git(root,'rev-parse','HEAD'),base)
})

test('no automatic fast-forward over unrelated changes',t=>{
  const {root,base,sha}=lagging(t,'package.json')
  assert.throws(()=>advance(root,sha),/other incoming changes/)
  assert.equal(git(root,'rev-parse','HEAD'),base)
})

test('identify stale local outputs and leave unrelated services or production files alone',t=>{
  const root=temp(t)
  const html='<head><meta name="robots" content="noindex"><link rel="canonical" href="http://localhost:3000/"/></head>'
  assert.deepEqual(outputs(root,null),['.preview/demo','dist'])
  write(root,'.preview/demo/index.html',html)
  write(root,'dist/index.html',html+'build')
  assert.deepEqual(outputs(root,Buffer.from(html+'build')),['.preview/demo','dist'])
  assert.throws(()=>outputs(root,Buffer.from('another service')),/different checkout/)
  write(root,'dist.previous/index.html','<head>production</head>')
  assert.deepEqual(outputs(root,Buffer.from(html)),['.preview/demo'])
  assert.throws(()=>outputs(root,Buffer.from(html+'build')),/different checkout/)
  write(root,'.preview/demo.previous/index.html','unknown')
  assert.throws(()=>outputs(root,null),/Unexpected preview/)
})

test('only a valid loopback port can be supplied',()=>{
  assert.equal(localPort(),'3000')
  for(const invalid of ['3000/foo','65536','0','-2','example.com'])assert.throws(()=>localPort(invalid))
})

const head={id:'new-post',slug:'two-answers',status:'published',title:'Two answers',tags:['technology']}
function fixture(n=0){
  const route='/writing/two-answers/'
  const posts=Array.from({length:n},(_,i)=>({status:'published',id:'post-'+i}))
  posts.push({...head,route})
  const pages={
    [route]:{id:head.id},
    [n<12?'/writing/':'/writing/page/2/']:{base:'/writing/',page:n<12?1:2,ids:[head.id]},
    '/topics/technology/':{base:'/topics/technology/',page:1,ids:[head.id]}
  }
  return {posts,pages}
}

test('the published slug owns the URL even when the folder name differs',()=>{
  const info=discovery(fixture(),head)
  assert.equal(info.route,'/writing/two-answers/')
  assert.equal(info.home,true)
  assert.deepEqual(info.topics,['/topics/technology/'])
  assert.equal(discovery(fixture(12),head).archive,'/writing/page/2/')
  assert.equal(discovery(fixture(12),head).home,false)
})

test('fail on a stale graph, a hidden article, a missing route or a missing listing',()=>{
  const stale=fixture()
  stale.posts[0].title='old title'
  assert.throws(()=>discovery(stale,head),/stale/)
  assert.throws(()=>discovery(fixture(),{...head,status:'draft'}),/published/)
  for(const key of Object.keys(fixture().pages)){
    const graph=fixture()
    delete graph.pages[key]
    assert.throws(()=>discovery(graph,head),/stale|Missing listing/)
  }
})
