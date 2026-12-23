import {exerciseViews} from './proof.mjs'
// Decrypted generates routes and discovery surfaces from the post collection.
// Check the actual anchors and the running Pagefind index, not just a slug in JS.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {createRequire} from 'node:module'
import {segment} from './contract.mjs'
import {splitDocument} from './check.mjs'

export function localPort(value='3000'){
  assert(/^\d{1,5}$/.test(value)&&Number(value)>0&&Number(value)<=65535,'Invalid local port')
  return String(Number(value))
}

export function discovery(graph,head){
  const {id,slug,title}=head
  assert(segment.test(id)&&segment.test(slug)&&head.status==='published','Expected a published article')
  const route='/writing/'+slug+'/'
  const posts=graph.posts.filter(p=>p.status==='published')
  const index=posts.findIndex(p=>p.id===id)
  assert(index>=0&&posts[index].route===route&&posts[index].title===title&&graph.pages[route]?.id===id,
    'Generated route missing or stale. Rebuild from the published slug.')
  const listing=base=>{
    const key=Object.keys(graph.pages).find(k=>graph.pages[k].base===base&&graph.pages[k].ids?.includes(id))
    assert(key&&[base,base+'page/'+graph.pages[key].page+'/'].includes(key),'Missing listing for '+base)
    return key
  }
  return {id,slug,title,route,home:index<12,archive:listing('/writing/'),
    topics:(head.tags??[]).map(tag=>listing('/topics/'+tag+'/')),index}
}

export function checkLocalBuild(root,id,dir,port){
  assert(segment.test(id),'Invalid article ID')
  const {head}=splitDocument(readFileSync(join(root,'content/posts',id,'index.mdx'),'utf8'))
  assert.equal(head.id,id,'The directory must match the article ID')
  const graph=JSON.parse(readFileSync(join(root,'.generated/site.json'),'utf8'))
  const info=discovery(graph,head)
  const {route,title,topics,archive}=info
  const origin='http://localhost:'+localPort(port)
  assert.equal(graph.site.origin,origin,'Build with the requested PORT')
  const {load}=createRequire(join(root,'package.json'))('cheerio')
  const files=new Map()
  function get(path){
    const body=readFileSync(join(root,dir,path,path.endsWith('/')?'index.html':''))
    files.set(path,body)
    return body.toString('utf8')
  }
  const $=load(get(route))
  assert.equal($('h1').text().trim(),title,'Article heading differs from the publication')
  assert.equal($('link[rel=canonical]').attr('href'),origin+route,'Incorrect canonical URL')
  assert($('meta[name=robots]').attr('content')?.includes('noindex'),'Expected a local, non-indexable preview')
  if(!info.home)get('/')
  const links=[archive,...topics]
  if(info.home)links.unshift('/')
  for(const path of links){
    const page=load(get(path))
    const selector=(path==='/'?'.card':'.row')+' a[href="'+route+'"]'
    assert.equal(page(selector).text().trim(),title,'Missing article link in '+path)
  }
  assert(get('/sitemap.xml').includes('<loc>'+origin+route+'</loc>'),'Missing article in sitemap')
  const feed=JSON.parse(get('/feed.json'))
  const xml=load(get('/feed.xml'),{xml:true})
  const item=feed.items.find(i=>i.id===id)
  if(info.index<feed.items.length||info.index===0||item){
    assert(item&&item.url===origin+route&&item.title===title&&item.content_html?.trim(),'Missing full JSON Feed entry')
    const rss=xml('item').filter((_,el)=>xml(el).find('link').text()===origin+route)
    assert.equal(rss.find('content\\:encoded').text(),item.content_html,'RSS body differs from JSON Feed')
  }
  assert(get('/exports/'+head.slug+'.md').includes(origin+route),'Missing Markdown export URL')
  assert(get('/social/'+id+'.png').length,'Missing social card')
  assert(JSON.parse(get('/pagefind/pagefind-entry.json')).languages?.en?.page_count>0,'Missing search index')
  return {...info,origin,files}
}

// send-local checks two worktrees in one process. Playwright's test runner
// rejects loading a second physical installation, so reuse the browser type.
let chromium
export async function verifyRunning(root,info,proof){
  const {route,title,origin,files}=info
  const loopback=origin.replace('localhost','127.0.0.1')
  for(const [path,bytes] of files){
    const response=await fetch(loopback+path,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)})
    assert(response.status===200&&Buffer.from(await response.arrayBuffer()).equals(bytes),
      'Running server differs from the refreshed output at '+path)
  }
  chromium??=createRequire(join(root,'package.json'))('@playwright/test').chromium
  const browser=await chromium.launch()
  try{
    const page=await browser.newPage({baseURL:origin})
    page.setDefaultTimeout(10000)
    await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
    const link=page.locator('a[href="'+route+'"]')
    await page.goto(info.home?'/':info.archive)
    await link.first().click()
    await page.waitForURL(origin+route)
    assert.equal((await page.locator('h1').innerText()).trim(),title)
    await page.goto('/writing/')
    const box=page.getByRole('searchbox')
    const query=title.trim().slice(0,100)
    await box.fill(query)
    await box.press('Enter')
    const status=page.locator('main [role=status]').first()
    await status.filter({hasText:/^\d+ articles?$/}).waitFor()
    const more=page.getByRole('button',{name:'Show more',exact:true})
    while(!await link.count()&&await more.isVisible())await more.click()
    await link.first().waitFor({state:'visible'})
    assert.equal((await link.first().innerText()).trim(),title,'Search returned the wrong title')
    await link.first().click()
    await page.waitForURL(origin+route)
    assert.equal((await page.locator('h1').innerText()).trim(),title)
    if(proof)await exerciseViews(page,info.id,proof)
    return {status:'visible locally',url:origin+route,archive:origin+info.archive,homepage:info.home,search:query}
  }finally{await browser.close()}
}
