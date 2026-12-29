import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function LiveSession() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const host = state?.role === 1;
  const meetingNumber = String(state?.meetingNumber ?? '').replace(/[\s-]/g, '');
  const valid = /^\d{9,11}$/.test(meetingNumber);

  useEffect(() => {
    sessionStorage.removeItem('currentSession');
    if (!valid && !host) navigate('/dashboard', { replace: true });
  }, [host, valid, navigate]);

  if (!valid && !host) return null;

  return (
    <section className="mx-auto w-full max-w-lg px-4 pb-20 pt-28">
      <div className="rounded-3xl border border-white/10 bg-[#141615] p-6 text-neutral-100 sm:p-8">
        <h1 className="text-2xl font-bold text-white">{host ? 'Start your Zoom session' : 'Join your Zoom session'}</h1>
        {host ? <p className="mt-3 text-neutral-300">Open your meetings in Zoom and start the scheduled meeting from your host account.</p> : <>
          <p className="mt-3 text-neutral-300">Open the meeting in Zoom. If Zoom asks, enter the passcode below.</p>
          <dl className="mt-4 grid gap-2 rounded-xl bg-white/5 p-4 text-sm">
            <div><dt className="text-neutral-400">Meeting ID</dt><dd className="font-mono">{meetingNumber}</dd></div>
            {state?.passWord && <div><dt className="text-neutral-400">Passcode</dt><dd className="break-all font-mono">{state.passWord}</dd></div>}
          </dl>
        </>}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a href={host ? 'https://zoom.us/meeting' : `https://zoom.us/j/${meetingNumber}`} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex min-h-11 items-center px-4">Open Zoom</a>
          <Link to="/dashboard" className="inline-flex min-h-11 items-center text-sm text-neutral-300">Back to dashboard</Link>
        </div>
      </div>
    </section>
  );
}
