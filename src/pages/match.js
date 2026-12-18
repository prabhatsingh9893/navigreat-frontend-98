const roles = [
 ['Frontend Developer',/front.?end|web developer/i,'React JavaScript HTML CSS TypeScript Angular Vue'],
 ['Backend Developer',/back.?end|server|platform engineer/i,'Node.js SQL Java Python Express MongoDB GoLang Django PostgreSQL Docker Spring'],
 ['Data Analyst',/analyst|analytics|business intelligence/i,'Excel SQL Python Tableau PowerBI Statistics'],
 ['Machine Learning',/machine learning|data scien|\bAI\b|\bML\b|artificial intelligence/i,'Python PyTorch TensorFlow Pandas NLP Scikit-learn'],
 ['UX Designer',/design|ux|ui\b/i,'Figma Prototyping Wireframing Illustrator Photoshop'],
 ['Marketing',/marketing|content|sales|social media/i,'SEO Copywriting Canva Sales Marketing Analytics'],
 ['Urban Planning',/urban|planning|geospatial|transportation/i,'GIS QGIS ArcGIS AutoCAD Planning'],
 ['Electrical Engineering',/electrical|electronics|hardware|embedded/i,'MATLAB Arduino PCB Verilog Electronics Circuit VLSI PLC Simulink AutoCAD Embedded Robotics'],
 ['Finance',/financ|accounting|audit/i,'Accounting Excel Finance Tally Valuation'],
 ['Software Engineering',/software|developer|full.?stack|programming|engineer/i,'Python Java JavaScript Git SQL C++ DSA Linux AWS Kubernetes']
].map(([name,pattern,list])=>({name,pattern,skills:list.split(' ')}))
export const options=roles.map(r=>r.name)
export function analyze(text) {
 const words=' '+text.toLowerCase().replace(/react\.?js/g,'react').replace(/node\.?js/g,'nodejs').replace(/\bjs\b/g,'javascript').replace(/power\s+bi/g,'powerbi').replace(/node\.?js/g,'nodejs').replace(/[^a-z0-9+-]+/g,' ')+' '
 return roles.map(role=>{
   const hits=role.skills.filter(skill=>words.includes(' '+skill.toLowerCase().replace('.','')+' '))
   return {...role,hits,gaps:role.skills.filter(x=>!hits.includes(x)),priority:hits.length+(role.pattern.test(text)?1:0)}
 }).sort((a,b)=>b.priority-a.priority)
}
export function rank(jobs,profile,focus,area,query){
 return jobs.flatMap(job=>{
   const label=job.title+' '+job.location+' '+job.company
   if(!label.toLowerCase().includes(query.trim().toLowerCase()))return []
   if(area==='India'&&!/\b(india|bengaluru|bangalore|pune|hyderabad|mumbai|gurugram|gurgaon|noida|chennai|delhi|kolkata|ahmedabad)\b/i.test(job.location))return []
   if(area==='Remote'&&!job.remote)return []
   const found=profile.filter(r=>r.pattern.test(job.title))
   const role=focus?found.find(r=>r.name===focus):found[0]
   if(focus&&!role)return []
   return [{...job,role,score:role?.hits.length||0}]
 }).sort((a,b)=>b.score-a.score)
}
export async function readResume(file){
 if(file.size>5*1024*1024)throw Error('Choose a file under 5 MB.')
 if(/\.txt$/i.test(file.name))return file.text()
 const data=new Uint8Array(await file.arrayBuffer())
 if(/\.docx$/i.test(file.name)){
   const {unzipSync}=await import('fflate')
   const xml=unzipSync(data,{filter:f=>f.name==='word/document.xml'&&f.originalSize<8000000})['word/document.xml']
   if(!xml)throw Error('Could not read DOCX. Paste your skills instead.')
   const doc=new DOMParser().parseFromString(new TextDecoder().decode(xml),'application/xml')
   return [...doc.getElementsByTagNameNS('*','p')].map(p=>p.textContent).join(' ')
 }
 if(!/\.pdf$/i.test(file.name))throw Error('Use PDF, DOCX or TXT.')
 const pdf=await import('pdfjs-dist')
 pdf.GlobalWorkerOptions.workerSrc=(await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
 const task=pdf.getDocument({data,isEvalSupported:false})
 try{
   const doc=await task.promise
   if(doc.numPages>12)throw Error('Use a resume of up to 12 pages.')
   const pages=[]
   for(let i=1;i<=doc.numPages;i++){
     const page=await doc.getPage(i)
     pages.push((await page.getTextContent()).items.map(x=>x.str).join(' '))
   }
   return pages.join(' ')
 }finally{await task.destroy()}
}
