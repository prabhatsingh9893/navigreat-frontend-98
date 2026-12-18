import {analyze,rank} from './match.js'
const families=[
 [/\b(?:electrical(?: engineering)?|eee|ece)\b/i,/\b(?:electrical|electronics|electromagnetics?|embedded|pcb|power systems?|ev engineering|industrial automation|verilog|vlsi)\b/i],
 [/\b(?:frontend(?: developer)?|front[- ]end(?: developer)?)\b/i,/\b(?:front[- ]?end|react|angular|vue|web developer)\b/i],
 [/\bback[- ]?end(?: developer)?\b/i,/\b(?:backend|back[- ]end|node\.?js|django|server.side|spring boot)\b/i],
 [/\bdata analy(?:st|tics)\b/i,/\b(?:data analy\w*|data mining|business intelligence|bi analyst)\b/i],
 [/\b(?:machine learning|ml|ai)\b/i,/\b(?:machine learning|ml|ai|artificial intelligence|data science|deep learning|nlp)\b/i],
 [/\bsoftware engineer(?:ing)?\b/i,/\b(?:software|developer|full.stack|sde|programmer)\b/i]
]
const normalize=s=>s.toLowerCase().replace(/\bbangalore\b/g,'bengaluru').replace(/\bgurgaon\b/g,'gurugram').replace(/[-,()/]+/g,' ').replace(/\s+/g,' ').trim()
const skillSet=profile=>new Set(profile.flatMap(r=>r.hits))
function canonical(raw){
 const url=new URL(raw)
 for(const k of [...url.searchParams.keys()])if(/^(utm_|ref$|trackingId$|trk$)/i.test(k))url.searchParams.delete(k)
 url.hash=''
 return url.href
}
export function expired(job,now=Date.now()){
 if(job.expires)return job.expires<=now
 const m=(job.title+' '+(job.description||'')).match(/\b(?:last date(?: to apply)?|application deadline|apply by)\s*[:–-]?\s*(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b(?:,?\s+(20\d{2}))?/i)
 if(!m)return false
 const year=m[3]||job.title.match(/\b(20\d{2})\s*:\s*last date/i)?.[1]
 return !!year&&Date.parse(m[1]+' '+m[2]+' '+year+' 23:59:59 GMT+0530')<now
}
export function smartMatch(jobs,profile,focus,area,query,year=''){
 const have=skillSet(profile),group=new Map(),urls=new Map()
 const terms=[focus,query].filter(Boolean).map(q=>{
   const family=families.find(([pattern])=>pattern.test(q))
   const rest=normalize((family?q.replace(family[0],''):q).replace(/\bremote\b/gi,'')).split(' ').filter(w=>w&&w!=='in')
   return {family,rest}
 })
 for(const j of rank(jobs,profile,'',area,'')){
   if(/\bremote\b/i.test(query)&&!j.remote)continue
   if(expired(j)||/(?:co-mentor|\binternship coordinator|\binternship trainer)\b/i.test(j.title))continue
   if(!/\b(?:interns?|internships?|trainee|apprentice|co-op)\b/i.test(j.title+' '+(j.description||'')))continue
   const label=normalize([j.company,j.title,j.location].join(' '))
   if(!terms.every(({family,rest})=>(!family||family[1].test(j.title)||(/^engineer(?:ing)? intern/i.test(j.title)&&family[1].test(j.description?.slice(0,700)||'')))&&rest.every(w=>label.split(' ').includes(w))))continue
   const org=normalize(j.company).replace(/\b(pvt|ltd|inc|private|limited)\b\.?/g,'').trim()
   const key=[org,normalize(j.title).replace(/\binternship\b/g,'intern'),normalize(j.location).replace(/ india$/,'')].join('|')
   const id=urls.get(canonical(j.url))||key
   const entry=group.get(id)||{...j,apply:new Map()}
   for(const link of [{url:j.url,name:j.source||'Company website'},...j.options||[]]){
     const u=canonical(link.url)
     if(!urls.has(u))entry.apply.set(link.url,link.name)
     urls.set(u,id)
   }
   if(!entry.description&&j.description)entry.description=j.description
   entry.warning ||= j.warning
   group.set(id,entry)
 }
 return [...group.values()].filter(j=>j.apply.size).map(j=>{
   const mentions=[...skillSet(analyze(j.title+' '+(j.description||'')))]
   const hits=mentions.filter(x=>have.has(x)),gaps=mentions.filter(x=>!have.has(x))
   const batch=(j.description||'').match(/\b(?:class of|graduating in|graduation year[: ]+|batch of)\s*(20\d{2})\b/i)?.[1]
   const review=year&&batch&&year!==batch
   const score=(mentions.length?hits.length/mentions.length:0)+(j.direct?0.01:0)-(j.warning||review?1:0)
   return {...j,role:{hits,gaps},score,batch,review}
 }).sort((a,b)=>b.score-a.score)
}
