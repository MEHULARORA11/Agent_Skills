import {readKitFromRoot} from './lab.mjs'
import {exerciseViews} from './proof.mjs'
// Run against a trusted, disposable Decrypted checkout and its local preview.
// Use the site's pinned browser tooling. Keep captures outside both checkouts.
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {createRequire} from 'node:module'
import {verifyPreview} from './release.mjs'
import {segment} from './contract.mjs'

const [, ,site,id,digest,port='3000']=process.argv
assert(site&&/^\d{1,5}$/.test(port)&&Number(port)>0&&Number(port)<=65535,'Use browser.mjs ROOT ID DIGEST PORT')
const root=resolve(site)
const report=verifyPreview(root,id,digest)
const proof=existsSync(join(root,'components/experiments',id))?readKitFromRoot(root,id).proof:null
const origin='http://127.0.0.1:'+port
const route='/writing/'+report.slug+'/'
const expected=readFileSync(join(root,'dist',route,'index.html'))
const engines=createRequire(join(root,'package.json'))('@playwright/test')
const screenshots=mkdtempSync(join(tmpdir(),'lesson-screens-'))

async function capture(el,name){
  await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
  // Preserve real reading chrome in a separate frame. A sticky heading may
  // otherwise cover the decisive part of a tall element during auto-scroll.
  await el.page().screenshot({path:join(screenshots,name+'-viewport.png'),animations:'disabled'})
  await el.screenshot({path:join(screenshots,name+'.png'),animations:'disabled',style:'.toc,.progress,.skip { visibility:hidden !important }'})
}

async function exercise(lab,kind,name){
  const key=(await lab.getAttribute('id')).slice(id.length+2)
  assert(segment.test(key)&&(kind==='Compare'||report.files.includes('data/'+key+'.json')),'Expected a generated lesson sidecar')
  const d=kind==='Compare'?null:JSON.parse(readFileSync(join(root,'content/posts',id,'data',key+'.json'),'utf8'))
  await lab.scrollIntoViewIfNeeded()
  await lab.locator('.enhance').waitFor({state:'attached'})
  if(await lab.locator('.toggle').count())await lab.locator('.toggle').click()
  const stage=lab.locator('.stage')
  await stage.waitFor()
  const button=name=>stage.getByRole('button',{name,exact:true})
  if(kind==='Compare'){
    const modes=stage.getByRole('button')
    const captions=stage.locator('.pair figcaption')
    for(const i of [0,1,2,0]){
      if(i===1)await modes.nth(i).tap()
      else await modes.nth(i).press('Enter')
      const labels=await modes.allTextContents()
      assert.deepEqual(await captions.allTextContents(),i===2?labels.slice(0,2):[labels[i]])
      for(const img of await stage.locator('.pair img').all())await img.evaluate(el=>el.decode())
      if(i===2){
        const result=await stage.getByRole('status').textContent()
        await capture(stage,name+'-both')
        assert(result.trim()&&(await lab.locator('.fallback').textContent()).includes(result))
      }
    }
  }else if(kind==='ScenarioLab'){
    const points=stage.locator('.bar-rows button,.time-labels button')
    for(const [scenario,c] of d.scenarios.entries()){
      await stage.locator('.scenario-tabs').getByRole('button',{name:c.label,exact:true}).tap()
      if(scenario===1)await capture(stage,name+'-changed')
      for(const [i,value] of c.values.entries()){
        await points.nth(i).press('Enter')
        assert.equal(await stage.locator('.finding strong').textContent(),d.measure+' · '+value+' at '+d.labels[i])
        assert((await stage.locator('.finding').textContent()).includes(c.note))
      }
    }
    await button('Reset comparison').click()
    assert.equal(await stage.locator('.scenario-tabs button').first().getAttribute('aria-pressed'),'true')
    assert.equal(await points.last().getAttribute('aria-pressed'),'true')
  }else if(kind==='KnowledgeCheck'){
    for(const [i,o] of d.options.entries()){
      await stage.getByRole('radio').nth(i).check()
      await button('Check answer').press('Enter')
      assert((await stage.getByRole('status').textContent()).includes(o.rationale))
      if(i===0)await capture(stage,name+'-response')
    }
    await button('Reset').click()
    assert.equal(await stage.locator('input:checked').count(),0)
  }else if(kind==='ParameterExplorer'){
    const slider=stage.getByRole('slider')
    for(const [i,c] of d.cases.entries()){
      await slider.press(i?'ArrowRight':'Home')
      assert.equal(await slider.getAttribute('aria-valuetext'),c.input+' '+d.inputUnit)
      if(i===d.cases.length-1)await capture(stage,name+'-end')
      assert.equal(await stage.locator('.result').textContent(),d.outputLabel+' · '+c.output+' '+(c.output===1&&d.outputUnit==='items'?'item':d.outputUnit))
    }
    await button('Reset').click()
    assert.equal(await slider.getAttribute('aria-valuetext'),d.initial+' '+d.inputUnit)
  }else if(kind==='ScrollStory'){
    for(const link of await stage.getByRole('link').all())await link.click()
    assert.equal(await lab.locator('.fallback h3').count(),d.steps.length)
  }else{
    for(const [i,row] of (d.steps??d.frames).entries()){
      if(i)await button('Next').click()
      if(kind==='CodeStepper')assert((await stage.locator('.result').textContent()).includes(row.state))
      else{
        const img=stage.locator('.frame img')
        assert.equal(await img.getAttribute('alt'),row.alt)
        await img.evaluate(el=>el.decode())
      }
      if(i===1)await capture(stage,name+'-step')
    }
    await button('Reset').click()
    assert(await button('Previous').isDisabled())
  }
}

