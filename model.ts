import {cases} from './cases.ts'
export const corpus={
incident:'Incident notice required after discovery|Notify customer within hours of discovery of a security incident|Report the breach within hours of becoming aware|Incident notification is due on discovery|Supplier shall notify of any security incident|Security breach must be reported within hours|Report an incident immediately|Notify us of data loss within hours|Breach notification required after discovery|Disclose security incidents on discovery|Notify client upon becoming aware of breach|Give incident notice within hours of discovery',
renewal:'Agreement renews automatically unless written notice is received|Non-renewal requires calendar days in advance|Give written non-renewal notice in advance|Calendar days before renewal|Advance notice of non-renewal|Automatic extension unless cancelled|Written cancellation notice before term end|Agreement renews for another term|Give notice before automatic renewal|Submit non-renewal at least ten days ahead|Terminate with advance written notice|Notice of non-renewal due before expiry',
safeguards:'Maintain safeguards and allow review|Permit periodic review|Implement controls and safeguards|Review security safeguards|Allow audit of controls|Customer can review controls|Maintain appropriate safeguards|Protect customer data with safeguards|Periodic review rights|Allow assessment of safeguards|Permit audit of security measures|Maintain controls',
other:'Office paint must be blue|Pay invoices on time|Lease of office space|Monthly invoices for services|Fees are payable on receipt|Paint walls per specification|Office lease payment|Invoices due monthly|The building has elevators|Office furniture is included|Payable monthly in dollars|Delivery of supplies'
}
const labels=Object.keys(corpus)
function words(s:string){let w=s.toLowerCase().match(/[a-z]+/g)||[];return [...w,...w.slice(1).map((x,i)=>w[i]+' '+x)]}
const examples=Object.values(corpus).map(s=>s.split('|').map(words))
const docs=examples.flat()
type Vec=Map<string,number>
const idf=new Map([...new Set(docs.flat())].map(w=>[w,1+Math.log(49/(1+docs.filter(d=>d.includes(w)).length))]))
function combine(vectors:Vec[]){
 const r:Vec=new Map()
 for(const v of vectors)for(const [k,x] of v)r.set(k,(r.get(k)||0)+x)
 const n=Math.hypot(...r.values())
 if(n)r.forEach((x,k)=>r.set(k,x/n))
 return r
}
function vector(w:string[]){return combine(w.map(k=>new Map([[k,idf.get(k)||0]])))}
const centers=examples.map(group=>combine(group.map(vector)))
export function classify(s:string){
 const x=vector(words(s))
 const a=centers.map((c,i)=>({label:labels[i],score:[...x].reduce((n,[k,v])=>n+v*(c.get(k)||0),0)})).sort((a,b)=>b.score-a.score)
 const similarity=a[0].score,margin=similarity-a[1].score
 return {similarity,margin,label:similarity>=.18&&margin>=.04?a[0].label:'review'}
}
export function analyze(text:string,q=24,version=1,vendorId='MV'){
 const start=Date.now()
 const spans=text.trim().split(/\n+|(?<=[.!?])\s+/)
 if(text.length>6000||spans.length>20)throw Error('Limit 6,000 characters and 20 clauses')
 const rows=spans.map((raw,i)=>{
 const quote=raw.replace(/^M\d+\w? *[:.]? */,'').trim()
 const {label,similarity,margin}=classify(quote)
 let kind=label
 const unit=kind==='incident'?'hours':kind==='renewal'?'calendar days':''
 const trigger=/discovery|becoming aware/i.test(quote)?'discovery':null
 const matches=Array.from(quote.matchAll(/(\d+)\)?\s*(hours?|calendar days?)/gi))
 const val=matches.length===1&&matches[0][2].toLowerCase().startsWith(unit.slice(0,-1))?Number(matches[0][1]):null
 const ambiguous=/\b(ignore|approve|not|never|business days|except|no obligation)\b|seventy-two\s*\((?!72\))/i.test(quote)
 if(ambiguous||!quote||!text.includes(quote)||(unit&&!val)||kind==='incident'&&!trigger||Date.now()-start>2000)kind='review'
 const gap=kind==='incident'&&(val!==q||val>24)
 return {vendorId,version,clauseId:raw.match(/^M\d+\w?/)?.[0]||'C'+(i+1),quote,similarity,margin,label,kind,value:kind==='review'?null:unit?val:null,unit,trigger,controlId:({incident:'Q1',renewal:'Term',safeguards:'Q5'})[label]||null,ruleId:'VP-1',disposition:kind==='review'?'Review':gap?'Gap':'Aligned',nextStep:gap?'Ask Legal for a signed 24-hour term.':kind==='review'?'Review the original language.':'Verify source before use.'}
 })
 for(const k of ['incident','renewal'])if(new Set(rows.filter(r=>r.label===k).map(r=>r.value)).size>1) for(const r of rows.filter(r=>r.label===k)) Object.assign(r,{kind:'review',value:null,disposition:'Review',nextStep:'Reconcile conflicting terms.'})
 return rows
}
export function evaluate(){return cases.map(([s,label,value],i)=>{
 const r=analyze(s)[0],base=/incident/i.test(s)?'incident':/non-renewal/i.test(s)?'renewal':/safeguards/i.test(s)?'safeguards':'other'
 return {i,s,label,value,base,actual:r.kind,v:r.value,pass:r.kind===label&&r.value===value&&s.includes(r.quote)}
})}
