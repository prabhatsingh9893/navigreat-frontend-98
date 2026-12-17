import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowUp, ArrowUpRight, X, RotateCcw, Users, Compass, Briefcase, GraduationCap } from 'lucide-react';
import { API_BASE_URL } from '../config';
import './NaviAI.css';

const options = [
  [Users,'Find a mentor'], [Compass,'CSE or ECE?'],
  [Briefcase,'Internship roadmap'], [GraduationCap,'College groups']
];
const endpoint = API_BASE_URL + '/navi';

export default function NaviAI() {
  const [open, show] = useState(false);
  const [available, setAvailable] = useState(false);
  const [enabled, enable] = useState(false);
  const [turns, setTurns] = useState([]);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const scroll = useRef(null);
  const trigger = useRef(null);
  const input = useRef(null);
  const gemini = enabled && available;
  function close() {
    show(false);
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch(endpoint,{signal:controller.signal}).then(r=>r.json()).then(d=>setAvailable(!!d.available))
      .catch(()=>{ if (!controller.signal.aborted) setAvailable(false); });
    const escape = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown',escape);
    return () => { controller.abort(); document.removeEventListener('keydown',escape); };
  },[open]);
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [turns, pending, open, error]);

  async function send(value) {
    const message = value.trim();
    if (!message || pending) return;
    setDraft('');
    setPending(message);
    setError('');
    const history = turns.filter(t=>t.source==='Gemini').slice(-3).flatMap(t=>[t.message,t.text]);
    try {
      const r = await fetch(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({message,gemini,adultInIndia:gemini,history:gemini ? history : []}),
        signal:AbortSignal.timeout(18000)
      });
      const answer = await r.json();
      if (!r.ok || !answer.text) throw Error();
      if (answer.unavailable) { setAvailable(false); enable(false); }
      setTurns(old=>[...old.slice(-29),{...answer,message}]);
    } catch {
      setDraft(message);
      setError('Could not reach Navi AI. Please try again.');
    } finally { setPending(''); input.current?.focus(); }
  }
  return <div className="navi-widget">
    <button ref={trigger} className="nv-launch" aria-expanded={open} hidden={open} onClick={()=>show(true)}>
      <Sparkles size={19}/> Navi AI
    </button>
    {open && <section className="nv-panel" role="dialog" aria-label="Navi AI">
      <div className="nv-head">
        <span className="nv-icon"><Sparkles size={21}/></span>
        <div><strong>Navi AI</strong><small>{gemini ? 'Gemini enabled' : 'NaviGreat guide'}</small></div>
        <button aria-label="Clear conversation" disabled={!!pending} onClick={()=>{setTurns([]);setError('');setDraft('');}}><RotateCcw size={17}/></button>
        <button autoFocus aria-label="Close Navi AI" onClick={close}><X size={21}/></button>
      </div>
      <div className="nv-scroll" ref={scroll} aria-live="polite">
        {!turns.length && !pending && <div className="nv-welcome">
          <small>YOUR CAMPUS GUIDE</small>
          <h2>Hi! Main Navi hoon.</h2>
          <p>College, career ya mentorship — aaj kis cheez mein help chahiye?</p>
          <div>{options.map(([Icon,title])=><button key={title} onClick={()=>send(title)}><Icon size={17}/>{title}<ArrowUpRight size={15}/></button>)}</div>
        </div>}
        {turns.map((turn,i)=><div key={i}>
          <p className="nv-user">{turn.message}</p>
          <small><Sparkles size={13}/> {turn.source}</small>
          <p>{turn.text}</p>
          {turn.links?.map(l=><Link key={l.path} to={l.path} onClick={close}>{l.label}<ArrowUpRight size={15}/></Link>)}
          {turn.unavailable && <p className="nv-note">Gemini unavailable. Showing guide answers.</p>}
        </div>)}
        {pending && <><p className="nv-user">{pending}</p><small>Thinking…</small></>}
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="nv-bottom">
        {available ? <label><input type="checkbox" checked={enabled} disabled={!!pending} onChange={e=>enable(e.target.checked)}/> I’m 18+ and in India. Use Gemini.</label> :
        <small>Guide mode · Gemini unavailable</small>}
        <p>{gemini ? 'Google receives questions and up to 3 prior Gemini exchanges and may use them for training. Avoid personal details.' : available ? 'Google may review questions and use them for training. Avoid personal details.' : 'Ask about mentors, study plans or NaviGreat.'}</p>
        <form onSubmit={e=>{e.preventDefault();send(draft);}}>
          <input ref={input} aria-label="Message Navi AI" autoComplete="off" maxLength={600} readOnly={!!pending} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Ask Navi AI…"/>
          <button aria-label="Send question" disabled={!draft.trim() || !!pending}><ArrowUp size={20}/></button>
        </form>
      </div>
    </section>}
  </div>;
}
