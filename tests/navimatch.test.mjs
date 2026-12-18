import test from 'node:test'
import assert from 'node:assert/strict'
import {smartMatch,expired} from '../src/pages/smartMatch.js'
import {analyze} from '../src/pages/match.js'
const job={title:'Electrical Engineering Intern',location:'Bangalore, India',company:'Test Labs',url:'https://example.com/a',description:'PCB, MATLAB. Class of 2028'}
const run=(jobs,q='',profile='PCB')=>smartMatch(jobs,analyze(profile),'','India',q,'2027')
for(const [title,q,want] of [
 ['PCB Design Intern','electrical engineering',1],['Power Systems Intern','EEE',1],
 ['Embedded Systems Intern','Electrical',1],['Mechanical Engineering Intern','Electrical',0],
 ['Front-end Intern','frontend developer',1],['React Intern','frontend',1],
 ['Backend Developer Intern','Frontend',0],['Data Analytics Intern','data analyst',1],
 ['Financial Analyst Intern','Data Analyst',0],['Business Intelligence Intern','data analyst',1],
 ['ML Intern','machine learning',1],['International Sales','',0],['Data Analyst','',0],
 ['Co-Mentor Frontend Intern','frontend',0],['JavaScript Intern','Java',0],
 ['Developer Intern','Bengaluru',1],['QA Intern','remote',0]
])test(title+' / '+q,()=>assert.equal(run([{...job,title}],q).length,want))
test('deadline and missing year',()=>{
 const now=Date.UTC(2026,11,1)
 assert.equal(expired({title:'Apply by 14 May 2026'},now),true)
 assert.equal(expired({title:'Last date 14 May'},now),false)
 assert.equal(expired({title:'Apply by 14 May 2027'},now),false)
})
test('merge tracking duplicates and keep alternate links',()=>{
 const rows=run([job,{...job,url:job.url+'?utm_source=abc'},{...job,company:'Test Labs Pvt Ltd',url:'https://example.com/b'}])
 assert.equal(rows.length,1)
 assert.equal(rows[0].apply.size,2)
})
test('description skills, graduation review and ranking',()=>{
 const top=run([{...job,title:'IT Intern',url:'https://example.com/c',description:'SQL. Class of 2028'},job])[0]
 assert.deepEqual(top.role.hits,['PCB'])
 assert.deepEqual(top.role.gaps,['MATLAB'])
 assert.ok(top.review)
})
