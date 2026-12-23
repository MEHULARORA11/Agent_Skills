import {execFileSync} from 'node:child_process'
import {cpSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,renameSync,rmdirSync,writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {basename,join} from 'node:path'
import {fileURLToPath} from 'node:url'

const host=process.argv[2]
if(!['claude','codex','both'].includes(host))throw Error('Usage: node install.mjs codex|claude|both')
if(Number(process.versions.node.split('.')[0])<22)throw Error('Use Node 22 or newer')
const src=fileURLToPath(new URL('./skills/publish-learning',import.meta.url))
function checkAbsent(dest){
  if(lstatSync(dest,{throwIfNoEntry:false}))throw Error('Keeping existing installation at '+dest+'. Review and move it before updating.')
}
const targets=(host==='both'?['codex','claude']:[host]).map(name=>{
  const parent=join(homedir(),name==='codex'?'.agents':'.claude','skills')
  const dest=join(parent,'publish-learning')
  checkAbsent(dest)
  return {name,parent,dest}
})
for(const {name,parent,dest} of targets){
  mkdirSync(parent,{recursive:true})
  const staging=mkdtempSync(join(parent,'.publish-learning-'))
  const candidate=join(staging,'publish-learning')
  cpSync(src,candidate,{recursive:true,filter:file=>!['node_modules','.DS_Store'].includes(basename(file))})
  if(name==='claude'){
    const path=join(candidate,'SKILL.md')
    writeFileSync(path,readFileSync(path,'utf8').replace(/^---\n/,'---\ndisable-model-invocation: true\n'))
  }
  execFileSync('npm',['ci','--ignore-scripts','--no-audit','--no-fund'],{cwd:join(candidate,'scripts'),stdio:'inherit'})
  execFileSync(process.execPath,[join(candidate,'scripts/check.mjs'),fileURLToPath(new URL('./examples/drafts/one-more-print',import.meta.url))])
  checkAbsent(dest)
  renameSync(candidate,dest)
  rmdirSync(staging)
  console.log('Installed '+name+' skill at '+dest)
}
