import assert from 'node:assert/strict'

// Actions are accessible names and keystrokes. No selectors or JavaScript
// supplied by an article or a proof file are evaluated.
export async function exerciseViews(page,id,proof,capture=async()=>{}){
  async function view(key){
    const lab=page.locator('#'+id+'--'+key)
    await lab.scrollIntoViewIfNeeded()
    const stage=lab.locator('.stage')
    await stage.locator('[data-scene]').waitFor({state:'visible'})
    return stage
  }
  async function observe(stage,expected){
    const evidence=stage.locator('[data-evidence]')
    await evidence.filter({hasText:expected}).waitFor({state:'visible',timeout:4000})
    const actual=(await evidence.innerText()).replace(/\s+/g,' ')
    assert(actual.includes(expected),'Missing evidence '+expected)
    assert(await stage.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Lab overflow')
    const scene=stage.locator('[data-scene]')
    const markup=await scene.evaluate(el=>el.innerHTML)
    const image=await scene.screenshot({animations:'disabled'})
    return {markup,image}
  }
  for(const [key,steps] of Object.entries(proof)){
    const stage=await view(key)
    await capture(stage,key+'-initial')
    for(const [i,s] of steps.entries()){
      const out=s.observe?await view(s.observe):stage
      const before=await observe(out,s.before)
      const role=s.button?'button':s.slider?'slider':'textbox'
      const action=stage.getByRole(role,{name:s[role],exact:true})
      if(s.slider)await action.press(s.value)
      else if(s.textbox)await action.fill(s.value)
      else if(i%2||!await page.evaluate(()=>navigator.maxTouchPoints))await action.press('Enter')
      else await action.tap()
      const after=await observe(out,s.after)
      assert.notEqual(before.markup,after.markup,'A caption changed without a scene change in '+key)
      assert(!before.image.equals(after.image),'Scene looks identical after an action in '+key)
      await capture(out,key+'-'+i)
    }
  }
}
