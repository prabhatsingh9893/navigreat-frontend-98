import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, CircleCheck,
    Clock3, GraduationCap, Linkedin, MessageCircle, Radio, Share2, Video,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';
import { getMentorHeadline, getMentorLinkedInUrl } from '../mentorDirectory';
import CreditCheckout from '../components/CreditCheckout';
import { useMentorTrial } from './useMentorTrial';
import './MentorProfile.css';

const EMPTY_SESSIONS = [];
const detailedHeadlines = new Set([
    '693a9122b6c23dd573da11ac', '6957a958999f7da14b09f7a9',
    '6a2408414ffbecfe21546aa0', '6a3c1a264ffbecfe21547199',
]);

function getYouTubeId(raw) {
    try {
        const url = new URL(raw);
        if (url.protocol !== 'https:') return null;
        const [section, slug] = url.pathname.split('/').filter(Boolean);
        const id = url.hostname === 'youtu.be' ? section
            : ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)
                ? (['embed', 'shorts', 'live'].includes(section) ? slug : url.searchParams.get('v'))
                : null;
        return /^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : null;
    } catch {
        return null;
    }
}

async function readProfileData(path, signal) {
    const response = await fetch(`${API_BASE_URL}${path}`, { signal });
    if (!response.ok) throw new Error('Profile request failed');
    const data = await response.json();
    if (!data.success) throw new Error('Profile data unavailable');
    return data;
}

function PanelHeading({ icon: Icon, children }) {
    return <h2 className="mentor-profile__section-title"><span><Icon size={19} aria-hidden="true" /></span>{children}</h2>;
}

