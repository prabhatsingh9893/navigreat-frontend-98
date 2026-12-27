import React,{useEffect,useMemo,useState} from 'react'
import {ArrowUpRight,FileUp,LockKeyhole,Sparkles,Search} from 'lucide-react'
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
 return <section className="nm"><div className="nm-wrap">
   <div className="nm-brand"><Sparkles size={18}/> NaviMatch AI</div>
   <h1>Find your <em>internship.</em></h1>
   <p>Search internships and match your skills for free. Sign in to save detailed reports.</p>
   <div className="nm-grid"><aside>
     <div className="nm-box">
       <h2>Your skills</h2>
       <label className="nm-drop"><FileUp/><strong>{busy?'Reading…':file||'Choose resume'}</strong>PDF, DOCX or TXT · 5 MB
       <input type="file" disabled={busy} onChange={upload} accept=".pdf,.docx,.txt" aria-label="Choose resume"/></label>
       {error&&<p role="alert">{error}</p>}
       <p><LockKeyhole size={14}/> Your file stays in this browser. Matching uses local keyword rules.</p>
       {!file&&<textarea disabled={busy} aria-label="Skills" placeholder="Or type skills, e.g. React, CSS, Git" value={text} onChange={e=>setText(e.target.value)}/>}
       {text&&<><div className="nm-tags">{skills.map(x=><span key={x}>{x}</span>)}</div>
       <p>{suggested?'Suggested role · '+suggested:'No familiar skills found. Choose a role below.'}</p>
       <button onClick={()=>{setText('');setFile('');setFocus('');setYear('')}}>Clear profile</button></>}
       <label>Graduation year (optional)<select value={year} onChange={e=>setYear(e.target.value)}><option value="">Any year</option>{Array.from({length:8},(_,i)=>new Date().getFullYear()-2+i).map(y=><option key={y}>{y}</option>)}</select></label>
       <label>Target role<select value={focus} onChange={e=>setFocus(e.target.value)}><option value="">All roles · best matches first</option>{options.map(x=><option key={x}>{x}</option>)}</select></label>
     </div>
     <ResumeReportTrial role={role} skills={skills} gaps={profile.find(item=>item.name===role)?.gaps||[]} openings={results}/>
     <div className="nm-box"><h2>More searches</h2><p>{topic||'All roles'} · {area}. Optional external searches. Internshala opens via Google.</p>
       {links.map(([label,url])=><a className="nm-link" key={label} href={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={17}/></a>)}
     </div>
   </aside>
   <div><form onSubmit={e=>{e.preventDefault();search()}}><div className="nm-tools"><label><Search size={18}/><input type="search" maxLength={48} aria-label="Search listings" placeholder="Role, company or city" value={query} onChange={e=>setQuery(e.target.value)}/></label>
     <select aria-label="Location" value={area} onChange={e=>setArea(e.target.value)}>{['India','Remote','All locations'].map(x=><option key={x}>{x}</option>)}</select></div>
     <button className="nm-search" disabled={lookup?.busy}>{lookup?.busy?'Searching…':'Search internships'}</button>
     <p>Search sends your role and keywords to JSearch for India. Company listings are filtered locally. Enter job terms only.</p></form>
   <div aria-live="polite">
   {active?.error&&<p role="alert">{active.error}</p>}
   {!feed?<p>Checking company career pages…</p>:!feed.checked&&!results.length?<div className="nm-box">Company feeds unavailable. External searches still work. <button onClick={()=>{setFeed(null);setRefresh(refresh+1)}}>Retry</button></div>:<>
     <h2>{results.length} {results.length===1?'opening':'openings'}</h2>
     {active?.busy&&<p>Looking for Indian internships across job boards…</p>}
     {!!feed.time&&<p>{feed.stale?'Saved results · ':''}{feed.checked}/{feed.total} feeds reached · {new Date(feed.time).toLocaleString()} · Cached for 6h</p>}
     <p>Includes related roles. Matches use skills mentioned in the title and available description. Confirm eligibility and deadlines with the employer.</p>
     {!results.length&&!active?.busy&&<div className="nm-box">{active?'No matching listings on these pages.':'No saved matches. Press Search internships to check job boards.'} <button onClick={()=>{setArea('All locations');setFocus('');setQuery('');setLookup(null)}}>See all locations and roles</button></div>}
     {results.slice(0,limit).map(j=><article className="nm-box" key={j.url}>
       <div className="nm-row"><strong>{j.company}</strong>{j.role.hits.length>0&&<small>{j.role.hits.length} {j.role.hits.length===1?'skill':'skills'} matched</small>}</div>
       <h3>{j.title}</h3><p>{j.location} · {j.source || (j.direct ? 'Company website' : 'Source not listed')}</p>
       {j.warning&&<p role="alert">Possible request for money or an OTP. Verify independently before applying.</p>}
       {j.batch
         ? <p>{j.review ? 'Check eligibility · ' : ''}Listing mentions class of {j.batch}</p>
         : <p>Eligibility: Not listed</p>}
       <p>Stipend: {j.stipend || 'Not listed'}</p>
       {j.expires&&<p>Deadline · {new Date(j.expires).toLocaleDateString()}</p>}
       {j.checkedAt ? <p>Apply link checked · {new Date(j.checkedAt).toLocaleDateString()}</p>
         : j.reachable && <p>Link responded at last refresh</p>}
       {j.role.hits.length > 0 && <>
         <h4>Why this matches</h4>
         <div className="nm-tags">{j.role.hits.map(x => <span key={x}>{x}</span>)}</div>
       </>}
       {skills.length > 0 && j.role.gaps.length > 0 &&
         <p>What to improve · {j.role.gaps.slice(0, 3).join(', ')}</p>}
       <div className="nm-apply">{[...j.apply].map(([url,name])=><a key={url} href={url} rel="noreferrer" target="_blank">{name} <ArrowUpRight size={16}/></a>)}</div>
     </article>)}
     {results.length>limit&&<button onClick={()=>setLimit(limit+10)}>Show more openings</button>}
     {active?.more&&results.length<=limit&&<button onClick={()=>search(active.page+1)}>Load more India results</button>}
   </>}
   </div></div></div>
 </div></section>
}
