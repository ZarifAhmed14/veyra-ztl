import {get,set,update} from 'idb-keyval'
import {reduce,initial, type State} from './domain.ts'
export const hosted=import.meta.env.PROD&&import.meta.env.BASE_URL==='/'
let temp=false,packet:any
export const mode=()=> (hosted?'Signed sandbox':'Local simulation')+(temp?' · temporary':'')
export const role=location.pathname.includes('/admin')||location.pathname.endsWith('/demo-admin')?'Reviewer':'Analyst'
export async function session(action?:any,reset=false):Promise<State>{
 if(!packet)try{packet=await get('workspace')}catch{temp=true}
 if(packet&&Date.now()-packet.state.created>86400000){packet=null;reset=true}
 let next=packet
 if(hosted){
 const res=await fetch('/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role,packet,action,reset})})
 if(!res.ok)throw Error('Session rejected. Refresh or reset this sandbox.')
 next=await res.json()
 }else if(!packet||reset)next={state:initial()}
 else if(action)next={state:reduce(packet.state,action,role)}
 if(!temp)await update<any>('workspace',old=>{
 if(action&&old?.state.rev!==action.rev)throw Error('Stale revision. Reload.')
 return next})
 packet=next;return next.state
}
