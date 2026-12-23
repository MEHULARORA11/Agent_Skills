import assert from 'node:assert/strict'

export const segment = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const tiers = {Compare:1, ScenarioLab:2, ParameterExplorer:2, KnowledgeCheck:1, CodeStepper:1, ScrollStory:1, AnimatedDiagram:1}
export function plain(v, label, max=500, min=1) {
  assert(typeof v==='string' && v.trim()===v && !/[\x00-\x1f<>]/.test(v) &&
    [...v].length>=min && [...v].length<=max, 'Expected plain text for '+label)
}
function fields(obj, keys) {
  assert.deepEqual(Object.keys(obj).sort(), keys.split(' ').sort(),'Unexpected or missing fields. Expected '+keys)
}
const unique = xs => assert.equal(new Set(xs).size,xs.length,'Repeated label, key or value')
const list = (xs,min,max) => assert(Array.isArray(xs) && xs.length>=min && xs.length<=max,'Expected '+min+'–'+max+' items')
export const attr = x => x.replaceAll('&','&amp;').replaceAll('"','&quot;')
export const literal = x => x.replace(/[\\\x60*_{}\[\]#|~<>]/g,'\\$&').replace(/&/g,'&amp;')
const intro = 'schemaVersion source '
export function validateData(kind,d) {
  assert(Object.hasOwn(tiers,kind)&&kind!=='Compare','Unsupported data lesson type')
  assert.equal(d.schemaVersion,1,'Unsupported data format')
  plain(d.source,'source')
  assert(/\bsynthetic\b|\b\d{4}-\d\d-\d\d\b/i.test(d.source),'Date the data source or declare synthetic')
  if(kind==='ScenarioLab'){
    fields(d,intro+'view condition measure labels scenarios')
    assert(['bars','line'].includes(d.view),'Use bars or line')
    plain(d.condition,'condition',65)
    plain(d.measure,'measure',55)
    list(d.labels,2,8)
    d.labels.forEach(label=>plain(label,'point',32))
    unique(d.labels)
    list(d.scenarios,2,5)
    for(const row of d.scenarios){
      fields(row,'label values note')
      plain(row.label,'condition label',38)
      plain(row.note,'interpretation',320,12)
      list(row.values,d.labels.length,d.labels.length)
      assert(row.values.every(v=>Number.isFinite(v)&&v>=0&&v<=1000000),'Invalid chart observation')
    }
    unique(d.scenarios.map(row=>row.label))
    assert(new Set(d.scenarios.map(row=>row.values.join(','))).size>1,'No observable contrast')
  } else if(kind==='ParameterExplorer'){
    fields(d,intro+'inputLabel inputUnit outputLabel outputUnit cases initial')
    for(const key of ['inputLabel','inputUnit','outputLabel','outputUnit']) plain(d[key],key)
    list(d.cases,2,50)
    let last=-Infinity
    for(const pair of d.cases) {
      fields(pair,'input output')
      assert(Number.isFinite(pair.input)&&Number.isFinite(pair.output)&&pair.input>last,'Expected strictly increasing finite observations')
      last=pair.input
    }
    assert(d.cases.some(c=>c.input===d.initial),'Initial value missing')
  } else if(kind==='KnowledgeCheck'){
    fields(d,intro+'question options answer')
    list(d.options,2,5)
    plain(d.question,'question')
    for(const o of d.options){
      fields(o,'key label rationale')
      plain(o.key,'key'); assert(segment.test(o.key),'Invalid answer key')
      plain(o.label,'label'); plain(o.rationale,'rationale')
    }
    unique(d.options.map(o=>o.key)); unique(d.options.map(o=>o.label))
    assert(d.options.some(o=>o.key===d.answer),'Answer does not match an option')
  } else if(kind==='CodeStepper'){
    fields(d,intro+'language listing steps')
    assert(/^[a-z][a-z0-9-]*$/.test(d.language) && typeof d.listing==='string' && d.listing.trim() &&
      !d.listing.includes('\x60\x60\x60') && !d.listing.includes('\r'),'Expected a literal LF listing and a language')
    const n=d.listing.split('\n').length
    assert(n<=200,'Listing exceeds 200 lines')
    list(d.steps,2,20)
    for(const s of d.steps){
      fields(s,'label from to state')
      plain(s.label,'label'); plain(s.state,'state')
      assert(Number.isInteger(s.from)&&Number.isInteger(s.to)&&s.from>0&&s.to<=n&&s.to>=s.from,'Line range out of bounds')
    }
    unique(d.steps.map(s=>s.label))
  } else {
    const scroll=kind==='ScrollStory', rows=scroll?d.steps:d.frames
    fields(d,intro+(scroll?'steps':'frames'))
    list(rows,2,scroll?8:12)
    for(const row of rows){
      fields(row,scroll?'key label image alt':'label image alt durationMs')
      plain(row.label,'step label'); plain(row.alt,'alt',300)
      assert(/^\.\/assets\/[a-z0-9]+(?:-[a-z0-9]+)*\.png$/.test(row.image),'Expected a local PNG still')
      if(scroll) { plain(row.key,'key'); assert(segment.test(row.key),'Invalid step key') }
      else assert(Number.isInteger(row.durationMs)&&row.durationMs>=500&&row.durationMs<=5000,'Invalid frame duration')
    }
    if(scroll) unique(rows.map(r=>r.key))
    unique(rows.map(r=>r.label))
  }
}

export function dimensions(bytes) {
  assert(bytes.length>32 && bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a' &&
    bytes.toString('ascii',12,16)==='IHDR','Expected PNG')
  const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20)
  assert(w&&h,'Empty image')
  return [w,h]
}
