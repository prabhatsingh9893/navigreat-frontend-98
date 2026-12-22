import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import CreditCheckout from '../components/CreditCheckout';

const endpoint = `${API_BASE_URL}/resume-reports`;

export default function ResumeReportTrial({ role, skills, gaps, openings }) {
    const token = localStorage.getItem('token');
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [selected, setSelected] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const inFlight = useRef(false);
    const pending = useRef(null);
    const available = (data?.remaining || 0) + (data?.paidRemaining || 0);

    useEffect(() => {
        if (!token) return;
        const controller = new AbortController();
        fetch(endpoint, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal })
            .then(async response => {
                if (!response.ok) throw Error();
                setData(await response.json());
                setError('');
            }).catch(() => {
                if (!controller.signal.aborted) setError('Could not load saved reports or the trial balance.');
            });
        return () => controller.abort();
    }, [token, attempt]);

    async function generate() {
        if (inFlight.current || (!pending.current && (!available || !role || !skills.length))) return;
        inFlight.current = true;
        setBusy(true);
        setError('');
        pending.current ||= {
            requestId: crypto.randomUUID(),
            summary: {
                role, skills, gaps,
                openings: openings.slice(0, 5).map(item => ({
                    title: item.title, company: item.company, location: item.location,
                    hits: item.role.hits, gaps: item.role.gaps,
                })),
            },
        };
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(pending.current),
            });
            const result = await response.json();
            if (!response.ok) {
                if (response.status < 500) pending.current = null;
                if (result.code === 'TRIAL_EXHAUSTED') {
                    setData(previous => ({ ...previous, remaining: result.remaining, paidRemaining: result.paidRemaining }));
                    setAttempt(previous => previous + 1);
                }
                throw Error(result.message || 'Could not save your report.');
            }
            pending.current = null;
            setSelected(result.report.id);
            setData(previous => ({
                ...previous,
                remaining: result.remaining,
                paidRemaining: result.paidRemaining,
                reports: [...previous.reports.filter(report => report.id !== result.report.id), result.report],
            }));
        } catch (failure) {
            setError(pending.current ? 'Could not confirm your report. Retry the same request.' : failure.message);
        } finally {
            inFlight.current = false;
            setBusy(false);
        }
    }

    return <section className="nm-box" aria-labelledby="resume-report-heading">
        <h2 id="resume-report-heading">Detailed resume report</h2>
        <p>See skills, gaps to work on, and a snapshot of your current internship matches.</p>
        <p>Only the report summary is saved to your account.</p>
        {!token ? <Link className="nm-link" to="/login">Sign in for 3 free reports</Link> : <>
            <p role="status">{data ? `${data.remaining} of ${data.limit} free reports left` : 'Checking your report allowance…'}</p>
            {data?.paidRemaining > 0 && <p role="status">{data.paidRemaining} report credits left</p>}
            {error && <p role="alert">{error}</p>}
            {!data && error && <button type="button" onClick={() => setAttempt(value => value + 1)}>Retry loading reports</button>}
            {data && !available && !pending.current && <>
                <p>Report allowance used up. Saved reports stay available.</p>
                {data.checkoutAvailable && <CreditCheckout feature="resume-report" onPaid={() => setAttempt(value => value + 1)} />}
            </>}
            {(available > 0 || pending.current) && <>
                {!skills.length && !pending.current && <p>Upload a resume or enter skills above to start.</p>}
                <button type="button" disabled={busy || (!pending.current && (!skills.length || !role))} onClick={generate}>
                    {busy ? 'Saving report…' : pending.current ? 'Retry saving report' : 'Generate and save report'}
                </button>
            </>}
            {Boolean(data?.reports.length) && <div>
                <h3>Saved reports</h3>
                <ul>{data.reports.map(report => <li key={report.id}>
                    <button type="button" aria-expanded={selected === report.id}
                        onClick={() => setSelected(selected === report.id ? null : report.id)}>
                        {report.role} · {new Date(report.createdAt).toLocaleString()}
                    </button>
                    {selected === report.id && <div>
                        <p><strong>Skills identified</strong> · {report.skills.join(', ')}</p>
                        <p><strong>Skills to practise</strong> · {report.gaps.join(', ') || 'No gaps identified for this role.'}</p>
                        {report.gaps.length > 0 && <p>Next step · Build a small project using {report.gaps.slice(0, 2).join(' and ')} and describe your contribution on your resume.</p>}
                        <p><strong>Internship snapshot</strong></p>
                        {report.openings.length ? <ul>{report.openings.map((item, index) => <li key={index}>
                            <strong>{item.title}</strong> · {item.company} · {item.location}
                            {item.hits.length > 0 && <p>Matched skills · {item.hits.join(', ')}</p>}
                            {item.gaps.length > 0 && <p>Skills to check · {item.gaps.join(', ')}</p>}
                        </li>)}</ul> : <p>No matching openings were in the current search.</p>}
                    </div>}
                </li>)}</ul>
            </div>}
        </>}
    </section>;
}
