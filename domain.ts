import {analyze} from './model.ts'
export const today='2026-12-26'
export const add=(date:string,n:number)=>new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10)
export const checks=['Incident notification (hours)','Independent assurance','Privileged access MFA','Recovery tested','Safeguards & review rights']
export const owners=['Legal','Security','Identity','Operations','Legal']
export const fix=['Secure a signed 24-hour term','Request a replacement assurance report','Verify MFA','Verify recovery test','Obtain review rights']
export const reason='Five controls verified against current evidence.'
export function vendor(id:string,name:string,category:string,dollars:number,critical:boolean,access:boolean,owner:string,renew:string){
return {id,name,category,fee:dollars*100,critical,access,owner,renew,days:60,active:true,issued:'2026-01-01',scope:true,attested:false,waiver:'',status:'In review',rev:1,answers:['Yes','Yes','Yes','Yes','Yes'],hours:24,contract:id==='MV'?72:24,expires:id==='MV'?'2026-12-15':'2027-12-31',proof:[true,true,true,true,true],tasks:[] as number[],note:'',next:'',pending:false,decision:'',why:''}
}
export type Vendor=ReturnType<typeof vendor>
export function seed(){return [
vendor('MV','Meridian Vault','Hosting',240000,true,true,'Operations','2027-03-01'),
vendor('BS','Beacon Stack','Hosting',60000,false,false,'Finance','2027-09-12'),
vendor('AD','Alder Dispatch','Logistics',90000,true,false,'Operations','2027-03-18'),
{...vendor('WP','Wren Payroll','Payroll',120000,false,true,'People','2027-06-04'),proof:[true,true,false,true,true]},
{...vendor('CL','Copper Ledger','Finance',45000,false,true,'Finance','2027-04-21'),status:'Approved',next:'2027-02-15'},
{...vendor('GD','Grove Desk','Facilities',25000,false,false,'Facilities','2027-11-01'),status:'Approved',next:'2027-08-15'}]}
export function contract(v:Vendor){return 'M4 Supplier shall notify Customer of a security incident within '+v.contract+' hours of discovery.\nM7 This agreement renews automatically on '+date(v.renew)+' unless written notice of non-renewal is received at least '+v.days+' calendar days in advance.\nM9 Supplier shall maintain safeguards and permit periodic review.'}
export function date(d:string){return new Date(d).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})}
export function notice(v:Vendor){
 const due=add(v.renew,-v.days),left=(Date.parse(due)-Date.parse(today))/86400000
 return {due,left,label:left<0?'Missed':!left?'Due today':left<=7?'Urgent':left<=30?'Upcoming':'Later'}
}
export function sla(v:Vendor){
 const s=score(v),t=notice(v)
 return {owner:t.left<=0||s>=80?'Risk director':s>=60?'Risk':'Reviewer',due:add(today,Math.max(0,Math.min(t.left-1,s>=80?0:s>=60?2:5)))}
}
export function gaps(v:Vendor){return checks.map((_,i)=>(i===3&&v.waiver&&!v.critical&&!v.access?false:!v.proof[i]||v.answers?.[i]!=='Yes')||(!i&&(!v.hours||v.hours>24||v.hours!==v.contract))||(i===1&&(!v.expires||v.expires<today||!v.issued||v.issued>today||!v.scope||v.attested)))}
export function factors(v:Vendor){const [a,b,c,d,e]=gaps(v);return [v.critical?20:0,v.access?10:0,a?25:0,b?25:0,c?10:0,d||e?10:0]}
export function score(v:Vendor){return factors(v).reduce((n,x)=>n+x,0)}
export const band=(s:number)=>s>=80?'Critical':s>=60?'High':s>=30?'Guarded':'Low'
export type State={vs:Vendor[],events:any[],rev:number,created:number,op:string}
export const initial=():State=>({vs:seed(),events:[],rev:0,created:Date.now(),op:''})
export function reduce(input:State,a:any,role:string):State{
 const s=structuredClone(input)
 function requireOk(ok:any,message='Action not allowed'){if(!ok)throw Error(message)}
 requireOk(a&&typeof a.id==='string'&&typeof a.op==='string'&&a.op.length<=50&&Object.keys(a).every(k=>['op','id','type','rev','data','reason'].includes(k)))
 if(s.op===a.op)return s
 requireOk(s.rev===a.rev,'Stale workspace. Refresh.')
 const {id,type,data,reason:note}=a
 const safe=(x:any,n=80)=>typeof x==='string'&&x.trim()&&x.length<=n
 requireOk(safe(id,32)&&/^[A-Z0-9-]+$/.test(id))
 const admin=['Approved','Changes requested','Verify replacements','Verify controls','Waive recovery','Reopen'].includes(type)
 requireOk(role===(admin?'Reviewer':'Analyst'))
 let v=s.vs.find(x=>x.id===id)
 let before=v?.status||'New',detail=''
 if(type==='Create vendor'){
 requireOk(!v,'Duplicate registration ID')
 requireOk(s.vs.length<36&&[data.name,data.owner,data.category].every(x=>safe(x))&&Number.isInteger(data.fee)&&data.fee>0&&data.fee<=1e11)
 v={...vendor(id,data.name,data.category,data.fee/100,!!data.critical,!!data.access,data.owner,'2027-12-31'),fee:data.fee,active:false,answers:checks.map(()=>'Unknown'),status:'Draft',proof:checks.map(()=>false)}
 s.vs.push(v)
 }else{
 requireOk(v)
 const editable=['Draft','Changes requested'].includes(v.status)
 if(admin){
 requireOk(type==='Reopen'?v.status==='Approved':v.status==='In review')
 if(type==='Reopen'){
 requireOk(safe(note,240));v.status='In review';v.note=note;v.next=''
 }else if(type==='Waive recovery'){
 requireOk(!v.critical&&!v.access&&safe(note,240));v.waiver=note;v.tasks=v.tasks.filter(i=>i!==3)
 }else if(type==='Verify controls'){
 v.tasks=v.tasks.filter(i=>gaps(v)[i])
 }else if(type==='Verify replacements'){
 requireOk(v.pending)
 v.pending=false;v.contract=24;v.scope=true;v.attested=false;v.issued='2026-12-20';v.expires='2027-12-31';v.proof[1]=true;v.answers[1]='Yes'
 v.tasks=v.tasks.filter(i=>gaps(v)[i])
 }else{
 requireOk(safe(note,240),'Give a reason')
 if(type==='Approved'){
 requireOk(!v.tasks.length&&!v.pending&&!gaps(v).some(Boolean),'Resolve open evidence gaps before approval')
 v.active=true;v.next=add(today,v.critical||v.access?90:365)
 }else{
 v.tasks=checks.map((_,i)=>i).filter(i=>gaps(v)[i])
 }
 v.status=type;v.note=note
 }
 }else if(type==='Save draft'||type==='Submit packet'){
 requireOk(editable&&Array.isArray(data.proof)&&data.proof.length===5&&data.proof.every(x=>typeof x==='boolean')&&Number.isInteger(data.hours)&&data.hours>0&&data.hours<=999)
 requireOk(typeof data.pending==='boolean')
 requireOk(data.answers?.length===5&&data.answers.every((x:string)=>['Yes','No','Unknown'].includes(x)))
 v.answers=data.answers;v.proof=data.proof.map((x:boolean,i:number)=>x&&v.answers[i]==='Yes');v.hours=data.hours;v.pending=!!data.pending
 if(type==='Submit packet')v.status='In review'
 }else if(type==='Record decision'){
 requireOk(['Renegotiate','Seek alternatives','Retain'].includes(data));v.decision=data;detail=data
 }else if(type==='Analyze clauses'){
 requireOk(safe(data.text,6000)&&Number.isInteger(data.hours)&&data.hours>=1&&data.hours<=999);detail='TF-IDF v1 · '+analyze(data.text,data.hours,v.rev,id).map(r=>r.clauseId+' '+r.disposition).join(', ')
 }else requireOk(type==='Check evidence')
 }
 v.rev++;s.rev++;s.op=a.op
 s.events.unshift({type,id,role,time:new Date().toISOString(),rev:s.rev,op:a.op,before,after:v.status,score:score(v),detail,version:v.rev,source:[v.contract,v.expires],tasks:[...v.tasks],factors:factors(v),reason:admin?'Human review':'User action'})
 s.events=s.events.slice(0,60)
 return s
}