const engine=process.env.LESSON_BROWSER||'chromium'
assert(['chromium','webkit'].includes(engine),'Use chromium or webkit')
const browser=await engines[engine].launch()
try{
  const layouts=[[390,'dark',true],[900,'light',true],[1360,'light',true],[320,'light',false]]
  if(proof)layouts.unshift([320,'light',true])
  for(const [width,colorScheme,javaScriptEnabled] of layouts){
    const page=await browser.newPage({viewport:{width,height:900},colorScheme,javaScriptEnabled,hasTouch:true})
    page.setDefaultTimeout(8000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.name))
    await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
    const response=await page.goto(origin+route)
    assert(response.ok()&&(await response.body()).equals(expected),'Preview differs from checked dist')
    const labs=page.locator('.lesson')
    assert.equal(await labs.count(),report.components.length)
    if(javaScriptEnabled&&proof)await exerciseViews(page,id,proof,(stage,key)=>capture(stage,width+'-'+key))
    for(const [i,kind] of report.components.entries()){
      const lab=labs.nth(i)
      assert.equal(await lab.getAttribute('data-kind'),kind)
      const name=width+'-'+(javaScriptEnabled?'':'static-')+i
      const key=(await lab.getAttribute('id')).slice(id.length+2)
      if(javaScriptEnabled&&proof?.[key])continue
      if(javaScriptEnabled)await exercise(lab,kind,name)
      else assert(await lab.locator('.fallback').isVisible(),'Missing static explanation')
      await capture(lab,name)
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal page overflow')
    if(javaScriptEnabled&&width===390){
      for(const mode of [{media:'print'},{media:'screen',reducedMotion:'reduce'}]){
        await page.emulateMedia(mode)
        for(const lab of await labs.all()){
          await lab.locator('.fallback').waitFor({state:'visible'})
          await lab.locator('.stage').waitFor({state:'hidden'})
        }
      }
      console.log('Print and reduced-motion explanations checked')
    }
    assert.deepEqual(errors,[],'Unexpected page error')
    await page.close()
    console.log(width,colorScheme,javaScriptEnabled?'interactive':'static',report.components.length,'lessons checked')
  }
  console.log('Inspect private screenshots in',screenshots)
}finally{
  await browser.close()
}
