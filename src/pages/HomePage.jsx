import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Search, MessagesSquare, Briefcase, BookOpen } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import FAQSection from '../components/FAQSection';
import { API_BASE_URL } from '../config';
import Avatar from '../components/Avatar';
import PageTransition from '../components/PageTransition';
import { questions } from '../seo.js';

const CampusScene = React.lazy(() => import('../components/CampusScene.jsx'));
const steps = [
  ['Choose a mentor', 'Compare colleges, branches and fees.'],
  ['Pick a time', 'Book a slot that fits your schedule.'],
  ['Talk one-on-one', 'Bring your questions to a video call.'],
];
const wrap = 'mx-auto max-w-[1240px] px-5 sm:px-8';
const eyebrow = 'text-xs font-bold uppercase tracking-[0.15em] text-teal-700 dark:text-teal-300';
const title = 'mt-3 text-3xl md:text-4xl font-extrabold tracking-tight';
const card = 'rounded-3xl border border-slate-200 dark:border-[#323232] bg-white dark:bg-[#161616] p-6';
function HomePage() {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();
  const directory = React.useRef(null);

  useEffect(() => {
    const raw = localStorage.getItem('userData');
    if (raw) {
      try { setCurrentUser(JSON.parse(raw)); } catch { /* ignore */ }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const load = () => fetch(`${API_BASE_URL}/mentors`, { signal: controller.signal })
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.mentors)) setMentors(data.mentors.slice(0, 3));
        else setMentors([]);
        setLoading(false);
      })
      .catch(() => { if (!controller.signal.aborted) setLoading(false); });
    if (!window.IntersectionObserver || !directory.current) {
      load();
      return () => controller.abort();
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: '1000px' });
    observer.observe(directory.current);
    return () => { observer.disconnect(); controller.abort(); };
  }, []);

  function find(event) {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get('q').trim();
    navigate(q ? '/mentors?q=' + encodeURIComponent(q) : '/mentors');
  }

  return (
    <PageTransition className="pt-0">
      <div className="dark bg-[#080808] text-white">
        <section className="bg-black overflow-hidden">
          <div className={wrap + ' grid grid-cols-1 items-center md:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] min-h-[min(84svh,800px)] pt-28 pb-8 md:pb-16'}>
            <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#9efae3]">01 &nbsp; / &nbsp; College mentorship</p>
            <h1 className="mt-6 text-[clamp(2.2rem,5vw,4.1rem)] !leading-[1.04] font-extrabold tracking-[-.055em] !text-white">
              Ask someone<br/>who’s <span className="text-[#69efcf]">been there.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-neutral-100">Talk to IIT and NIT seniors about the choices ahead, from picking your branch to preparing for your first interview.</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link to="/mentors" className="inline-flex items-center gap-5 rounded-xl bg-[#69efcf] px-6 py-4 font-bold text-black hover:bg-[#a1ffe8]">Explore mentors <ArrowRight size={19}/></Link>
              {currentUser && <Link to={currentUser.role === 'mentor' ? '/dashboard/mentor' : '/dashboard/student'}>My workspace ↗</Link>}
            </div>
            </div>
            <div className="relative w-full max-w-[560px] mx-auto aspect-square" style={{background:'radial-gradient(ellipse,#104c42 0%,#05221f 42%,transparent 71%)'}}>
              <React.Suspense fallback={null}><CampusScene /></React.Suspense>
            </div>
          </div>
        </section>
        <section aria-label="How it works" className={wrap + ' pt-14'}>
          <h2 className={title}>How it works</h2>
          <ol className="grid md:grid-cols-3 gap-5 mt-7">
            {steps.map(([name, detail], i) => (
              <li key={name} className={card}>
                <span className={eyebrow}>0{i+1}</span>
                <h3 className="mt-5 text-xl font-bold">{name}</h3>
                <p className="mt-2 text-neutral-300">{detail}</p>
              </li>
            ))}
          </ol>
        </section>
        <section ref={directory} className={wrap + ' py-16 md:py-20'}>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div><p className={eyebrow}>Mentor directory</p><h2 className={title}>Meet your seniors</h2></div>
            <Link className="inline-flex gap-2 font-bold text-teal-700 dark:text-teal-300 items-center hover:underline" to="/mentors">View all mentors <ArrowRight size={18}/></Link>
          </div>
              <form role="search" onSubmit={find} className="mb-4 flex flex-col sm:flex-row gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_10px_32px_#103f4212] focus-within:ring-2 focus-within:ring-teal-500">
                <label className="flex items-center gap-3 px-2 flex-1 min-w-0">
                  <Search aria-hidden="true" size={21} className="text-slate-500 shrink-0" />
                  <input name="q" type="search" aria-label="Search by college, branch or mentor name" placeholder="College, branch or name" className="w-full min-w-0 !bg-transparent !text-slate-900 placeholder:text-slate-500 py-3 outline-none" />
                </label>
                <button className="flex justify-center items-center gap-2 bg-[#69efcf] hover:bg-[#a1ffe8] text-black font-bold rounded-xl px-5 py-3">Find mentors <ArrowRight size={18} /></button>
              </form>
              <div className="flex flex-wrap gap-2 items-center mb-8 text-sm">
                <span className="text-slate-500 dark:text-slate-300 mr-1">Try</span>
                {['IIT', 'NIT', 'CSE', 'ECE'].map(q => <Link key={q} to={'/mentors?q=' + q} className="border border-teal-800/15 dark:border-white/20 rounded-full px-3 py-1 font-medium hover:bg-teal-100 dark:hover:bg-teal-900">{q}</Link>)}
              </div>
          <div className="grid md:grid-cols-3 gap-5">
            {loading ? [1,2,3].map(i => <div key={i} className={card + ' h-48 animate-pulse !bg-slate-100 dark:!bg-slate-800'} />) :
              mentors.length ? mentors.map(m => (
                <Link key={m._id} to={'/mentor/' + m._id} className={card + ' flex flex-col gap-5 hover:border-teal-500 hover:shadow-lg transition-all'}>
                  <div className="flex items-center gap-4">
                    <Avatar src={m.image} name={m.username} size="w-16 h-16" className="shrink-0 rounded-full object-cover"/>
                    <div className="min-w-0 break-words"><h3 className="font-bold text-xl">{m.username}</h3><p className="text-sm mt-1 text-slate-500 dark:text-slate-300">{m.college}</p></div>
                  </div>
                  <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">{m.branch}</p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t dark:border-[#323232] pt-4 text-sm">
                    {m.sessionFee != null && <span><b>₹{m.sessionFee}</b> / session</span>}
                    <span className="inline-flex items-center gap-1 font-bold">View profile <ArrowUpRight size={16}/></span>
                  </div>
                </Link>
              )) : <Link to="/mentors" className={card + ' md:col-span-3 flex items-center justify-between gap-4 hover:border-teal-500'}>Explore the full directory by college, branch and fee <ArrowRight/></Link>}
          </div>
        </section>
        <section className="bg-[#101010] text-white">
          <div className={wrap + ' py-16 md:py-20'}>
            <p className={eyebrow + ' !text-teal-300'}>Session guide</p>
            <h2 className={title + ' !text-white'}>What to ask your mentor</h2>
            <div className="mt-9 grid md:grid-cols-3 gap-5">
              {questions.map(([topic, question, tip], i) => {
                const Icon = [BookOpen, Briefcase, MessagesSquare][i];
                return <article key={topic} className="rounded-3xl bg-white/[0.06] border border-white/10 p-6">
                  <p className="flex items-center gap-2 font-semibold text-teal-200"><Icon size={19}/>{topic}</p>
                  <h3 className="mt-5 text-xl font-bold !text-white">{question}</h3>
                  <p className="mt-3 text-slate-300 leading-relaxed">{tip}</p>
                </article>;
              })}
            </div>
          </div>
        </section>
        <FAQSection />
        <div className={wrap + ' pb-16'}>
          <div className="flex items-center justify-between flex-wrap gap-5 rounded-3xl p-8 bg-teal-50 dark:bg-[#161616]">
            <div><h2 className="text-2xl font-bold">Already in college?</h2><p className="mt-2">Help a junior make the choices you once faced.</p></div>
            <Link to="/become-mentor" className="inline-flex gap-2 items-center bg-[#69efcf] hover:bg-[#a1ffe8] text-black font-bold rounded-xl px-5 py-3">Become a mentor <ArrowRight size={18}/></Link>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default HomePage;
