import assert from 'node:assert/strict'
import {initial,reduce,band,score,gaps,notice,today,contract,seed} from './domain.ts'
import {analyze,evaluate} from './model.ts'
import handler from './api/review.mjs'
import {randomUUID} from 'node:crypto'
const s=initial(),v=s.vs[0]
assert.deepEqual([29,30,59,60,79,80].map(band),['Low','Guarded','Guarded','High','High','Critical'])
assert.equal(score(v),80)
assert.equal(score({...v,contract:24}),55)
assert.equal(score({...v,expires:today}),55)
assert.equal(score({...v,contract:24,expires:today}),30)
assert.deepEqual(notice(v),{due:'2026-12-31',left:5,label:'Urgent'})
assert.equal(seed().reduce((n,x)=>n+x.fee,0),58000000)
assert.equal(gaps({...v,expires:today,issued:'2027-01-01'})[1],true)
assert.equal(gaps({...v,hours:0})[0],true)
assert.equal(gaps({...v,contract:12})[0],true)
assert.equal(analyze(contract(v))[0].value,72)
assert.equal(evaluate().filter(r=>r.pass).length,12)
const a={op:randomUUID(),id:'BS',type:'Approved',reason:'Current evidence',rev:0}
const done=reduce(s,a,'Reviewer')
assert.equal(done.vs[1].status,'Approved')
assert.equal(reduce(done,a,'Reviewer').events.length,1)
assert.throws(()=>reduce(s,a,'Analyst'))
assert.throws(()=>reduce(s,{...a,id:'MV'},'Reviewer'))
assert.throws(()=>reduce(done,{...a,op:randomUUID()},'Reviewer'))
process.env.SESSION_SECRET=randomUUID()
function call(body,cookie=''){
 let data={}
 handler({body,method:'POST',headers:{cookie,origin:'https://example.test',host:'example.test','content-type':'application/json'}},{setHeader(k,v){if(k==='Set-Cookie')data.cookie=v.split(';')[0]},status(s){data.status=s;return this},json(p){data.packet=p}})
 return data
}
const role='Reviewer',x=call({role}),y=call({role})
const packet=x.packet
assert.equal(call({role,packet,action:a},x.cookie).packet.state.rev,1)
assert.equal(call({role,packet,action:a},y.cookie).status,403)
assert.equal(call({role,packet,action:{...a,score:0}},x.cookie).status,403)
packet.state.vs[1].fee=1
assert.equal(call({role,packet,action:a},x.cookie).status,403)
console.log('Formula, evidence, inference, role, duplicate, stale, signature and workspace checks passed')
