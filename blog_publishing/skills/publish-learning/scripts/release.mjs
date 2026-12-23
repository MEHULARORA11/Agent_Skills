import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,lstatSync,readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve,dirname,basename} from 'node:path'
import {pathToFileURL} from 'node:url'
import {inspect,splitDocument} from './check.mjs'
import {segment} from './contract.mjs'

const target='MEHULARORA11/Blog_Site.git'
const urls=['https://github.com/'+target,'git@github.com:'+target]
const ref='refs/heads/main'
const oid=s=>assert(/^[0-9a-f]{40}$/.test(s),'Expected full main commit SHA')
function git(root,...args) {
  return execFileSync('git',['-C',root,...args],{encoding:'utf8',maxBuffer:16*1024*1024}).trimEnd()
}
function origin(root){
  const fetch=git(root,'remote','get-url','--all','origin')
  assert(urls.includes(fetch)&&git(root,'remote','get-url','--push','--all','origin')===fetch,'Unexpected Git destination')
  return fetch
}
function current(root,base){
  oid(base)
  assert.equal(git(root,'rev-parse','HEAD'),base,'Checkout no longer at base')
  assert.equal(git(root,'ls-remote','--exit-code','origin',ref).split(/\s/)[0],base,'main changed. Refresh and test again.')
}
function postsIn(root){
  const posts=join(root,'content','posts')
  for(const dir of [join(root,'content'),posts]){
    if(!existsSync(dir))mkdirSync(dir)
    assert(lstatSync(dir).isDirectory(),'Unsafe posts directory')
  }
  return posts
}

