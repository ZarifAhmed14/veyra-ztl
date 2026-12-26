import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execSync} from 'node:child_process'
const base='https://veyra-ztl-26.vercel.app'
const version=execSync('git rev-parse --short HEAD').toString().trim()
const claims=fs.readFileSync('prompt.txt','utf8').match(/^F\d\..*/gm).map(x=>x.split(' | ')[1].slice(7))
const b=await chromium.launch({channel:'chrome'})
const results=[],errors=[]
const actions=['Create vendor','Check evidence','Analyze clauses','Preview both fixes','Show notice window','Hosting','Request changes','Approve Beacon']
const expected=['5 assigned checks','Expired · December 15, 2026','48-hour gap','80 → 30','December 31, 2026','2 suppliers','2 assigned corrective actions','Five controls verified against current evidence.']
async function page(width=1440){
const p=await b.newPage({viewport:{width,height:900}})
p.setDefaultTimeout(10000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',x=>{if(x.type()==='error')errors.push(x.text())})
return p
}
async function goto(p,url){
await p.goto(base+url,{waitUntil:'domcontentloaded'})
await p.locator('main').waitFor()
}
const click=(p,name)=>p.getByRole('button',{name,exact:true}).click()
const see=(p,t)=>p.getByText(t,{exact:false}).first().waitFor()
async function claim(p,i){
await goto(p,claims[i])
await click(p,actions[i])
if(i===7)await see(p,"Review again");await see(p,expected[i])
const str=await p.locator('main').innerText()
for(const s of [['Lumen Relay','Operations'],['replacement'],['M4','72 hours','24 hours'],['Saved score 80','−25'],['5 days left','$240,000'],['80%','$300,000','Meridian'],['Changes requested','Legal','Security'],['Approved']][i])assert.ok(str.includes(s),s)
if(i===7){await p.reload();await see(p,"Review again");await see(p,'Approved'); await see(p,expected[i])}
if(i>=6){await p.getByText('View audit event').click();await see(p,i===6?'Changes requested':'Approved')}
console.log('ok',i+1)
}
async function check(id,expected,fn){
try{await fn();results.push({id,status:'Passed',expected,observed:'Matched',version,at:new Date().toISOString(),base})}catch(e){console.error(id,e.message.slice(0,300));results.push({id,status:'Failed',expected,observed:'Mismatch',version})}
}
try{
for(let i=0;i<8;i++)await check('F'+(i+1),expected[i],async()=>{const p=await page();try{await claim(p,i)}finally{await p.close()}})
await check('Mixed','Mobile F7 F2 F4 F8 F1 F6 F5 F3',async()=>{const p=await page(360);for(const i of [7,2,4,8,1,6,5,3])await claim(p,i-1);await p.close()})
const routes=['/','/features','/demo-user','/demo-admin','/app','/admin','/audit','/data','/security','/architecture','/documentation','/presentation','/pitchdeck','/launch','/project','/prompt',...claims]
await check('Routes',routes.length+' direct links and refreshes',async()=>{
const p=await page(360)
for(const r of routes){
await goto(p,r)
await p.reload()
await p.locator('main').waitFor()
assert.ok((await p.locator('main').innerText()).length>30,r)
if(await p.evaluate(()=>document.documentElement.scrollWidth>360))console.log('overflow',r)
}
await p.close()
})
await check('Flow','Reject blocked packet, remediate, verify, approve and reset',async()=>{
const p=await page()
await goto(p,claims[6]);await click(p,'Approve');await see(p,'Resolve open evidence')
await click(p,'Request changes');await see(p,expected[6])
await p.getByText('Return to analyst').click()
await p.getByLabel('Attach M4b').check()
await click(p,'Submit packet');await see(p,'Submit packet · Saved')
await goto(p,claims[6]);await click(p,'Verify replacements · M4b 24h + E2b 2027')
await see(p,'Guarded')
await click(p,'Approve');await see(p,'Review again')
p.once('dialog',d=>d.accept());await click(p,'Reset workspace');await see(p,'In review')
await goto(p,claims[2])
await p.getByLabel('Agreement').fill('Supplier shall notify Customer of a security incident within 12 hours of discovery.')
await p.getByLabel('Q1 · Promised hours').fill('12')
await click(p,'Analyze clauses');await see(p,'0-hour gap')
await p.keyboard.press('Tab')
await p.close()
})
console.log('errors',errors.slice(0,4),results.map(r=>r.id+' '+r.status))
if(process.argv.includes('--record'))fs.writeFileSync('evidence.json',JSON.stringify(results,null,2))
if(errors.length||results.some(r=>r.status==='Failed'))process.exitCode=1
}finally{await b.close()}
