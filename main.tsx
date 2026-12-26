import Deck from './Deck'
import React,{useState as use,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight,ArrowRight,FileText,Clock3,ShieldCheck,Layers,Menu,Check,ChevronRight,ChartColumn,CalendarDays,ClipboardCheck,ScanText,Plus,ArrowLeft,Scale,Activity} from 'lucide-react'
import '@fontsource/newsreader/500.css'
import '@fontsource/newsreader/500-italic.css'
import '@fontsource/public-sans/400.css'
import '@fontsource/public-sans/600.css'
import './style.css'
import {session,role,mode,replay} from './client'
import {initial,seed,sla,score,factors,band,notice,date,checks,owners,fix,reason,gaps,contract,reduce,add} from './domain'
import {analyze,corpus,evaluate} from './model'
import prompt from './prompt.txt?raw'
import evidence from './evidence.json'
const url=(p:string)=>import.meta.env.BASE_URL+p.slice(1)+(replay?(p.includes('?')?'&':'?')+'replay=1':'')
const path='/'+location.pathname.slice(import.meta.env.BASE_URL.length).replace(/\/$/,'')
const query=new URLSearchParams(location.search)
const money=(x:number)=>'$'+(x/100).toLocaleString('en-US')
const claims=prompt.split(/\r?\n/).filter(x=>/^F\d\./.test(x)).map(x=>x.split(' | '))
const pages=['features','demo-user','demo-admin','app','admin','audit','data','security','architecture','documentation','presentation','pitchdeck','launch','project','prompt']
const routes=claims.map(c=>c[1].slice(7))
const icons=[Plus,ClipboardCheck,ScanText,Activity,CalendarDays,ChartColumn,Layers,ShieldCheck]
const reasonDefault=reason
const repo='https://github.com/ZarifAhmed14/veyra-ztl'
function Link({to,children,cls=''}:any){return <a className={cls} href={url(to)}>{children}</a>}
function Home(){return <>
<section className="hero"><article><small><i/> Procurement intelligence</small>
<h1>They promised<br/>24 hours.<br/>The contract<br/>says <em>72.</em></h1>
<p>Catch the gap between what suppliers promise and what they sign. Decide before the renewal window closes.</p>
<div className="row"><Link cls="btn" to="/app/contract">Review contract <ArrowUpRight/></Link><Link cls="outline" to="/app/renewals"><CalendarDays/> Track renewals</Link></div></article>
<div className="desk"><div className="between"><small>MERIDIAN VAULT &nbsp; / &nbsp; MV</small><small>CASE 01</small></div>
<Link cls="sheet first" to="/app/questionnaire"><small><ClipboardCheck/> Questionnaire &nbsp; / &nbsp; Q1 <ArrowUpRight/></small><div>“We notify within <mark>24 hours</mark> of discovery.”</div></Link>
<Link cls="sheet second" to="/app/contract"><small><FileText/> Signed agreement &nbsp; / &nbsp; M4 <ArrowUpRight/></small><div>“Supplier shall notify Customer of a security incident within <mark>72 hours</mark> of discovery.”</div></Link>
<svg className="bracket" viewBox="0 0 90 185" fill="none"><path d="M0 4 H43 Q58 4 58 19 V165 Q58 180 43 180 H12" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"/><circle cx="4" cy="4" r="4" fill="currentColor"/><circle cx="12" cy="180" r="4" fill="currentColor"/></svg><b className="stamp">+48h</b>
<div className="between bottom"><small>Original packet · Synthetic</small><span>01 / 06</span></div></div></section>
<Link cls="ruler" to="/app/renewals"><div><small><Clock3/> Notice due · Dec 31</small><h2>5 days left</h2></div><div className="line"><div className="between"><span>Today</span><span>Renewal · Mar 1</span></div></div><div><small>Annual exposure</small><h2>$240,000</h2></div><ArrowUpRight/></Link>
<div className="between"><h2>Supplier ledger</h2><Link to="/app">View all suppliers →</Link></div><Ledger/></>}
function Ledger(){const [term,set]=use(''),[owner,choose]=use('All')
const list=state.vs.filter(v=>(owner==='All'||owner===v.owner)&&(v.name+v.category+v.id).toLowerCase().includes(term.toLowerCase())).sort((a,b)=>notice(a).left-notice(b).left)
return <>{role==='Reviewer'&&<label>Filter owner<select value={owner} onChange={e=>choose(e.target.value)}>{Array.from(new Set(['All',...state.vs.map(x=>x.owner)])).map(x=><option key={x}>{x}</option>)}</select></label>}<input placeholder="Search suppliers or categories" aria-label="Search" value={term} onChange={e=>set(e.target.value)}/>{!list.length&&<p>No matches</p>}{list.map(v=><Link cls="ledger" key={v.id} to={(role==='Reviewer'?'/admin/approval':'/app/questionnaire')+'?id='+v.id}><strong>{v.name}</strong><span>{v.category}</span><span>{money(v.fee)}</span><span>{v.status}{v.tasks.length? " · "+v.tasks.length+" tasks":""}</span><b className={score(v)>=60?'red':''}>{score(v)} · {band(score(v))}</b><ChevronRight/></Link>)}</>}
function Features(){return <><small>Interactive field guide</small><h1>Eight ways to try Veyra</h1><p>Each opens a prepared example. Try them in any order. Return here via Features.</p>{!replay&&<a className="outline" href={url("/features")+"?replay=1"}>Replay in a separate practice copy ↗</a>}{claims.map(([title,w,d,s],i)=>{const Icon=icons[i];return <Link cls="feature" key={title} to={routes[i]}><Icon/><div><b>{title}</b> <code>{w}</code><p>{d} <br/>{s}</p></div><small>{evidence.find((r:any)=>r.id==='F'+(i+1))?.status||'Unverified'}</small><ArrowUpRight/></Link>})}</>}
let state=initial()
function App(){
 const [,redraw]=use(0),[busy,wait]=use(false),[msg,say]=use(''),[menu,toggle]=use(false)
 const n=routes.indexOf(path)+1
 const id=query.get('id')||(n===8?'BS':'MV'),v=state.vs.find(v=>v.id===id)||state.vs[0],tail='?id='+v.id
 const [text,edit]=use(contract(v)),[rows,show]=use<any[]>([]),[preview,setPreview]=use([false,false]),[opened,open]=use(false),[filter,select]=use('All')
 const [note,write]=use(n===7?'Resolve notification mismatch and replace expired report.':reason)
 const [values,answer]=use(v.answers||v.proof.map(x=>x?'Yes':'Unknown'))
 const [answers,fill]=use(v.proof),[hours,setH]=use(v.hours),[pending,attach]=use(v.pending)
 const [result,created]=use(''),[consent,agree]=use(false)
 const [owner,pick]=use('All'),[risk,chooseRisk]=use('All')
 const [custom,setCustom]=use(false)
 const editable=['Draft','Changes requested'].includes(v.status)
 async function act(type:string,data?:any,reason?:string,target=v.id){
 if(busy)return
 if(reason&&note!==reasonDefault&&note!=='Resolve notification mismatch and replace expired report.'&&!consent)return say("Consent required for custom text")
 wait(true);say('')
 try{
 if(type==='Analyze clauses')data={text:data,hours}; const a={id:target,op:crypto.randomUUID(),rev:state.rev,type,data,reason}
 reduce(state,a,role)
 state=await session(a);redraw(x=>x+1);say(type+' · Saved to audit')
 if(n===1)created(target)
 if(n===2)open(true)
 if(n===3)show(analyze(data.text,hours,v.rev,v.id))
 }catch(e){say((e as Error).message)}finally{wait(false)}
 }
 const reset=async()=>{if(confirm('Clear this browser workspace and restore synthetic examples?')){await session(undefined,true);location.reload()}}
 const bar=<div className="between"><small>{v.name} · {v.owner}</small><b>{v.status}</b></div>
 const feedback=msg&&<div role="status" className="alert">{msg} · <Link to={'/audit'+tail}>View audit →</Link></div>
 const approval=role==='Reviewer'
 const list=state.vs.filter(x=>x.active&&(owner==='All'||x.owner===owner)&&(risk==='All'||risk===band(score(x)))&&(filter==='All'||x.category===filter))
 const total=list.reduce((a,x)=>a+x.fee,0)
 const p={...v,contract:preview[0]?24:v.contract,expires:preview[1]?'2027-12-31':v.expires}
 const timing=notice(v)
 const flag=gaps(v)
 const snapshot=<div className="summary"><small>VP-1 · {v.id} / REV {v.rev}</small><h2>{score(v)} <em>{band(score(v))}</em></h2><p>{v.owner} · {money(v.fee)} annual</p><p>{sla(v).owner} · {date(sla(v).due)}</p><p>{flag.filter(Boolean).length} control gaps · {timing.label}</p><Link to={'/audit'+tail}>Decision history ↗</Link></div>
 const permission=<label><input type="checkbox" checked={consent} onChange={e=>agree(e.target.checked)}/> I consent to save synthetic text only</label>
 const views=[null,
 <form onChange={()=>setCustom(true)} onSubmit={e=>{
 e.preventDefault()
 const d:any=Object.fromEntries(new FormData(e.currentTarget)),key=d.id.trim().toUpperCase()
 if(custom&&!consent)return say('Confirm synthetic text consent')
 if(state.vs.some(x=>x.id===key)){created(key);return say('Duplicate registration ID')}
 act('Create vendor',{...d,fee:Math.round(Number(d.fee)*100)},undefined,key)
 }}><h2>New supplier</h2><p>Synthetic records only. Edit this example or start blank.</p>
 <div className="grid">{Object.entries({name:'Lumen Relay',id:'LR',category:'Communications',owner:'Operations',fee:36000}).map(([k,x],i)=><label key={k}>{['Legal name','Registration ID','Category','Owner','Annual USD'][i]}<input name={k} defaultValue={x} type={i===4?'number':'text'} step=".01" required/></label>)}</div>
 <label><input type="checkbox" name="critical" defaultChecked/>Critical supplier</label><label><input type="checkbox" name="access" defaultChecked/>Customer information access</label>
 {custom&&permission}<div className="row"><button>Create vendor</button><button type="button" className="outline" onClick={e=>{e.currentTarget.form.querySelectorAll('input').forEach(x=>{x.value='';x.checked=false});setCustom(true);agree(false)}}>Blank form</button></div>
 {result&&<div className="alert"><Link to={'/app/questionnaire?id='+result}>{state.vs.find(x=>x.id===result)?.name} · 5 assigned checks · Owner {state.vs.find(x=>x.id===result)?.owner} →</Link></div>}</form>,
 <>{bar}<h2>Control questionnaire</h2>{!v.active&&<details><summary>Draft agreement · synthetic template</summary><p>{contract(v)}</p></details>}<button onClick={()=>act('Check evidence')}>Check evidence</button>
 {checks.map((c,i)=><section className="check" key={c}><b>Q{i+1} · {c}</b><small>{owners[i]} · {values[i]} · {v.id}-E{i+1}</small><p>{i===0?'We notify within '+hours+' hours of discovery.':i===1?'E2 · Service assurance through '+v.expires:['','','Access register · MFA enabled','Recovery test · passed','M9 · Review rights granted'][i]}</p>
 {editable&&<><select aria-label={'Q'+(i+1)+' answer'} value={values[i]} onChange={e=>answer(values.map((x,j)=>j===i?e.target.value:x))}><option>Yes</option><option>No</option><option>Unknown</option></select><label><input type="checkbox" checked={answers[i]} onChange={()=>{fill(answers.map((x,j)=>i===j?!x:x));if(!answers[i])answer(values.map((x,j)=>i===j?'Yes':x))}}/>Attach synthetic proof</label></>}
 {!i&&editable&&<input type="number" value={hours} onChange={e=>setH(+e.target.value)}/>}
 {opened&&<strong className={flag[i]?'red':''}>{flag[i]?(i===1&&v.expires<'2026-12-26'?'Expired · '+date(v.expires)+' · ':'Gap · ')+fix[i]:'Verified'}</strong>}</section>)}
 {editable&&<><label><input type="checkbox" checked={pending} onChange={()=>attach(!pending)}/>Attach M4b signed 24h amendment and E2b valid to Dec 31, 2027</label><div className="row">{['Save draft','Submit packet'].map(t=><button key={t} onClick={()=>act(t,{proof:answers,hours,pending,answers:values})}>{t}</button>)}</div></>}
 {!editable&&<Link cls="next" to={'/admin/approval'+tail}>Review as admin →</Link>}<Link cls="next" to={'/app/contract'+tail}>Review contract →</Link></>,
 <>{bar}<h2>Contract intelligence</h2><p>MSA · Synthetic text only. Edit a clause to test the local reader.</p><textarea aria-label="Agreement" rows={7} value={text} maxLength={6000} onChange={e=>{edit(e.target.value);show([])}}/>
 <label>Q1 · Promised hours<input type="number" min="1" value={hours} onChange={e=>{setH(+e.target.value);show([])}}/></label>
 <button onClick={()=>act('Analyze clauses',text)}>Analyze clauses</button>
 {rows.length>0&&<div className="alert"><small>Proposed VP-1 · read only</small><h2>{score({...v,hours,contract:rows.find(r=>r.kind==='incident')?.value||0})} / 100</h2><p>{rows.some(r=>r.kind==='review')||!rows.some(r=>r.kind==='incident')?'Human review required. Verify source and trigger.':'Check the highlighted evidence before accepting a correction.'}</p></div>}
 {rows.map((r,i)=><section key={i} className="check"><small>{r.clauseId} · {r.kind} · {r.disposition} · similarity {r.similarity.toFixed(2)}</small><p><mark>{r.quote}</mark></p>
 {r.kind==='incident'&&<h3>{r.value} hours vs {hours} hours · {Math.abs(r.value-hours)}-hour gap · {r.disposition==='Gap'?'+25':'0'} points</h3>}
 <textarea aria-label="Draft next step" defaultValue={r.nextStep}/></section>)}
 <Link cls="next" to={'/app/risk'+tail}>Simulate risk →</Link></>,
 <>{bar}<h2>What would change?</h2><h1>{score(v)} → <em>{score(p)}</em></h1><p>Saved score {score(v)} · Preview {band(score(p))} · never saved</p>
 <button onClick={()=>setPreview([true,true])}>Preview both fixes</button>
 {['M4b · Signed 24-hour amendment','E2b · Current assurance'].map((x,i)=><label key={x}><input type="checkbox" checked={preview[i]} onChange={()=>setPreview(preview.map((a,j)=>i===j?!a:a))}/>{x}</label>)}
 {factors(v).map((f,i)=><div key={i} className="check"><div className="between">{['Critical dependency','Customer data','Q1 · Incident terms','Q2 · Assurance','Q3 · MFA','Q4/5 · Resilience'][i]}<b>{f} {f!==factors(p)[i]?'−25':''}</b></div><div className="meter" style={{width:factors(p)[i]*3+'%'}}/></div>)}
 <Link cls="next" to={'/admin/remediation'+tail}>Open reviewer packet →</Link></>,
 <>{bar}<h2>Automatic renewal</h2><p>M7 · {date(v.renew)} less {v.days} calendar days</p><button onClick={()=>open(true)}>Show notice window</button>
 {opened&&<div className="alert"><small>{timing.label} · {v.owner}</small><h2>{date(timing.due)}</h2><strong>{timing.left} days left · {money(v.fee)} annual fees</strong><p>Escalate urgent windows to Legal. No notice is sent.</p></div>}
 <h3>Internal decision · {v.decision||'Pending'}</h3><div className="row">{['Renegotiate','Seek alternatives','Retain'].map(x=><button className="outline" key={x} onClick={()=>act('Record decision',x)}>{x}</button>)}</div></>,
 <><h2>Spend by supplier</h2><div className="grid"><label>Owner<select value={owner} onChange={e=>pick(e.target.value)}>{Array.from(new Set(['All',...state.vs.map(x=>x.owner)])).map(x=><option key={x}>{x}</option>)}</select></label><label>Band<select value={risk} onChange={e=>chooseRisk(e.target.value)}>{['All','Low','Guarded','High','Critical'].map(x=><option key={x}>{x}</option>)}</select></label></div><div className="row">{Array.from(new Set(['All',...state.vs.map(x=>x.category)])).map(c=><button key={c} className={filter===c?'':'outline'} onClick={()=>select(c)}>{c}</button>)}</div><h2>{money(total)} · {list.length} suppliers</h2>{list.sort((a,b)=>b.fee-a.fee).map(x=><section className="check" key={x.id}><div className="between">{x.name} · {money(x.fee)} <b>{+(100*x.fee/total).toFixed(1)}%</b></div><div className="meter" style={{width:100*x.fee/total+'%'}}/></section>)}<p>Share of contracted annual spend · {total?'Exposure is not savings':'N/A'}</p></>]
const review=<>{bar}<h2>Review packet</h2><div className="stats"><div className="stat"><small>Exposure</small><b>{money(v.fee)}</b></div><div className="stat"><small>{band(score(v))}</small><b>{score(v)} / 100</b></div><div className="stat"><small>{sla(v).owner} by</small><b>{sla(v).due}</b></div></div><details><summary>Inspect source agreement &amp; verification</summary><p>{contract(v)}</p><p>E2 · {v.category} · independent report · {v.issued} to {v.expires}</p></details>{checks.map((x,i)=><div className="check" key={i}><small>Q{i+1} · {owners[i]}</small><p>{x} · {flag[i]?fix[i]:'Verified'}</p>{v.tasks.includes(i)&&<b className="red">Assigned to {owners[i]} · due Dec 29, 2026</b>}</div>)}
 {v.status==='In review'?<>{v.tasks.length>0&&!v.pending&&<button onClick={()=>act('Verify controls')}>Verify controls</button>}
 {v.pending&&<p>Replacement packet · signed M4b, discovery +24h. E2b covers {v.category}, 2026-12-20 through 2027-12-31. Verify signature, dates and scope.</p>}{v.pending&&<button onClick={()=>act('Verify replacements')}>Verify replacements · M4b 24h + E2b 2027</button>}
 <label>Decision reason · synthetic only<textarea value={note} onChange={e=>write(e.target.value)}/></label>
 {note!==reason&&note!=='Resolve notification mismatch and replace expired report.'&&permission}
 {!v.critical&&!v.access&&flag[3]&&note!==reason&&<button onClick={()=>act('Waive recovery',null,note)}>Waive recovery with reason</button>}
 <div className="row"><button onClick={()=>act('Changes requested',null,note)}>Request changes</button><button className="outline" onClick={()=>act('Approved',null,note)}>{v.id==='BS'?'Approve Beacon':'Approve'}</button></div></>:<div className="alert"><b>{v.status}</b><p>{v.note}</p>{v.next?'Review again '+date(v.next):v.tasks.length+' assigned corrective actions'}</div>}
 {v.status==='Approved'&&<button className="outline" onClick={()=>act('Reopen',null,reason)}>Reopen for changed evidence</button>}
 <Link cls="next" to={'/audit'+tail}>View audit event →</Link><Link cls="next" to={'/app/questionnaire'+tail}>Return to analyst →</Link></>
 return <><header><Link to="/" cls="brand"><svg width="33" height="31" viewBox="0 0 34 30"><path fill="#075849" d="M0 1h11l7 16L25 1h9L21 29h-8z"/><path fill="#a3be88" d="M18 17l7-16h9L21 29z"/></svg>Veyra</Link>
 <nav><Link to="/features">Features</Link><Link to="/demo-user">User demo</Link><Link to="/demo-admin">Admin demo</Link></nav>
 <button className="outline" aria-expanded={menu} onClick={()=>toggle(!menu)}><Menu/> Menu</button></header>
 {menu&&<div className="menu">{pages.map(x=><Link key={x} to={'/'+x}>{x}</Link>)}<button onClick={reset}>Reset workspace</button></div>}
 {replay&&<div className="menu"><b>Practice copy</b><a href={import.meta.env.BASE_URL+'features'}>Return to workspace</a><button onClick={reset}>Fresh copy</button></div>}
 <main>{path==='/'?<Home/>:path==='/features'?<Features/>:
 n||['/app','/admin','/demo-user','/demo-admin'].includes(path)?<div className="workspace"><aside><small>{role} · Demo</small><Link to="/app">Supplier ledger</Link>{routes.map((r,i)=><Link cls={path===r?'active':''} key={r} to={r+(i&&i!==5&&query.has('id')?tail:'')}>{claims[i][0].slice(4)}</Link>)}<Link to="/audit">Audit trail</Link><Link to="/project">Project guide</Link>{n>1&&n!==6?snapshot:null}</aside><article className="panel"><small>{mode()} · 26 Dec 2026</small>{feedback}<fieldset disabled={busy}>{n?(n>=7?review:views[n]):<><h2>{approval?'Reviewer queue':'Supplier ledger'}</h2><div className="row"><Link cls="btn" to={approval?'/admin/remediation':'/app/intake'}>{approval?'Review exceptions':'Add supplier'}</Link><Link to="/presentation">Guided tour →</Link></div><Ledger/></>}</fieldset>{feedback&&<div>{msg}</div>}</article></div>:<Docs/>}</main>
 <footer><small>{mode()} · Synthetic · Dec 26, 2026</small><div className="row"><Link to="/features">Features</Link><Link to="/project">Project</Link><Link to="/documentation">Documentation</Link><Link to="/audit">Audit</Link><button className="outline" onClick={reset}>Reset workspace</button></div></footer></>
}
function Docs(){
 const [search,filter]=use(query.get('id')||'');const [runs,run]=use(evaluate())
 const lines=prompt.split(/\r?\n/)
 const content=(...nums:number[])=>nums.map(i=><p key={i}>{lines[i-1]}</p>)

 const docs:any={
 audit:<><h2>Decision history</h2><input aria-label="Filter audit" placeholder="Filter by supplier ID, role or action" value={search} onChange={e=>filter(e.target.value)}/>{state.events.length===0&&<p>No events yet. Try a feature to record one.</p>}{state.events.filter(e=>(e.id+' '+e.type+' '+e.role).toLowerCase().includes(search.toLowerCase())).map(e=><section className="check" key={e.op}><b>{e.id} · {e.type} · VP-1 score {e.score}</b><p>{e.before} → {e.after} · {e.role} · {e.detail}</p><Link to={'/app/contract?id='+e.id}>Rev {e.version} · M4 {e.source[0]}h · E2 {e.source[1]} ↗</Link><p>Factors · {e.factors?.join(' + ')} · {e.tasks?.length||0} open tasks</p><small>{e.time} · {e.op}</small></section>)}
 <h2>Release checks</h2><p>Signed-out Chrome via Playwright · Production · desktop and 360px mixed journey. Recorded against the revision below.</p>{!evidence.length?'Live tests pending':evidence.map((e:any)=><div className="check" key={e.id}><b>{e.id} · {e.status}</b><p>Expected {e.expected} · {e.observed}</p><small>Production · {e.version} · {e.at}</small></div>)}
 <h2>Clause reader · {runs.filter(r=>r.pass).length}/12</h2><button onClick={()=>run(evaluate())}>Run checks</button>
 <p>TF-IDF v1 · 48 training examples. English only. Compare keyword baseline {runs.filter(r=>r.label===r.base).length}/12 for class alone. Critical missed incident durations: {runs.filter(r=>r.label==='incident'&&!r.pass).length}. Manual review required for unsupported language. Small synthetic sample, no production accuracy claim.</p>
 {['incident','renewal','safeguards','review','other'].map(k=>{const tp=runs.filter(r=>r.label===k&&r.actual===k).length;const rate=(n:number)=>n?Math.round(tp/n*100)+'%':'N/A';return <div className="between" key={k}>{k}<b>Precision {rate(runs.filter(r=>r.actual===k).length)} · Recall {rate(runs.filter(r=>r.label===k).length)}</b></div>})}
 <p>Paired checks · {['name','country'].map(k=>{let v=seed()[0],other={...v,[k]:'Alternative'};return k+': '+(score(v)===score(other)&&JSON.stringify(gaps(v))===JSON.stringify(gaps(other))?'unchanged':'review')}).join(' / ')}</p>
 {runs.map(r=><p key={r.i}>{r.i>7?'Blind':'Fixed'} · {r.s||'Empty'}<br/>{r.label} {r.value} → {r.actual} {r.v} · {r.pass?'Pass':'Review'} · keyword baseline {r.base}</p>)}</>,
 prompt:<pre>{prompt}</pre>,
 project:<><h2>Veyra · Chicago pilot</h2><p>Public release · <Link to="/">Live app ↗</Link></p><a href={repo}>GitHub source ↗</a>{['features','prompt','audit','architecture','security','data','launch','pitchdeck','presentation'].map(x=><Link cls="next" key={x} to={'/'+x}>{x} →</Link>)}</>,
 presentation:<><h2>Five days to act</h2><p>Meridian’s signed terms leave two extra days before notification. Resolve the discrepancy before committing $240,000.</p>{[2,3,6,1,7].map((i,j)=><Link key={i} cls="next" to={routes[i]}>{j+1}. {claims[i][0].slice(4)} · {claims[i][2]} →</Link>)}<p>The original packet scores 80. Both fixes would yield 30. Only verified changes affect decisions.</p></>,
 pitchdeck:<Deck/>,
 launch:<><h2>Catch the gap between what suppliers promise and what they sign.</h2><p>Launch post · Chicago procurement teams, your vendor said 24 hours. What did they sign? Bring the evidence into one decision with Veyra. Explore a synthetic renewal in minutes.</p><Link cls="btn" to="/app/contract">Try a renewal</Link><h3>Projection · First 100</h3><p>Recruit 20 advisers at Chicago events and national webinars. Ten referrals each plus 25% of 800 direct leads would yield 400 distinct qualified organizations after deduplication. Target 200 trials and 100 paying teams. Measure first packet completion, conversion and retention by channel. No sales are implied.</p></>,
 security:<><h2>{mode()}</h2><p>Everyone can try both roles in their own browser. Analysts submit and reviewers decide. No access to real systems. No independent identity assurance or centralized replay protection.</p><h3>Signed decisions</h3><p>A server-only secret signs packets bound to the visitor’s session. The API checks the request origin, action, role, signature and fields. The browser checks the revision before commit. Role switches share the cookie across tabs. Reload before acting in an older tab.</p><h3>Limits</h3><p>Resettable demo roles do not establish identity. Signed packets can be replayed without a central ledger. Never enter real supplier data.</p></>,
 data:<><h2>From evidence to decision</h2><p>Fictional Chicago lenders · MSA M4 → Q1 → VP-1 → reviewer → audit. Data lives on your device. Hosted packet validation processes synthetic records via Vercel. Function region iad1 (US) at first deployment. Infrastructure log retention unknown. Reset deletes browser records. No external model provider.</p><h3>Record scope</h3><p>One visitor workspace holds supplier IDs, annual fees in cents, questionnaire answers, proof flags, agreement terms, corrective tasks and a revision number. The latest 60 events include role, timestamp, operation ID, status change, factor breakdown and the supplier revision. Reset the practice copy separately.</p><p>Custom text is for synthetic use only. Keep edits in memory until you save. Classification runs locally and the server reruns analysis for the event. Saved input requires consent. This workspace expires on access after 24 hours. Reset clears this copy. Practice records use a separate partition.</p></>,
 architecture:<><h2>Browser → bounded inference → review</h2><p>React → local text model → VP-1 → signed Vercel review → IndexedDB. A private sandbox with resettable history. Production requires centralized immutable audit, identity and revision enforcement.</p><h3>1 · Find the clause</h3><p>English word unigrams and bigrams feed four TF-IDF centroids. Cosine similarity must reach 0.18 and beat second place by 0.04. Otherwise the reader abstains. Similarity measures text resemblance, never compliance.</p><h3>2 · Check the evidence</h3><p>The assessment reads the quoted span and checks its duration, unit and discovery trigger against the questionnaire. A preview cannot approve a vendor. People verify corrections against the agreement. VP-1 scores the recorded terms.</p><h3>3 · Recover safely</h3><p>Refresh a stale tab before retrying. Rejected signatures cannot downgrade to local approval. Restore examples only if prepared to discard the current workspace.</p></>,
 documentation:<><h2>Field manual</h2><p>Use Features for individual examples or start in User demo. Switch roles via Admin demo. Use synthetic inputs only. Reset restores all six suppliers. Local setup: Node 24, npm ci, npm run dev. Hosted signing needs SESSION_SECRET.</p><h3>Try a full review</h3><p>Start with Meridian in <Link to="/app/contract">Contract intelligence</Link>. Analyze M4, then preview both fixes in Risk simulation. Request changes in Remediation. As analyst, attach the replacements and submit. As reviewer, verify the replacements, check the remaining 30 points and approve. Inspect <Link to="/audit">Audit</Link> for events and model checks.</p><h3>Scoring and deadlines</h3>{content(54,60)}<p>Run npm test for domain checks and node verify.mjs with Chrome installed for the published journeys. All examples use a fixed December 26, 2026 reference date. These are fictional policy thresholds. Seek qualified advice on applicability.</p><a href="https://www.law.cornell.edu/cfr/text/16/314.4">16 CFR 314.4(f) ↗</a><details><summary>Training corpus</summary><pre>{JSON.stringify(corpus,null,2)}</pre></details></>}
 return <article className="panel docs"><small>Veyra / {path.slice(1)}</small>{docs[path.slice(1)]||<Link to="/">Home</Link>}</article>
}
const root=createRoot(document.getElementById('root')!)
function render(){root.render(<App/>)}
if(path==='/'||path==='/features'||['/project','/documentation','/prompt','/presentation','/pitchdeck','/architecture','/security','/data','/launch'].includes(path))render()
session().then(s=>{state=s;render()}).catch(e=>root.render(<main><h2>{e.message}</h2><button onClick={()=>session(undefined,true).then(()=>location.reload())}>Restore examples</button></main>))

