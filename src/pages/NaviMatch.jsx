import React,{useEffect,useMemo,useState} from 'react'
import {ArrowUpRight,ChevronDown,FileUp,LockKeyhole,MapPin,Sparkles,Search} from 'lucide-react'
import {smartMatch} from './smartMatch'
import {analyze,readResume,options} from './match'
import './NaviMatch.css'
import {API_BASE_URL} from '../config'
import ResumeReportTrial from './ResumeReportTrial'

export default function NaviMatch(){
 const [feed,setFeed]=useState(null),[refresh,setRefresh]=useState(0)
 const [text,setText]=useState(''),[file,setFile]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const [focus,setFocus]=useState(''),[area,setArea]=useState('India'),[query,setQuery]=useState(''),[limit,setLimit]=useState(10)
 useEffect(()=>{
   const controller=new AbortController()
   async function load(){
     for(const url of [API_BASE_URL+'/navimatch','/api/company-feeds']){
       if(controller.signal.aborted)return
       const attempt=new AbortController()
       const abort=()=>attempt.abort()
       controller.signal.addEventListener('abort',abort)
       const timer=setTimeout(abort,12000)
       try{
         const response=await fetch(url,{signal:attempt.signal})
         if(!response.ok)continue
         const data=await response.json()
         if(!Array.isArray(data.jobs)||(!data.checked&&!data.jobs.length))continue
         if(!controller.signal.aborted)setFeed(data)
         return
       }catch{
         // A sleeping or outdated backend can still be served by the public boards.
       }finally{
         clearTimeout(timer)
         controller.signal.removeEventListener('abort',abort)
       }
     }
     if(!controller.signal.aborted)setFeed({jobs:[],checked:0})
   }
   load()
   return ()=>controller.abort()
 },[refresh])
 const profile=useMemo(()=>analyze(text),[text])
 const skills=[...new Set(profile.flatMap(r=>r.hits))]
 const suggested=profile[0].priority?profile[0].name:''
 const role=focus||suggested
 const [lookup,setLookup]=useState(null)
 const clean=query.replace(/\b(internships?|interns?|india)\b/gi,' ').replace(/\s+/g,' ').trim()
 const searchTerm=[focus,clean,area==='Remote'?'remote':''].filter(Boolean).join(' ')
 const active=lookup?.term===searchTerm?lookup:null
 async function search(page=1){
   const previous=page===1?[]:active?.jobs||[]
   setLookup({term:searchTerm,jobs:previous,busy:true})
   setLimit(10*page)
   try{
     const params=new URLSearchParams({q:searchTerm,page})
     const response=await fetch(API_BASE_URL+'/navimatch/search?'+params)
     const data=await response.json()
     if(data.status!=='ok')throw Error(data.status)
     setLookup({term:searchTerm,jobs:[...previous,...data.jobs],page,more:data.more})
   }catch(err){
     setLookup({term:searchTerm,jobs:previous,page:page-1,more:page>1,error:err.message==='http-429'?'Search limit reached. Try again later.':'India search unavailable. Showing saved results.'})
   }
 }
 const [year,setYear]=useState('')
 const results=useMemo(()=>smartMatch([...(feed?.jobs||[]),...active?.jobs||[]],profile,focus,area,clean,year),[feed,active,profile,focus,area,clean,year])
 const topic=searchTerm||role
 const term=encodeURIComponent((topic+' internship').trim())
 const place=area==='All locations'?'':area
 const links=[
   ['LinkedIn','https://www.linkedin.com/jobs/search/?keywords='+term+'&location='+place+'&f_E=1'],
   ['Internshala','https://www.google.com/search?q=site%3Ainternshala.com%2Finternship%2F+'+term],
   ['Indeed','https://in.indeed.com/jobs?q='+term+'&l='+place],
   ['Google','https://www.google.com/search?q='+term+'+'+place+'+careers']
 ]
 async function upload(e){
   const selected=e.target.files[0]
   if(!selected)return
   e.target.value=''
   setBusy(true);setError('');setFile('');setText('');setFocus('')
   try{
     const content=await readResume(selected)
     if(!content.trim())throw Error('No text found. Paste skills for scanned resumes.')
     setText(content);setFile(selected.name)
   }catch(err){setError(/^(Use |Choose |No text|Could not read)/.test(err.message)?err.message:'Cannot read this file. Try an unlocked PDF or paste skills.')}
   finally{setBusy(false)}
 }
 return (
  <section className="nm">
   <div className="nm-wrap">
    <div className="nm-hero">
     <h1>Find internships with NaviMatch</h1>
     <p>Search by role, company or city. Add your skills to see which openings match.</p>
    </div>

    <form className="nm-box nm-search-panel" role="search" aria-label="Find internships" onSubmit={e=>{e.preventDefault();search()}}>
     <div className="nm-tools">
      <label className="nm-query">
       <Search size={19} aria-hidden="true"/>
       <input type="search" maxLength={48} aria-label="Search listings" placeholder="Role, company or city" value={query} onChange={e=>setQuery(e.target.value)}/>
      </label>
      <select aria-label="Location" value={area} onChange={e=>setArea(e.target.value)}>
       {['India','Remote','All locations'].map(x=><option key={x}>{x}</option>)}
      </select>
      <button className="nm-search" disabled={lookup?.busy}>{lookup?.busy?'Searching…':'Search internships'}</button>
     </div>
     <details className="nm-search-note">
      <summary>How search uses your data</summary>
      <p>Only job keywords and your selected role are sent to JSearch. Company listings are filtered locally.</p>
     </details>
    </form>

    <div className="nm-grid">
      <details className="nm-box nm-skills">
       <summary>
        <Sparkles className="nm-skill-icon" size={18} aria-hidden="true"/>
        <span><strong>Match your skills</strong><small>{skills.length ? skills.length + ' skills identified' : 'Optional. Add skills or a resume.'}</small></span>
        <ChevronDown className="nm-chevron" size={18} aria-hidden="true"/>
       </summary>
       <div className="nm-skills-body">
        <label className="nm-drop">
         <FileUp size={23} aria-hidden="true"/>
         <strong>{busy?'Reading…':file||'Choose resume'}</strong>
         PDF, DOCX or TXT · up to 5 MB
         <input type="file" disabled={busy} onChange={upload} accept=".pdf,.docx,.txt" aria-label="Choose resume"/>
        </label>
        {error&&<p role="alert">{error}</p>}
        <p className="nm-inline"><LockKeyhole size={14} aria-hidden="true"/> Your file stays in this browser. Matching uses keywords.</p>
        {!file&&<label>Skills<textarea disabled={busy} placeholder="e.g. React, CSS, Git" value={text} onChange={e=>setText(e.target.value)}/></label>}
        {text&&<>
         <div className="nm-tags">{skills.map(x=><span key={x}>{x}</span>)}</div>
         <p>{suggested?'Suggested role · '+suggested:'No familiar skills found. Choose a role below.'}</p>
         <button type="button" onClick={()=>{setText('');setFile('');setFocus('');setYear('')}}>Clear profile</button>
        </>}
        <label>Graduation year (optional)<select value={year} onChange={e=>setYear(e.target.value)}><option value="">Any year</option>{Array.from({length:8},(_,i)=>new Date().getFullYear()-2+i).map(y=><option key={y}>{y}</option>)}</select></label>
        <label>Target role<select value={focus} onChange={e=>setFocus(e.target.value)}><option value="">All roles · best matches first</option>{options.map(x=><option key={x}>{x}</option>)}</select></label>
       </div>
      </details>

     <section className="nm-results" aria-label="Internship listings">
      {active?.error&&<p role="alert">{active.error}</p>}
      {!feed ? <div className="nm-box nm-state" role="status">Checking company career pages…</div>
       : !feed.checked&&!results.length ? (
        <div className="nm-box nm-state">
         <h2>Company feeds unavailable</h2>
         <p>Retry loading the listings or use the external search links.</p>
         <button type="button" onClick={()=>{setFeed(null);setRefresh(value=>value+1)}}>Retry</button>
        </div>
       ) : <>
        <div className="nm-results-head">
         <h2 role="status">{results.length} {results.length===1?'opening':'openings'}</h2>
         <details className="nm-feed-details">
          <summary>About these results</summary>
          {!!feed.time&&<p>{feed.stale?'Showing saved results. ':''}{feed.checked}/{feed.total} feeds reached. Last refresh: <time dateTime={new Date(feed.time).toISOString()}>{new Date(feed.time).toLocaleString()}</time>. Cached for 6 hours.</p>}
          {results.length>0&&<p>Includes related roles. Check eligibility and deadlines with the employer.</p>}
         </details>
        </div>
        {active?.busy&&<p role="status">Looking for Indian internships across job boards…</p>}
        {!results.length&&!active?.busy&&(
         <div className="nm-box nm-state">
          <h3>No matching openings</h3>
          <p>{active?'Try broadening your search.':'Change the filters or use Search internships to check more job boards.'}</p>
          <button type="button" onClick={()=>{setArea('All locations');setFocus('');setQuery('');setLookup(null)}}>See all locations and roles</button>
         </div>
        )}
        {results.slice(0,limit).map(j=>(
         <article className="nm-box nm-opening" key={j.url}>
          <div className="nm-row">
           <p className="nm-company">{j.company}</p>
           {j.role.hits.length>0&&<span className="nm-match">{j.role.hits.length} {j.role.hits.length===1?'skill':'skills'} matched</span>}
          </div>
          <h3>{j.title}</h3>
          <p className="nm-inline nm-location"><MapPin size={15} aria-hidden="true"/>{j.location}</p>
          {j.warning&&<p className="nm-warning" role="alert">Possible request for money or an OTP. Verify independently before applying.</p>}
          <dl className="nm-facts">
           <div><dt>Eligibility</dt><dd>{j.batch ? <>{j.review?'Check eligibility · ':''}Listing mentions class of {j.batch}</> : 'Not listed'}</dd></div>
           <div><dt>Stipend</dt><dd>{j.stipend||'Not listed'}</dd></div>
           {j.expires&&<div><dt>Deadline</dt><dd>{new Date(j.expires).toLocaleDateString()}</dd></div>}
          </dl>
          {j.role.hits.length>0&&<>
           <h4>Why this matches</h4>
           <div className="nm-tags">{j.role.hits.map(x=><span key={x}>{x}</span>)}</div>
          </>}
          {skills.length>0&&j.role.gaps.length>0&&<p><strong>What to improve</strong> · {j.role.gaps.slice(0,3).join(', ')}</p>}
          <div className="nm-card-footer">
           <div className="nm-card-source">
            <span>{j.source||(j.direct?'Company website':'Source not listed')}</span>
            {j.checkedAt ? <span>Apply link checked · {new Date(j.checkedAt).toLocaleDateString()}</span>
             : j.reachable && <span>Link responded at last refresh</span>}
           </div>
           <div className="nm-apply">
            {[...j.apply].map(([url,name],index)=><a key={url} href={url} rel="noreferrer" target="_blank">{index===0?'Apply via '+name:name}</a>)}
           </div>
          </div>
         </article>
        ))}
        {results.length>limit&&<button type="button" onClick={()=>setLimit(limit+10)}>Show more openings</button>}
        {active?.more&&results.length<=limit&&<button type="button" onClick={()=>search(active.page+1)}>Load more India results</button>}
       </>}
     </section>
     <aside className="nm-secondary" aria-label="Resume reports and external searches">
      <ResumeReportTrial role={role} skills={skills} gaps={profile.find(item=>item.name===role)?.gaps||[]} openings={results}/>
      <div className="nm-box">
       <h2>More searches</h2>
       <p>{topic||'All roles'} · {area}. Internshala opens via Google.</p>
       {links.map(([label,url])=><a className="nm-link" key={label} href={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={17} aria-hidden="true"/></a>)}
      </div>
     </aside>
    </div>
   </div>
  </section>
 )
}
