import React,{useState} from 'react'
const slides=[
['The renewal trap','A vendor can say yes and still put a renewal at risk.','5 days','Chicago mortgage lenders collect assurance reports and security questionnaires but track expiry in another spreadsheet. By the time the signed terms get reviewed, the notice window may be gone.'],
['The pilot','From 90 minutes to 30.','20 hours','At 20 reviews a month, that is $14,400 of annual analyst time at $60/hour. Compare 20 matched cases before and after, excluding vendor wait. Seek 95% timely decisions from 70%, with zero critical misses.'],
['The decision','A promise is only as good as the signed term.','+48 hours','Meridian Vault promised notification in 24 hours. Clause M4 permits 72. The independent assurance report has also expired. Legal needs an amendment. Security needs proof.'],
['The workflow','Test a correction before committing.','80 → 30','Fixing either gap removes 25 points. Fixing both leaves 30 for inherent dependency and access. A human reviewer must verify evidence and clear open issues.'],
['The model','Find the obligation. Keep the quote.','48 examples','A small local classifier distinguishes incident terms from renewal dates and safeguards. The policy engine validates quantities and routes conflicting evidence to people. English-only synthetic cases cannot predict field accuracy.'],
['Pricing','Risk teams pay for time and renewal control.','80% margin','Team covers 200 vendors at $24k a year with $4,800 direct costs ($1,200 hosting + $3,600 support). Enterprise covers 1,000 at $80k with $16k costs ($4k hosting + $12k support). Labor alone leaves a $9,600 gap. Avoiding one unnecessary $60k renewal every five years could close it. Validate in paid pilots.'],
['Five-year projection','A path to $100M in annual revenue.','$100M','Average paid accounts × annual plan price. Evenly spread net additions and 90% retention assumed. At 80% of target volume, year five yields $80M.'],
['Distribution','The partner channel must earn its scale.','2,352 wins','Annual gross wins required are 100, 230, 692, 1,038 and 2,352. Target 20, 40, 80, 140 then 240 active advisory partners. In year five each sources 8 accounts, plus 54 sellers closing 8 each. At $12k acquisition cost, that requires $28.224M. Team payback is 7.5 months before overhead.'],
['Expansion','Start with one lender network.','Chicago','Recruit five design partners, then expand through US risk consultancies with US hosting, USD, English and state-specific rule packs. Local counsel reviews each regional rollout. Localize contracts and invoice formats before expansion.'],
['First 100','Start with one synthetic renewal.','100 teams','20 advisors × 10 qualified referrals plus 800 direct leads × 25% qualification. Of 400 distinct organizations, target 200 trials and 100 conversions. Track time to first reviewed packet and renewal.']
]
export default function Deck(){
 const [i,set]=useState(0)
 const [name,title,metric,detail]=slides[i]
 return <section><div className="deck"><small>Projection · {name} · {i+1} / 10</small><h2>{title}</h2><aside>{metric}</aside><p>{detail}</p>
 {i===6&&<div className="finance">{['Year','Team','Enterprise','Revenue','Cost','End','1','50','0','$1.2M','$0.24M','100','2','200','10','$5.6M','$1.12M','320','3','600','50','$18.4M','$3.68M','980','4','1300','150','$43.2M','$8.64M','1920','5','2500','500','$100M','$20M','4080'].map((x,j)=><span key={j}>{x}</span>)}</div>}
 {i===8&&<p>UK · English / GBP · UK GDPR processor contracts and transfer checks · London backups<br/>Singapore · English and Mandarin / SGD · PDPA transfer assessment · regional inference<br/>Australia · English / AUD · APP 8 overseas disclosures · Sydney storage and recovery</p>}
 </div><div className="row"><button className="outline" onClick={()=>set((i+9)%10)}>Previous</button><button onClick={()=>set((i+1)%10)}>Next slide</button></div>
 {slides.map(([name],j)=><button key={j} className="chapter" onClick={()=>set(j)}>{j+1} · {name}</button>)}</section>
}
