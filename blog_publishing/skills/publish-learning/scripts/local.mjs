// Rebuild the working checkout. The publish transaction uses a different,
// disposable directory. Refresh never commits, pushes, stashes or resets.
import assert from 'node:assert/strict'
import {execFileSync,spawn} from 'node:child_process'
import {existsSync,readFileSync,realpathSync,lstatSync} from 'node:fs'
import {join} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {segment} from './contract.mjs'
import {splitDocument} from './check.mjs'
import {checkLocalBuild,localPort,verifyRunning} from './visibility.mjs'

export const ref='refs/heads/main'
const target='MEHULARORA11/Blog_Site.git'
export const urls=['https://github.com/'+target,'git@github.com:'+target]
export function git(root,...args){
  return execFileSync('git',['-C',root,...args],{encoding:'utf8',maxBuffer:16*1024*1024}).trimEnd()
}
export function origin(root){
  const fetch=git(root,'remote','get-url','--all','origin')
  assert(urls.includes(fetch)&&git(root,'remote','get-url','--push','--all','origin')===fetch,'Unexpected Git destination')
  return fetch
}

function clean(root){
  assert.equal(realpathSync(root),realpathSync(git(root,'rev-parse','--show-toplevel')),'Supply the site repository root')
  assert.equal(git(root,'symbolic-ref','--short','HEAD'),'main','Expected Blog_Site main')
  assert(!git(root,'status','--porcelain','--untracked-files=normal'),'Preserve local changes. Cannot sync a dirty checkout.')
}

// The caller has already checked the remote identity and the reviewed SHA.
export function advance(root,sha,reviewed){
  assert(/^[0-9a-f]{40}$/.test(sha),'Expected reviewed commit')
  clean(root)
  if(git(root,'rev-parse','HEAD')===sha)return
  git(root,'merge-base','--is-ancestor','HEAD',sha)
  const changed=git(root,'diff','--name-only','HEAD',sha,'--').split('\n')
  if(reviewed){
    assert.equal(git(root,'rev-parse','HEAD'),reviewed.base,'Expected reviewed parent before sync')
    assert.equal(sha,reviewed.sha,'Unreviewed commit')
    assert.deepEqual(changed.sort(),reviewed.files.slice().sort(),'Unreviewed incoming files')
  }else assert(changed.every(f=>f.startsWith('content/posts/')),'Review other incoming changes before syncing this workspace')
  git(root,'merge','--no-overwrite-ignore','--no-autostash','--ff-only',sha)
  assert.equal(git(root,'rev-parse','HEAD'),sha,'Unexpected checked-out version')
  clean(root)
}

async function running(port){
  try{
    const response=await fetch('http://127.0.0.1:'+port+'/',{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(4000)})
    assert(response.ok,'Unexpected service on the local port')
    return Buffer.from(await response.arrayBuffer())
  }catch(e){
    if(e.cause?.code==='ECONNREFUSED')return null
    throw e
  }
}
const demo='.preview/demo'
export function outputs(root,served){
  // npm run build rotates dist.previous. Preserve any production artifacts.
  function local(dir){
    const path=join(root,dir)
    if(!existsSync(path))return true
    if(!lstatSync(path).isDirectory()||!existsSync(join(path,'index.html')))return false
    const head=readFileSync(join(path,'index.html'),'utf8').split('</head>')[0]
    return /<meta [^>]*noindex/i.test(head)&&/<link rel="canonical" href="http:\/\/localhost:\d+\/"/.test(head)
  }
  assert(local(demo)&&local(demo+'.previous'),'Unexpected preview output. Preserve it for inspection.')
  const dirs=[demo]
  if(local('dist')&&local('dist.previous'))dirs.push('dist')
  if(served!==null)assert(dirs.some(dir=>{
    const file=join(root,dir,'index.html')
    return existsSync(file)&&readFileSync(file).equals(served)
  }),'Local port serves a different checkout or build. Do not stop another service.')
  return dirs
}

export async function preflight(root,sha,port,reviewed){
  localPort(port)
  origin(root)
  clean(root)
  assert.equal(git(root,'ls-remote','--exit-code','origin',ref).split(/\s/)[0],sha,'Remote main changed. Refresh the target SHA.')
  assert(existsSync(join(root,'node_modules/next/package.json')),'Install locked site dependencies before refreshing')
  const dirs=outputs(root,await running(port))
  if(git(root,'rev-parse','HEAD')!==sha)git(root,'fetch','--no-tags','origin',ref)
  advance(root,sha,reviewed)
  return dirs
}

async function start(root,port){
  const child=spawn(process.execPath,['scripts/serve.mjs','demo'],{
    cwd:root,env:{...process.env,PORT:port},detached:true,stdio:'ignore'
  })
  child.unref()
  let failure
  child.once('error',e=>{failure=e})
  for(let n=0;n<50;n++){
    if(failure)throw failure
    assert(child.exitCode===null,'Preview server exited before it was ready')
    if(await running(port))return
    await sleep(100)
  }
  throw Error('Preview server did not become ready')
}

export async function refresh(root,sha,id,requestedPort,reviewed){
  const port=localPort(requestedPort)
  assert(segment.test(id),'Invalid article ID')
  const dirs=await preflight(root,sha,port,reviewed)
  const {head}=splitDocument(readFileSync(join(root,'content/posts',id,'index.mdx'),'utf8'))
  assert(head.status==='published'&&head.id===id,'Expected an existing published article')
  const run=script=>execFileSync('npm',['run',script],{cwd:root,env:{...process.env,PORT:port},stdio:'inherit'})
  run('validate')
  // The existing Express server continues serving the same path after activation.
  const builds=[]
  for(const dir of dirs){
    run(dir===demo?'demo':'build')
    builds.push(checkLocalBuild(root,id,dir,port))
  }
  if(!await running(port))await start(root,port)
  const html=await running(port)
  const active=builds.find(b=>b.files.get('/')?.equals(html))
  assert(active,'The listener did not pick up the refreshed site')
  const result=await verifyRunning(root,active,reviewed?.proof)
  assert.equal(git(root,'rev-parse','HEAD'),sha,'Local checkout changed during verification')
  return {...result,sha,refreshed:dirs}
}
