import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, Video } from 'lucide-react';
import { API_BASE_URL } from '../config';

const formatIST = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Kolkata',
});

export default function ZoomEventPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [registered, setRegistered] = useState(null);
  const [canRegister, setCanRegister] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [refresh, setRefresh] = useState(0);
  const token = typeof window === 'undefined' ? null : localStorage.getItem('token');
  const endpoint = `${API_BASE_URL}/sessions/event/${encodeURIComponent(id)}`;

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    async function load() {
      try {
        const response = await fetch(endpoint, options);
        const data = await response.json();
        if (!response.ok) throw Error(data.message || 'Could not load this event.');
        if (!controller.signal.aborted) {
          setEvent(data);
          setLoadError('');
          setNow(Date.now());
        }
      } catch (err) {
        if (!controller.signal.aborted) setLoadError(err.message || 'Could not load this event.');
      }
    }
    load();
    const poll = setInterval(load, 15000);
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => { controller.abort(); clearInterval(poll); clearInterval(clock); };
  }, [endpoint, refresh]);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    fetch(`${endpoint}/registration`, {
      headers: { Authorization: `Bearer ${token}` }, signal: controller.signal,
    }).then(async response => {
      if (!response.ok) throw Error('Could not check your registration.');
      const data = await response.json();
      if (!controller.signal.aborted) {
        setRegistered(data.registered);
        setCanRegister(data.canRegister);
      }
    }).catch(err => {
      if (!controller.signal.aborted) setError(err.message);
    });
    return () => controller.abort();
  }, [endpoint, token, refresh]);

  async function act(action) {
    setError('');
    setBusy(true);
    try {
      const joining = action === 'join';
      const response = await fetch(`${endpoint}/${joining ? 'join' : 'registration'}`, {
        method: joining ? 'GET' : action,
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw Error(data.message || 'Please sign in again and retry.');
      if (joining) {
        const zoom = new URL(data.meetingLink);
        if (zoom.protocol !== 'https:' || !/(^|\.)zoom\.(us|com)$/i.test(zoom.hostname)) {
          throw Error('The Zoom invitation is unavailable.');
        }
        window.location.assign(zoom.href);
        return;
      }
      setEvent(previous => ({ ...previous, ...data }));
      setRegistered(data.registered);
      setRefresh(n => n + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const scheduled = event?.status === 'scheduled';
  const beforeStart = now < Date.parse(event?.startTime);
  const joinOpen = scheduled && now >= Date.parse(event.joinOpensAt) && now < Date.parse(event.endTime);
  const full = event && event.confirmed >= event.capacity;
  const ended = event && now >= Date.parse(event.endTime);
  const signIn = `/login?next=${encodeURIComponent(`/events/${id}`)}`;

  return (
    <section className="mx-auto w-full max-w-2xl px-4 pb-20 pt-28 sm:px-6">
      <article className="rounded-3xl border border-white/10 bg-[#141615] p-6 text-neutral-100 sm:p-9">
        {!event ? (
          <>
            <p role={loadError ? 'alert' : 'status'}>{loadError || 'Loading event…'}</p>
            {loadError && <button type="button" className="btn-primary mt-4 px-4 py-2" onClick={() => setRefresh(n => n + 1)}>Retry</button>}
          </>
        ) : (
          <>
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-teal-300"><Video size={18} aria-hidden="true" /> Live Zoom session</p>
            <h1 className="break-words text-3xl font-extrabold leading-tight text-white sm:text-4xl">{event.title}</h1>
            {event.mentorName && <p className="mt-2 text-neutral-300">Hosted by {event.mentorName}</p>}
            <p className="mt-5 flex items-start gap-2 text-neutral-200">
              <CalendarDays size={19} className="mt-0.5 shrink-0 text-teal-300" aria-hidden="true" />
              <span><time dateTime={event.startTime}>{formatIST.format(new Date(event.startTime))}</time> IST
                {' · '}{Math.round((Date.parse(event.endTime) - Date.parse(event.startTime)) / 60000)} min</span>
            </p>
            <div className="mt-6 rounded-2xl border border-teal-300/20 bg-teal-300/5 p-4">
              <p role="status" className="font-semibold text-teal-100">{event.confirmed} / {event.capacity} seats reserved</p>
              <progress aria-label="Seats reserved" value={event.confirmed} max={event.capacity} className="mt-2 h-2 w-full accent-teal-400" />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {!scheduled || ended ? (
                <p role="status">{event.status === 'cancelled' ? 'This event was cancelled.' : 'This event has ended.'}</p>
              ) : registered ? (
                <>
                  {joinOpen
                    ? <button type="button" className="btn-primary min-h-11 px-4 disabled:opacity-60" disabled={busy} onClick={() => act('join')}>Join on Zoom</button>
                    : <p role="status" className="text-teal-200">Seat confirmed. Join opens 10 minutes before the start.</p>}
                  {beforeStart && <button type="button" onClick={() => act('DELETE')} disabled={busy} className="min-h-11 rounded-xl border border-white/20 px-4 text-sm">Release seat</button>}
                </>
              ) : beforeStart && !full ? (
                !token ? <Link to={signIn} className="btn-primary inline-flex min-h-11 items-center px-4">Sign in to reserve</Link>
                  : registered === null ? (error ? <button type="button" className="btn-primary min-h-11 px-4" onClick={() => { setError(''); setRefresh(n => n + 1); }}>Retry seat check</button> : <p role="status">Checking your seat…</p>)
                  : canRegister ? <button type="button" className="btn-primary min-h-11 px-4 disabled:opacity-60" disabled={busy} onClick={() => act('PUT')}>Reserve a seat</button>
                  : <p>Use a student account to reserve a seat.</p>
              ) : <p role="status">{beforeStart ? 'All seats are reserved.' : 'Registration has closed.'}</p>}
            </div>
            {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
            {loadError && <p role="status" className="mt-4 text-sm text-neutral-300">Could not refresh seat availability.</p>}
          </>
        )}
      </article>
    </section>
  );
}