export default function MentorProfile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const [clock, setClock] = useState(Date.now);
    const [failedPhoto, setFailedPhoto] = useState(null);
    const [playingVideo, setPlayingVideo] = useState(null);
    const [joining, setJoining] = useState(false);
    const { trial, retryTrial } = useMentorTrial(id);

    useEffect(() => {
        const controller = new AbortController();
        const path = encodeURIComponent(id);
        const read = route => readProfileData(route, controller.signal);
        read(`/mentors/${path}`).then(({ mentor, user }) => {
            if (!controller.signal.aborted) setProfile(previous => ({
                ...(previous?.id === id && previous.attempt === attempt ? previous : { id, attempt }),
                mentor: mentor || user,
                failed: !mentor && !user,
            }));
        }).catch(() => {
            if (!controller.signal.aborted) setProfile({ id, attempt, failed: true });
        });
        read(`/sessions/${path}`).then(({ sessions }) => {
            if (!controller.signal.aborted) setProfile(previous => ({
                ...(previous?.id === id && previous.attempt === attempt ? previous : { id, attempt }),
                sessions: Array.isArray(sessions) ? sessions : [],
            }));
        }).catch(() => {
            if (!controller.signal.aborted) setProfile(previous => ({
                ...(previous?.id === id && previous.attempt === attempt ? previous : { id, attempt }),
                scheduleUnavailable: true,
            }));
        });
        read(`/lectures/${path}`).then(({ lectures }) => {
            if (!controller.signal.aborted) setProfile(previous => ({
                ...(previous?.id === id && previous.attempt === attempt ? previous : { id, attempt }),
                lectures: Array.isArray(lectures) ? lectures : [],
            }));
        }).catch(() => {});
        return () => controller.abort();
    }, [id, attempt]);

    const data = profile?.id === id && profile.attempt === attempt ? profile : null;
    const mentor = data?.mentor;
    const sessions = data?.sessions || EMPTY_SESSIONS;

    useEffect(() => {
        if (!sessions.length) return;
        const timer = setInterval(() => setClock(Date.now()), 15000);
        return () => clearInterval(timer);
    }, [sessions]);

    const now = Math.max(clock, Date.now());
    const upcoming = sessions
        .map(session => ({ ...session, start: new Date(session.startTime), end: new Date(session.endTime) }))
        .filter(session => Number.isFinite(+session.start) && +session.end > now && !['cancelled', 'completed'].includes(session.status))
        .sort((a, b) => +a.start - +b.start);
    const joinable = upcoming.find(session => !session.capacity && +session.start - 10 * 60 * 1000 <= now);
    const listedSessions = upcoming;

    async function joinClass() {
        if (joining) return;
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        setJoining(true);
        try {
            const response = await fetch(`${API_BASE_URL}/sessions/join/${encodeURIComponent(id)}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const result = await response.json();
            if (!response.ok || !result.success || !result.meetingId || !result.passcode) {
                toast.error(result.message || 'This session is unavailable right now.');
                return;
            }
            navigate('/session', { state: { meetingNumber: result.meetingId, passWord: result.passcode, mentorId: id } });
        } catch {
            toast.error('Could not join the session. Try again.');
        } finally {
            setJoining(false);
        }
    }

    async function copyProfile() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            toast.success('Profile link copied');
        } catch {
            toast.error('Could not copy the link. You can copy it from the address bar.');
        }
    }

    if (!mentor) return (
        <div className="mentor-profile">
            <div className="mentor-profile__wrap">
                <Link className="mentor-profile__back" to="/mentors"><ArrowLeft size={16} /> All mentors</Link>
                <section className="mentor-profile__panel mentor-profile__placeholder" role={data?.failed ? 'alert' : 'status'}>
                    {data?.failed ? <><h1>Profile unavailable</h1><p>Try loading this mentor profile again.</p>
                        <button className="mentor-profile__secondary" onClick={() => setAttempt(value => value + 1)}>Try again</button></>
                        : <p>Loading mentor profile…</p>}
                </section>
            </div>
        </div>
    );

    const name = mentor.username || 'Mentor';
    const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('');
    const mentorId = mentor._id || mentor.id || id;
    const chatUrl = `/chat/${encodeURIComponent(mentorId)}`;
    const isMentor = mentor.role === 'mentor';
    const headline = isMentor && detailedHeadlines.has(mentor._id) ? getMentorHeadline(mentor._id) : null;
    const linkedinUrl = isMentor ? getMentorLinkedInUrl(mentor) : '';
    const recordings = (data?.lectures || []).flatMap(lecture => {
        const video = getYouTubeId(lecture.url);
        return video ? [{ id: video, title: lecture.title || 'Recorded session' }] : [];
    });
    const rating = typeof mentor.averageRating === 'number' && mentor.averageRating > 0 ? mentor.averageRating.toFixed(1) : null;

    return (
        <div className="mentor-profile">
            <div className="mentor-profile__wrap">
                <Link className="mentor-profile__back" to="/mentors"><ArrowLeft size={16} aria-hidden="true" /> All mentors</Link>
                <header className="mentor-profile__hero">
                    <div className="mentor-profile__avatar">
                        {mentor.image && failedPhoto !== mentor.image
                            ? <img src={mentor.image} alt={name} onError={() => setFailedPhoto(mentor.image)} />
                            : <span aria-hidden="true">{initials}</span>}
                    </div>
                    <div className="mentor-profile__identity">
                        {isMentor && <p className="mentor-profile__eyebrow">NaviGreat mentor</p>}
                        <h1>{name}</h1>
                        {mentor.college && <p className="mentor-profile__college"><GraduationCap size={19} aria-hidden="true" />{mentor.college}</p>}
                        {headline && <p className="mentor-profile__headline">{headline}</p>}
                        <div className="mentor-profile__tags">
                            {mentor.branch && <span><BookOpen size={14} aria-hidden="true" />{mentor.branch}</span>}
                            {mentor.isVerified && isMentor && <span><CircleCheck size={14} aria-hidden="true" />Verified mentor</span>}
                            {rating && <span aria-label={`Rating ${rating} out of five`}>★ {rating}</span>}
                        </div>
                        {linkedinUrl && (
                            <a className="mentor-profile__linkedin" href={linkedinUrl} target="_blank" rel="noopener noreferrer"
                                aria-label={`View ${name}'s LinkedIn profile (opens in a new tab)`}>
                                <Linkedin size={16} aria-hidden="true" /> LinkedIn profile <ArrowUpRight size={15} aria-hidden="true" />
                            </a>
                        )}
                    </div>
                    <button type="button" className="mentor-profile__share" aria-label="Copy profile link" onClick={copyProfile}><Share2 size={17} aria-hidden="true" /><span>Share</span></button>
                </header>

                <div className="mentor-profile__grid">
                    <aside className="mentor-profile__panel mentor-profile__connect" aria-label="Contact mentor">
                        <PanelHeading icon={MessageCircle}>Connect with {name.split(' ')[0]}</PanelHeading>
                        {isMentor && <p>Share your goal and a specific question to start the conversation.</p>}
                        {joinable && <button type="button" className="mentor-profile__primary mentor-profile__live" disabled={joining} onClick={joinClass}>
                            <Radio size={17} aria-hidden="true" />{joining ? 'Joining…' : 'Join live session'}<ArrowRight size={16} aria-hidden="true" />
                        </button>}
                        <Link className={joinable ? 'mentor-profile__secondary' : 'mentor-profile__primary'} to={chatUrl}>
                            <MessageCircle size={17} aria-hidden="true" />{trial?.limited && !trial.remaining && !trial.paidRemaining ? 'Open conversation' : isMentor ? 'Chat with mentor' : 'Open chat'}<ArrowRight size={16} aria-hidden="true" />
                        </Link>
                        {isMentor && <div className="mentor-profile__allowance">
                            {trial?.failed ? <><p>Could not load message allowance.</p><button className="mentor-profile__inline" onClick={retryTrial}>Retry</button></>
                                : trial?.limited ? <>
                                    <p role="status"><strong>{trial.remaining > 0 ? `${trial.remaining} of 3 free mentor messages left`
                                        : trial.paidRemaining > 0 ? `${trial.paidRemaining} mentor message credits left`
                                            : 'Message allowance used up'}</strong></p>
                                    {trial.remaining > 0 && <div className="mentor-profile__meter" aria-hidden="true">
                                        {[1, 2, 3].map(number => <span key={number} data-available={number <= trial.remaining} />)}
                                    </div>}
                                    <p>{trial.remaining > 0 || trial.paidRemaining > 0 ? `Up to ${trial.wordLimit} words per message` : 'You can still read your conversation.'}</p>
                                    {!trial.remaining && !trial.paidRemaining && trial.checkoutAvailable && <CreditCheckout feature="mentor-message" onPaid={retryTrial} />}
                                </> : <p role="status">Checking message allowance…</p>}
                        </div>}
                    </aside>

                    <div className="mentor-profile__content">
                        <section className="mentor-profile__panel">
                            <PanelHeading icon={GraduationCap}>About {name.split(' ')[0]}</PanelHeading>
                            <p className="mentor-profile__bio">{mentor.about?.trim() || 'This profile does not have a bio yet.'}</p>
                            {isMentor && <div className="mentor-profile__starter">
                                <Check size={18} aria-hidden="true" />
                                <div><strong>Start with one question</strong><p>Ask about choosing a branch, preparing for interviews, or finding internships.</p></div>
                            </div>}
                        </section>
                        <section className="mentor-profile__panel">
                            <PanelHeading icon={CalendarDays}>Upcoming sessions</PanelHeading>
                            {listedSessions.length ? <ul className="mentor-profile__sessions">
                                {listedSessions.map(session => (
                                    <li key={session._id || session.id || `${+session.start}-${session.title}`}>
                                        <div className="mentor-profile__date"><span>{session.start.toLocaleDateString(undefined, { month: 'short' })}</span><strong>{session.start.getDate()}</strong></div>
                                        <div><strong>{session.title || 'Mentor session'}</strong><p><Clock3 size={14} aria-hidden="true" />
                                            <time dateTime={session.start.toISOString()}>{session.start.toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })}</time></p></div>
                                        {session.capacity ? <Link className="mentor-profile__inline" to={`/events/${session._id}`}>View event <ArrowUpRight size={14} aria-hidden="true" /></Link>
                                            : session === joinable && <button className="mentor-profile__inline" disabled={joining} onClick={joinClass}>Join session</button>}
                                    </li>
                                ))}
                            </ul> : <div className="mentor-profile__empty">
                                <CalendarDays size={20} aria-hidden="true" />
                                <div><strong>{data.scheduleUnavailable ? 'Schedule temporarily unavailable'
                                    : !data.sessions ? 'Checking schedule…' : 'No public sessions scheduled'}</strong>
                                    {data.sessions && isMentor && <p>Ask in chat if you want to discuss availability.</p>}</div>
                                {data.sessions && isMentor && <Link className="mentor-profile__inline" to={chatUrl}>Ask about a session <ArrowUpRight size={14} aria-hidden="true" /></Link>}
                            </div>}
                        </section>
                        {recordings.length > 0 && <section className="mentor-profile__panel">
                            <PanelHeading icon={Video}>Recorded sessions</PanelHeading>
                            <ul className="mentor-profile__recordings">
                                {recordings.map((recording, index) => <li key={`${recording.id}-${index}`}>
                                    <div>
                                        <button className="mentor-profile__inline" type="button" aria-expanded={playingVideo === recording.id}
                                            onClick={() => setPlayingVideo(playingVideo === recording.id ? null : recording.id)}>
                                            <Video size={18} aria-hidden="true" />{recording.title}
                                        </button>
                                        <a className="mentor-profile__inline" href={`https://www.youtube.com/watch?v=${recording.id}`} target="_blank" rel="noreferrer">
                                            YouTube <ArrowUpRight size={14} aria-hidden="true" />
                                        </a>
                                    </div>
                                    {playingVideo === recording.id && <iframe src={`https://www.youtube-nocookie.com/embed/${recording.id}`}
                                        title={recording.title} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
                                </li>)}
                            </ul>
                        </section>}
                    </div>
                </div>
            </div>
        </div>
    );
}
