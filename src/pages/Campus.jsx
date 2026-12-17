import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, Users, MessagesSquare, RefreshCw, ShieldCheck, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';
import './Campus.css';

const tabs = [
  ['/campus', 'Communities', GraduationCap, 'College Communities', 'Join a college group to swap notes, discuss events and meet people on campus.'],
  ['/buddies', 'Buddies', Users, 'Find Your Buddy', 'Find someone working towards the same goal, on a schedule that fits yours.'],
  ['/ask-seniors', 'Ask Seniors', MessagesSquare, 'Anonymous Ask Seniors', 'Ask a question without showing your name. Verified mentors can answer.']
];

async function api(path, method = 'GET', body) {
  const response = await fetch(API_BASE_URL + '/campus/' + path, {
    method, headers: { Authorization: 'Bearer ' + localStorage.getItem('token'), 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.message || 'Please try again.');
  return data;
}

function useResource(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion(v => v + 1);
  useEffect(() => {
    let active = true;
    setError('');
    api(path).then(result => { if (active) setData(result); })
      .catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [path, version]);
  async function save(target, method, body, done) {
    if (busy) return;
    setBusy(true);
    try {
      await api(target, method, body);
      done?.();
      refresh();
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  }
  const fallback = error ? <div role="alert">{error} <button onClick={refresh}>Retry</button></div> :
    !data && <p role="status">Loading…</p>;
  return { data, busy, save, fallback, refresh };
}

function Choices({ items, ...props }) {
  return <select {...props}>{items.map(item => <option key={item}>{item}</option>)}</select>;
}

function Buddies() {
  const { data, busy, save, fallback, refresh } = useResource('buddies');
  const [editing, edit] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All goals');
  if (fallback) return fallback;
  const mine = data.cards.find(c => c.status === 'mine');
  const score = c => ({ incoming: 10, accepted: 7, sent: 4 }[c.status] || 0) +
    (mine?.goal === c.goal ? 2 : 0) + (mine?.time === c.time ? 1 : 0);
  const cards = data.cards.filter(c => c !== mine && (filter === 'All goals' || filter === c.goal) &&
    [c.user.username, c.user.college, c.intro, c.time].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a,b) => score(b) - score(a));
  return <>
    <section>
      {!mine || editing ? <form onSubmit={e => {
        e.preventDefault();
        save('buddies', 'PUT', Object.fromEntries(new FormData(e.currentTarget)), () => edit(false));
      }}>
        <h2>Your buddy profile</h2>
        <p>Publishing shares your name, college, branch and profile with signed-in members.</p>
        <div className="cp-row">
          <label>Goal<Choices items={data.goals} defaultValue={mine?.goal} name="goal" /></label>
          <label>Availability<Choices items={data.times} defaultValue={mine?.time} name="time" /></label>
          <label className="cp-grow">Short introduction<input required name="intro" defaultValue={mine?.intro} maxLength={200} placeholder="What would you like to work on?" /></label>
          <button disabled={busy} className="cp-primary">{mine ? 'Save changes' : 'Publish profile'}</button>
          {mine && <button type="button" onClick={() => edit(false)}>Cancel</button>}
        </div>
      </form> : <div className="cp-row">
        <div className="cp-grow"><small>YOUR PROFILE</small><h2>{mine.goal} · {mine.time}</h2><p>{mine.intro}</p></div>
        <button onClick={() => edit(true)}>Edit</button>
        <button disabled={busy} onClick={() => confirm('Remove your profile, requests and buddy connections? Existing chats will remain.') && save('buddies','DELETE')}>Remove</button>
      </div>}
    </section>
    <div className="cp-row cp-tools">
      <input className="cp-grow" aria-label="Search buddies" placeholder="Search by name, college or availability" type="search" value={search} onChange={e => setSearch(e.target.value)} />
      <Choices items={['All goals', ...data.goals]} aria-label="Filter goals" value={filter} onChange={e => setFilter(e.target.value)} />
      <Refresh refresh={refresh} />
    </div>
    <div className="cp-grid">{cards.map(({ user, intro, goal, time, status }) => {
      const act = action => save('buddies/' + user._id, 'POST', { action });
      return <section key={user._id}>
        <div className="cp-row"><b className="cp-avatar">{user.username[0]}</b><div className="cp-grow"><h2>{user.username}</h2><p>{[user.college,user.branch].filter(Boolean).join(' · ')}</p></div></div>
        <small>{goal} · {time}</small><p>{intro}</p>
        <div className="cp-row">
          {status === 'open' && <button disabled={!mine || busy} className="cp-primary" onClick={() => act('request')}>{mine ? 'Send request' : 'Publish profile to connect'}</button>}
          {status === 'incoming' && <button disabled={busy} className="cp-primary" onClick={() => act('accept')}>Accept request</button>}
          {status === 'accepted' && <Link className="cp-primary" to={'/chat/' + user._id}>Message</Link>}
          {status !== 'open' && <button disabled={busy} onClick={() => act('remove')}>{{ incoming:'Decline', sent:'Cancel request', accepted:'Disconnect' }[status]}</button>}
        </div>
      </section>;
    })}</div>
    {!cards.length && <p>No matching buddies yet. Try another goal or check back later.</p>}
  </>;
}

function Refresh({ refresh }) {
  return <button aria-label="Refresh" onClick={refresh}><RefreshCw size={17} /></button>;
}

function Feed({ room }) {
  const ask = room === 'ask';
  const { data, save, busy, fallback, refresh } = useResource('posts?room=' + encodeURIComponent(room));
  const [filter, choose] = useState('All questions');
  const [reply, setReply] = useState('');
  if (fallback) return fallback;
  const posts = data.posts.filter(p => !ask || filter === 'All questions' || (filter === 'My questions' ? p.mine : p.topic === filter));
  function submit(e, id) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    save(id ? 'posts/' + id : 'posts', 'POST', id ? { ...fields, action:'reply' } : { ...fields, room }, () => {
      form.reset();
      if (id) setReply('');
      else choose('All questions');
    });
  }
  return <>
    <section><form onSubmit={e => submit(e)}>
      <h2>{ask ? 'Ask anonymously' : 'Start a discussion'}</h2>
      {ask && <p>Your name is hidden from other members. NaviGreat keeps an account link for moderation. Leave out identifying details.</p>}
      <textarea required name="body" aria-label={ask ? 'Question' : 'Discussion'} maxLength={700} placeholder={ask ? 'What would you like to ask a senior?' : 'Share something with this group…'} />
      <div className="cp-row">
        {ask && <Choices items={data.topics} name="topic" aria-label="Question topic" />}
        <button disabled={busy} className="cp-primary">{ask ? 'Post anonymously' : 'Post to group'} <ArrowRight size={16}/></button>
      </div>
    </form></section>
    <div className="cp-row cp-tools">
      {ask ? <Choices aria-label="Filter questions" items={['All questions', 'My questions', ...data.topics]} value={filter} onChange={e => choose(e.target.value)} /> : <h2>Discussions</h2>}
      <Refresh refresh={refresh} />
    </div>
    {!posts.length && <p>No {ask ? 'questions' : 'discussions'} here yet.</p>}
    {posts.map(p => <section key={p.id}>
      <div className="cp-row"><strong>{p.name}{p.mine && ' (you)'}</strong><small>{p.topic}</small><time>{new Date(p.date).toLocaleDateString()}</time></div>
      <p className="cp-text">{p.body}</p>
      {p.replies.map((r,i) => <blockquote key={i}><small>{ask && <ShieldCheck size={16} />} {r.name}</small><p>{r.body}</p></blockquote>)}
      <div className="cp-row">
        {(!ask || (data.canAnswer && !p.mine)) && <button onClick={() => setReply(reply === p.id ? '' : p.id)}>{reply === p.id ? 'Cancel' : ask ? 'Answer' : 'Reply'}</button>}
        <button disabled={busy} onClick={() => confirm(p.mine ? 'Delete this post and its replies?' : 'Report and hide this post?') && save('posts/' + p.id, 'POST', { action:p.mine ? 'delete' : 'report' })}>{p.mine ? 'Delete' : 'Report'}</button>
      </div>
      {reply === p.id && <form onSubmit={e => submit(e,p.id)}>
        <textarea autoFocus name="body" required aria-label="Reply" maxLength={700} placeholder="Reply under your name…" />
        <button disabled={busy} className="cp-primary">Send reply</button>
      </form>}
    </section>)}
  </>;
}

function Communities() {
  const { data, save, busy, fallback } = useResource('rooms');
  const [selected, select] = useState('');
  if (fallback) return fallback;
  const current = data.rooms.find(r => r.name === selected) || data.rooms.find(r => r.joined) || data.rooms[0];
  const { name, joined } = current;
  return <div className="cp-columns">
    <aside><h2>Colleges</h2>{data.rooms.map(r => <button key={r.name} aria-pressed={r.name === name} onClick={() => select(r.name)}>
      {r.name}<small>{r.count} {r.count === 1 ? 'member' : 'members'}{r.joined && ' · Joined'}</small>
    </button>)}</aside>
    <div>
      <div className="cp-row cp-title"><div className="cp-grow"><h2>{name}</h2><p>Any member can join. Only group members can read and post here.</p></div>
        <button className={joined ? '' : 'cp-primary'} disabled={busy} onClick={() => {
          if (!joined || confirm('Leave this group? Your posts will stay visible to members.')) {
            select(name);
            save('rooms', 'PUT', {room:name,join:!joined});
          }
        }}>{joined ? 'Leave group' : 'Join group'}</button>
      </div>
      {joined && <Feed key={name} room={name} />}
    </div>
  </div>;
}

export default function Campus() {
  const { pathname } = useLocation();
  const [path,,Icon,title,description] = tabs.find(t => t[0] === pathname.replace(/\/$/, '')) || tabs[0];
  return <div className="cp-page"><div className="cp-wrap">
    <header><div><small>NAVIGREAT &nbsp; / &nbsp; CAMPUS</small><h1>{title}</h1><p>{description}</p></div><div className="cp-orbit"><Icon size={48} strokeWidth={1.4} /></div></header>
    <nav aria-label="Campus">{tabs.map(([url,label,Symbol]) => <Link to={url} key={url} aria-current={url === path ? 'page' : undefined}><Symbol size={18} />{label}</Link>)}</nav>
    {!localStorage.getItem('token') ? <section><h2>Sign in to get started</h2><p>Profiles, questions and discussions are for signed-in members.</p>
      <Link className="cp-primary" to="/login" state={{from:path}}>Sign in <ArrowRight size={16} /></Link></section> :
      path === '/campus' ? <Communities /> : path === '/buddies' ? <Buddies /> : <Feed room="ask" />}
  </div></div>;
}