// Only use on a fresh, disposable snapshot. The original draft stays private.
export function overlay(root,bundle){
  const {head,files}=inspect(bundle)
  assert.equal(head.status,'draft','Start from a private draft')
  assert(existsSync(join(root,'package.json')),'Site renderer not installed. Keep draft private.')
  const posts=postsIn(root)
  for(const entry of readdirSync(posts,{withFileTypes:true})){
    if(entry.name==='.gitkeep'&&entry.isFile()&&lstatSync(join(posts,entry.name)).size===0)continue
    assert(entry.isDirectory()&&segment.test(entry.name),'Review unexpected post layout')
    const path=join(posts,entry.name,'index.mdx')
    assert(lstatSync(path).isFile(),'Expected ordinary post file')
    const {head:h}=splitDocument(readFileSync(path,'utf8'))
    assert(h.contractVersion===1,'Contract changed')
    assert(h.id!==head.id && ![h.slug,...(h.redirectFrom??[])].some(s=>s.toLowerCase()===head.slug),'ID, slug or alias already exists')
  }
  const dest=join(posts,head.id)
  mkdirSync(dest)
  const today=new Date().toISOString().slice(0,10)
  for(const [key,buf] of files){
    const path=join(dest,key)
    mkdirSync(dirname(path),{recursive:true})
    let bytes=buf
    if(key==='index.mdx'){
      const {yaml,body}=splitDocument(buf.toString())
      assert(head.publishedAt===undefined&&/^status: draft$/m.test(yaml),'Use an undated draft')
      bytes='---\n'+yaml.replace(/^status: draft$/m,"status: published\npublishedAt: '"+today+"'")+'\n---\n'+body
    }
    writeFileSync(path,bytes,{flag:'wx',mode:0o644})
  }
  const result=inspect(dest)
  assert.equal(result.head.status,'published')
  return result.report
}
export const verifyBuild=(root,id,digest)=>checkOutput(root,id,digest,false)
export const verifyPreview=(root,id,digest)=>checkOutput(root,id,digest,true)
function checkOutput(root,id,digest,preview){
  assert(segment.test(id),'Invalid ID')
  const {head,report}=inspect(join(root,'content','posts',id))
  assert(report.digest===digest&&head.status==='published','Article changed since preparation')
  const route='/writing/'+head.slug+'/'
  for(const file of ['writing/'+head.slug+'/index.html','writing/index.html','feed.xml','feed.json']){
    const path=join(root,'dist',file)
    assert(lstatSync(path).isFile(),'Missing output '+file)
    const txt=readFileSync(path,'utf8')
    assert(txt.includes(route),'Missing article URL in '+file)
    // Presence check for the site's RSS shape. The site validates XML and semantic export parity.
    if(file==='feed.xml'){
      const items=txt.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi)??[]
      const item=items.find(x=>x.match(/<link>([\s\S]*?)<\/link>/i)?.[1].includes(route))
      const encoded=item?.match(/<content:encoded(?:\s[^>]*)?>([\s\S]*?)<\/content:encoded>/i)?.[1]
      assert(encoded?.replace(/<!\[CDATA\[|\]\]>/g,'').trim(),'Missing RSS item body')
    }
    if(file==='feed.json')assert(JSON.parse(txt).items.some(i=>i.url?.endsWith(route)&&i.content_html?.trim()),'Missing full JSON Feed item')
    if(file.startsWith('writing/'+head.slug+'/')){
      assert(/<h1[\s>]/i.test(txt)&&(preview||!/<meta\b[^>]*\bnoindex\b/i.test(txt)),'Invalid article output')
      if(head.interactionTier)assert(/static explanation/i.test(txt),'Missing static content in article')
    }
  }
  return report
}
function ensureExactTree(root,base,report,tree) {
  const prefix='content/posts/'+report.id+'/'
  const expected=report.files.map(file=>prefix+file).sort()
  assert.deepEqual(git(root,'diff','--name-only',base,tree,'--').split('\n').sort(),expected,'Unexpected release paths')
  assert.deepEqual(git(root,'diff','--diff-filter=A','--name-only',base,tree,'--').split('\n').sort(),expected,'New posts only')
  for(const path of expected){
    const blob=git(root,'hash-object','--no-filters',path)
    assert(git(root,'ls-tree',tree,'--',path).startsWith('100644 blob '+blob+'\t'),'File changed before commit')
  }
}
export function sendSnapshot(root,base,id,digest) {
  current(root,base)
  const report=verifyBuild(root,id,digest)
  assert(!git(root,'diff','--name-only',base,'--'),'Checkout contains changes to tracked files')
  const prefix='content/posts/'+id+'/'
  git(root,'add','--',...report.files.map(file=>prefix+file))
  ensureExactTree(root,base,report,git(root,'write-tree'))
  git(root,'commit','-m','Publish '+id)
  const sha=git(root,'rev-parse','HEAD')
  assert.equal(git(root,'rev-list','--parents','-n','1',sha),sha+' '+base,'Unexpected parents')
  ensureExactTree(root,base,report,sha)
  assert.equal(git(root,'ls-remote','--exit-code','origin',ref).split(/\s/)[0],base,'Concurrent update. Stop.')
  git(root,'push','--no-follow-tags','origin',sha+':'+ref)
  assert.equal(git(root,'ls-remote','--exit-code','origin',ref).split(/\s/)[0],sha,'Check remote state before any retry')
  return {status:'pushed',sha,slug:report.slug}
}
function main([cmd,path,base,id,digest]){
  assert(path&&base,'Read references/release.md for usage')
  oid(base)
  for(const key of ['GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_OBJECT_DIRECTORY','GIT_COMMON_DIR','GIT_NAMESPACE'])assert(!process.env[key],'Unset '+key)
  if(cmd==='prepare'){
    assert(id===undefined||id==='ssh','Optional transport is ssh')
    const where=mkdtempSync(join(tmpdir(),'publish-learning-'))
    const root=join(where,'site')
    const url=urls[id==='ssh'?1:0]
    assert.equal(git(where,'ls-remote','--get-url',url),url,'Unexpected Git URL rewrite')
    git(where,'clone','--single-branch','--branch','main','--no-tags',url,root)
    origin(root);current(root,base)
    const report=overlay(root,resolve(path))
    writeFileSync(join(where,'prepared.json'),JSON.stringify({base,id:report.id,digest:report.digest}),{flag:'wx'})
    return {root,base,...report}
  }
  assert(['preview','verify','send'].includes(cmd)&&segment.test(id)&&/^[0-9a-f]{64}$/.test(digest),'Expected preview, verify or send, checkout, base SHA, ID and article digest')
  const root=resolve(path)
  assert(basename(root)==='site'&&basename(dirname(root)).startsWith('publish-learning-'),'Use only a prepared checkout')
  assert.deepEqual(JSON.parse(readFileSync(join(dirname(root),'prepared.json'),'utf8')),{base,id,digest},'Preparation does not match')
  origin(root)
  current(root,base)
  if(cmd==='preview')return verifyPreview(root,id,digest)
  if(cmd==='verify')return verifyBuild(root,id,digest)
  return sendSnapshot(root,base,id,digest)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{console.log(main(process.argv.slice(2)))}
  catch(e){console.error('Release stopped. '+e.message.split('\n')[0]);process.exitCode=1}
}
