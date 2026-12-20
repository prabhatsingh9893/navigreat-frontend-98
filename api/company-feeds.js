const boards = ['stripe','cloudflare','databricks','inmobi','razorpaysoftwareprivatelimited','verkada','mongodb','twilio','rubrik','okta','zscaler'];
const sources = boards.map(id => ['https://boards-api.greenhouse.io/v1/boards/'+id+'/jobs',id==='razorpaysoftwareprivatelimited'?'Razorpay':id]);
for (const id of ['paytm','meesho','cred']) sources.push(['https://api.lever.co/v0/postings/'+id+'?mode=json',id]);
for(const id of ['cognition','sarvam','composio','notion','ramp','perplexity','replit','supabase','elevenlabs'])sources.push(['https://api.ashbyhq.com/posting-api/job-board/'+id,id]);
function details(raw=''){
 const description=String(raw).replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/<[^>]{1,400}>/g,' ').replace(/&nbsp;|\s+/g,' ').slice(0,14000)
 const warning=/\b(?:pay (?:a |the )?(?:registration|training|processing|application) fee|refundable (?:security )?deposit required|send (?:your )?otp)\b/i.test(description)
 return {description,warning}
}
async function readBoard(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {signal: AbortSignal.timeout(attempt ? 6000 : 8500)});
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) || Array.isArray(data?.jobs)) return data;
        throw Error('Invalid board response');
      }
      if (res.status < 500) break;
    } catch (err) {
      if (attempt) throw err;
    }
  }
  throw Error('Board unavailable');
}
function normalize(data,company) {
  const rows = Array.isArray(data)?data:data.jobs;
  return rows.flatMap(r=>{
    const title=r.title||r.text||'', location=(typeof r.location==='string'?r.location:r.location?.name)||r.categories?.location||'Location unspecified';
    const url=r.absolute_url||r.hostedUrl||r.jobUrl;
    if(r.isListed===false||(!/\b(interns?|internships?|co-op|apprentice|trainee)\b/i.test(title)&&r.employmentType!=='Intern')||!/^https:\/\//i.test(url))return [];
    return [{...details(r.descriptionPlain||r.content||r.description||''),direct:true,title,company:r.company_name||company,url,location,remote:r.isRemote||r.workplaceType==='remote'||/remote/i.test(location+' '+title)}];
  });
}

export default async function handler(req,res) {
  if(req.method !== 'GET') return res.status(405).end()
  const feeds = await Promise.allSettled(sources.map(async ([url,company])=>{
    return normalize(await readBoard(url),company)
  }))
  const reached = feeds.filter(feed=>feed.status==='fulfilled')
  if(!reached.length) return res.status(503).json({jobs:[],checked:0})
  const jobs = [...new Map(reached.flatMap(feed=>feed.value).map(job=>[job.url,job])).values()]
  res.setHeader('Cache-Control','public, max-age=60, s-maxage=21600, stale-while-revalidate=3600')
  return res.json({jobs,failedBoards:sources.filter((_,i)=>feeds[i].status==="rejected").map(([,name])=>name),checked:reached.length,total:sources.length,time:Date.now()})
}
