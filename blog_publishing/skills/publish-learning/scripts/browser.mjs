// Run against a trusted, disposable Decrypted checkout and its local preview.
// Use the site's pinned browser tooling. Keep captures outside both checkouts.
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {createRequire} from 'node:module'
import {verifyPreview} from './release.mjs'
import {segment} from './contract.mjs'

const [, ,site,id,digest,port='3000']=process.argv
assert(site&&/^\d{1,5}$/.test(port)&&Number(port)>0&&Number(port)<=65535,'Use browser.mjs ROOT ID DIGEST PORT')
const root=resolve(site)
const report=verifyPreview(root,id,digest)
const origin='http://127.0.0.1:'+port
const route='/writing/'+report.slug+'/'
const expected=readFileSync(join(root,'dist',route,'index.html'))
const {chromium}=createRequire(join(root,'package.json'))('@playwright/test')
const screenshots=mkdtempSync(join(tmpdir(),'lesson-screens-'))

async function exercise(lab,kind){
  const key=(await lab.getAttribute('id')).slice(id.length+2)
  assert(segment.test(key)&&report.files.includes('data/'+key+'.json'),'Expected a generated lesson sidecar')
  const d=JSON.parse(readFileSync(join(root,'content/posts',id,'data',key+'.json'),'utf8'))
  await lab.scrollIntoViewIfNeeded()
  await lab.locator('.enhance').waitFor({state:'attached'})
  if(await lab.locator('.toggle').count())await lab.locator('.toggle').click()
  const stage=lab.locator('.stage')
  await stage.waitFor()
  const button=name=>stage.getByRole('button',{name,exact:true})
  if(kind==='ScenarioLab'){
    const points=stage.locator('.bar-rows button,.time-labels button')
    for(const c of d.scenarios){
      await stage.locator('.scenario-tabs').getByRole('button',{name:c.label,exact:true}).tap()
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
    }
    await button('Reset').click()
    assert.equal(await stage.locator('input:checked').count(),0)
  }else if(kind==='ParameterExplorer'){
    const slider=stage.getByRole('slider')
    for(const [i,c] of d.cases.entries()){
      await slider.press(i?'ArrowRight':'Home')
      assert.equal(await slider.getAttribute('aria-valuetext'),c.input+' '+d.inputUnit)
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
      else assert.equal(await stage.locator('.frame img').getAttribute('alt'),row.alt)
    }
    await button('Reset').click()
    assert(await button('Previous').isDisabled())
  }
}

const browser=await chromium.launch()
try{
  for(const [width,colorScheme,javaScriptEnabled] of [[390,'dark',true],[900,'light',true],[1360,'light',true],[320,'light',false]]){
    const page=await browser.newPage({viewport:{width,height:900},colorScheme,javaScriptEnabled,hasTouch:true})
    page.setDefaultTimeout(8000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.name))
    await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
    const response=await page.goto(origin+route)
    assert(response.ok()&&(await response.body()).equals(expected),'Preview differs from checked dist')
    const labs=page.locator('.lesson')
    assert.equal(await labs.count(),report.components.length)
    for(const [i,kind] of report.components.entries()){
      const lab=labs.nth(i)
      assert.equal(await lab.getAttribute('data-kind'),kind)
      if(javaScriptEnabled)await exercise(lab,kind)
      else assert(await lab.locator('.fallback').isVisible(),'Missing static explanation')
      await lab.screenshot({path:join(screenshots,width+'-'+i+'.png'),animations:'disabled'})
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal page overflow')
    assert.deepEqual(errors,[],'Unexpected page error')
    await page.close()
    console.log(width,colorScheme,javaScriptEnabled?'interactive':'static',report.components.length,'lessons checked')
  }
  console.log('Inspect private screenshots in',screenshots)
}finally{
  await browser.close()
}
