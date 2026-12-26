import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage()
p.on('pageerror',e=>console.log('error',e.message))
p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
for (const [url,width] of [['/',1440],['/',360],['/app/contract',1440],['/admin/remediation',360]]){
await p.setViewportSize({width,height:width===360?850:960})
await p.goto(process.argv[2]+url,{waitUntil:'networkidle',timeout:25000})
console.log(url,(await p.locator('body').innerText()).slice(0,150))
await p.screenshot({path:'shot'+width+url.replaceAll('/','')+'.png'})
}
}finally{await b.close()}
