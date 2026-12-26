import {get,set,update} from 'idb-keyval'
import {reduce,initial, type State} from './domain.ts'
export const hosted=import.meta.env.PROD&&import.meta.env.BASE_URL==='/'
let temp=false,packet:any
export const replay=new URLSearchParams(location.search).has('replay')
const storage=replay?'practice':'workspace'
export const mode=()=> (hosted?'Signed sandbox':'Local simulation')+(temp?' · temporary':'')
export const role=location.pathname.includes('/admin')||location.pathname.endsWith('/demo-admin')?'Reviewer':'Analyst'
export async function session(action?:any,reset=false):Promise<State>{
 if(!packet)try{packet=await get(storage)}catch{temp=true}
 if(packet&&Date.now()-packet.state.created>86400000){packet=null;reset=true;if(action)throw Error('Expired session. Reload.') }
 let next=packet
 if(hosted){
 const res=await fetch('/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role,packet,action,reset,replay})})
 if(!res.ok)throw Error('Session rejected. Refresh or reset this sandbox.')
 next=await res.json()
 }else if(!packet||reset)next={state:initial()}
 else if(action)next={state:reduce(packet.state,action,role)}
 if(!temp)await update<any>(storage,old=>{
 if(!reset&&old&&old.state.rev!==(action?action.rev:packet?.state.rev))throw Error('Stale revision. Reload.')
 return next}).catch(e=>{if(e.message.includes('Stale'))throw e;temp=true})
 packet=next;return next.state
}
