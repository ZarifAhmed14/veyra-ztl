import {createHmac,randomUUID} from 'node:crypto'
import {initial,reduce} from './domain.ts'
export default function handler(req:any,res:any){
const key=process.env.SESSION_SECRET
res.setHeader('Cache-Control','no-store')
if(!key)return res.status(503).json({error:'Signing unavailable'})
function sign(x:any){return createHmac('sha256',key).update(JSON.stringify(x)).digest('hex')}
try{
 if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host||!req.headers['content-type']?.startsWith('application/json')||JSON.stringify(req.body).length>150000)throw Error()
 const {packet,action,role,reset}=req.body
 if(!['Reviewer','Analyst'].includes(role))throw Error()
 const name=req.body.replay===true?'vypractice':'vy'
 const cookie=req.headers.cookie?.split('; ').find((s:string)=>s.startsWith(name+'='))?.slice(name.length+1)||''
 let [id,actor,sig]=cookie.split('.')
 let state
 if(reset===true||!packet){
 if(action)throw Error()
 id=randomUUID();state=initial()
 }else{
 state=packet.state
 if(!id||sig!==sign([id,actor])||packet.sig!==sign([id,state])||Date.now()-state.created>86400000)throw Error()
 if(action){if(actor!==role)throw Error();state=reduce(state,action,role)}
 }
 res.setHeader('Set-Cookie',name+'='+id+'.'+role+'.'+sign([id,role])+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400')
 res.json({state,sig:sign([id,state])})
}catch{res.status(403).json({error:'Request rejected. Check role and revision.'})}
}
