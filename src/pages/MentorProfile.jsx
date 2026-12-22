import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    CheckCircle, Video, Share2, MessageSquare, Zap,
    Briefcase, Calendar, Clock, Radio, MapPin,
    ExternalLink, ArrowLeft, User as UserIcon, BookOpen
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';
import { useMentorTrial } from './useMentorTrial';
import CreditCheckout from '../components/CreditCheckout';

const getYouTubeID = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};

const MentorProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [mentor, setMentor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isLiveNow, setIsLiveNow] = useState(false);
    const [sessions, setSessions] = useState([]);
    const [lectures, setLectures] = useState([]);
    const { trial, retryTrial } = useMentorTrial(id);

    // --- 1. FETCH DATA (Mentor + Sessions) - SAFE MODE ---
    useEffect(() => {
        const fetchData = async () => {
            try {
                if (!id) return;

                // A. Fetch Mentor Profile
                const mRes = await fetch(`${API_BASE_URL}/mentors/${id}`);

                if (!mRes.ok) {
                    console.error("Mentor fetch failed with status:", mRes.status);
                    setLoading(false);
                    return;
                }

                const mData = await mRes.json();
                if (mData.success) setMentor(mData.mentor || mData.user);

                // B. Fetch Real Sessions
                try {
                    const sRes = await fetch(`${API_BASE_URL}/sessions/${id}`);
                    if (sRes.ok) {
                        const sData = await sRes.json();
                        if (sData.success && Array.isArray(sData.sessions)) {
                            const formattedSessions = sData.sessions.map(session => ({
                                ...session,
                                startTime: new Date(session.startTime),
                                endTime: new Date(session.endTime)
                            }));
                            setSessions(formattedSessions);
                        }
                    } else {
                        console.warn(`Sessions API endpoint not found (Status: ${sRes.status}). Showing empty schedule.`);
                        setSessions([]);
                    }

                    // C. Fetch Lectures
                    const lRes = await fetch(`${API_BASE_URL}/lectures/${id}`);
                    if (lRes.ok) {
                        const lData = await lRes.json();
                        if (lData.success) setLectures(lData.lectures || []);
                    }

                } catch (sessionErr) {
                    console.error("Error parsing session data:", sessionErr);
                    setSessions([]);
                }

            } catch (err) {
                console.error("Global Fetch Error:", err);
                toast.error("Failed to load profile data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    // --- 2. Live Check ---
    useEffect(() => {
        const checkLiveStatus = () => {
            if (sessions.length === 0) return;
            const now = new Date();
            const foundLiveSession = sessions.find(session => {
                const start = new Date(session.startTime);
                const end = new Date(session.endTime);
                const startBuffer = 15 * 60 * 1000; // Allow joining 15 mins early
                const endBuffer = 60 * 60 * 1000; // Allow joining up to 60 mins late (overrun)
                const bufferStart = new Date(start.getTime() - startBuffer);
                const bufferEnd = new Date(end.getTime() + endBuffer);
                return now >= bufferStart && now <= bufferEnd;
            });
            setIsLiveNow(!!foundLiveSession);
        };
        checkLiveStatus();
        const intervalId = setInterval(checkLiveStatus, 1000);
        return () => clearInterval(intervalId);
    }, [sessions]);

    useEffect(() => {
        if (isLiveNow) {
            toast.success("🔴 Class is LIVE! Join now.", { id: 'live-toast' });
        }
    }, [isLiveNow]);


    // --- HANDLERS ---
    const handleJoinClass = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error("Please login to join the live class!");
            navigate('/login');
            return;
        }

        const loadingToast = toast.loading("Verifying session authorization...");
        try {
            const res = await fetch(`${API_BASE_URL}/sessions/join/${mentor._id || mentor.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            toast.dismiss(loadingToast);

            if (data.success && data.meetingId && data.passcode) {
                navigate('/session', {
                    state: {
                        meetingNumber: data.meetingId,
                        passWord: data.passcode,
                        mentorId: mentor._id || mentor.id
                    }
                });
                toast.success("Joining Live Class...");
            } else {
                toast.error(data.message || "Failed to retrieve meeting details.");
            }
        } catch (err) {
            toast.dismiss(loadingToast);
            console.error("Join Class Error:", err);
            toast.error("Network Error: Could not connect to join session.");
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#080808] pt-28 pb-20">
            <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-3 gap-8">
                {/* Left card skeleton */}
                <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-100 dark:border-slate-700/50 flex flex-col items-center">
                    <div className="w-32 h-32 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse mb-5" />
                    <div className="h-6 w-40 rounded bg-slate-200 dark:bg-slate-700 animate-pulse mb-3" />
                    <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-700 animate-pulse mb-8" />
                    <div className="h-12 w-full rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse mb-3" />
                    <div className="h-12 w-full rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
                </div>
                {/* Right content skeleton */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-100 dark:border-slate-700/50 space-y-3">
                        <div className="h-5 w-32 rounded bg-slate-200 dark:bg-slate-700 animate-pulse mb-2" />
                        <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-700 animate-pulse" />
                        <div className="h-3 w-4/5 rounded bg-slate-200 dark:bg-slate-700 animate-pulse" />
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-100 dark:border-slate-700/50 space-y-3">
                        <div className="h-5 w-40 rounded bg-slate-200 dark:bg-slate-700 animate-pulse mb-2" />
                        <div className="h-20 w-full rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
                    </div>
                </div>
            </div>
        </div>
    );
    if (!mentor) return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#080808] flex items-center justify-center p-6">
            <div className="text-center max-w-md">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <UserIcon size={40} className="text-slate-400" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Mentor not found</h2>
                <p className="text-slate-500 dark:text-slate-400 mb-8">This mentor may have removed their profile, or the link isn&apos;t quite right.</p>
                <div className="flex gap-3 justify-center">
                    <button onClick={() => navigate('/mentors')} className="btn-primary px-6 py-3 rounded-xl">Browse mentors</button>
                    <button onClick={() => navigate(-1)} className="btn-secondary px-6 py-3 rounded-xl"><ArrowLeft size={16} /> Go back</button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="bg-slate-50 dark:bg-[#080808] min-h-screen relative font-sans transition-colors duration-300">

            {/* Header / Cover */}
            <div className="h-96 relative bg-mesh-light dark:bg-mesh-hero noise-overlay overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-50/40 to-transparent dark:from-[#080808] dark:via-[#080808]/40"></div>

                <div className="absolute top-8 left-8 z-30">
                    <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-700 dark:text-white/80 hover:text-teal-600 dark:hover:text-white transition font-semibold bg-white/40 dark:bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/20 shadow-sm">
                        <ArrowLeft size={18} /> {mentor?.role === 'mentor' ? 'Back to Mentors' : 'Back'}
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-40 relative z-10 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* === LEFT SIDEBAR === */}
                    <div className="lg:col-span-4 flex flex-col">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="bg-white dark:bg-[#111111] rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-black/60 p-6 border border-slate-150/80 dark:border-slate-800/80 relative overflow-hidden"
                        >
                            {/* LIVE Indicator */}
                            {isLiveNow && (
                                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-500 to-pink-500 animate-pulse"></div>
                            )}

                            <div className="flex flex-col items-center text-center">
                                {/* Image Ring */}
                                <div className="relative w-40 h-40 mb-5 z-20 cursor-pointer" onClick={isLiveNow ? handleJoinClass : null}>
                                    <div className={`p-1.5 rounded-full h-full w-full bg-white dark:bg-[#111111] ${isLiveNow ? 'ring-4 ring-red-500 ring-offset-4 ring-offset-white dark:ring-offset-[#111111] animate-pulse' : 'ring-1 ring-slate-100 dark:ring-slate-800 shadow-lg'}`}>
                                        <img
                                            src={mentor.image || `https://api.dicebear.com/7.x/initials/svg?seed=${mentor.username}&size=512`}
                                            alt={mentor.username}
                                            className="w-full h-full rounded-full object-cover"
                                        />
                                    </div>
                                    {isLiveNow ? (
                                        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-bold border-4 border-white dark:border-[#111111] tracking-widest shadow-lg animate-bounce uppercase">LIVE NOW</div>
                                    ) : (
                                        <div className="absolute bottom-2 right-2 bg-teal-500 text-white p-1.5 rounded-full border-4 border-white dark:border-[#111111] shadow-md"><CheckCircle size={16} fill="currentColor" /></div>
                                    )}
                                </div>

                                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white capitalize mb-2">{mentor.username}</h1>

                                <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                                    <span className="px-3 py-1 rounded-full bg-teal-50/80 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 text-xs font-bold border border-teal-100/80 dark:border-teal-900/30 flex items-center gap-1 capitalize">
                                        <Briefcase size={12} /> {mentor.role || "Mentor"}
                                    </span>
                                    {mentor.college && (
                                        <span className="px-3 py-1 rounded-full bg-cyan-50/80 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-300 text-xs font-bold border border-cyan-100/80 dark:border-cyan-900/30 flex items-center gap-1">
                                            <MapPin size={12} /> {mentor.college?.split(',')[0]}
                                        </span>
                                    )}
                                    {mentor.branch && (
                                        <span className="px-3 py-1 rounded-full bg-amber-50/80 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 text-xs font-bold border border-amber-100/80 dark:border-amber-900/30 flex items-center gap-1">
                                            <BookOpen size={12} /> {mentor.branch}
                                        </span>
                                    )}
                                </div>

                                <div className="w-full space-y-3">
                                    {isLiveNow ? (
                                        <button onClick={handleJoinClass} className="w-full bg-red-600 text-white py-4 rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-200 flex items-center justify-center gap-2 animate-pulse relative overflow-hidden group">
                                            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                                            <Radio size={20} className="animate-ping absolute inline-flex opacity-75" />
                                            <Radio size={20} className="relative inline-flex" /> JOIN LIVE CLASS
                                        </button>
                                    ) : (
                                        <>
                                            {/* Show Next Session Info if available - Only for Mentors */}
                                            {mentor.role === 'mentor' && sessions.filter(s => new Date(s.startTime) > new Date()).sort((a, b) => new Date(a.startTime) - new Date(b.startTime))[0] && (
                                                <div className="w-full bg-slate-50 dark:bg-[#181818] border border-slate-200 dark:border-slate-800 p-4 rounded-xl flex flex-col items-center justify-center gap-1 mb-2">
                                                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                                                        <Calendar size={12} /> Next Session
                                                    </div>
                                                    <div className="text-xl font-bold text-slate-800 dark:text-slate-100">
                                                        {new Date(sessions.filter(s => new Date(s.startTime) > new Date()).sort((a, b) => new Date(a.startTime) - new Date(b.startTime))[0].startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                    <div className="text-sm font-medium text-teal-600 dark:text-teal-400">
                                                        {new Date(sessions.filter(s => new Date(s.startTime) > new Date()).sort((a, b) => new Date(a.startTime) - new Date(b.startTime))[0].startTime).toLocaleDateString([], { month: 'long', day: 'numeric', weekday: 'short' })}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}
                                    <button onClick={() => navigate(`/chat/${mentor._id}`)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 py-3.5 rounded-xl font-bold hover:border-teal-500 dark:hover:border-teal-500 hover:text-teal-600 dark:hover:text-teal-400 transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-center gap-2 shadow-sm">
                                        <MessageSquare size={18} /> Chat with Mentor
                                    </button>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">
                                        {trial?.limited
                                            ? trial.remaining === 0
                                                ? trial.paidRemaining > 0
                                                    ? `${trial.paidRemaining} mentor message credits left`
                                                    : 'Message allowance used up. You can still read your conversation.'
                                                : `${trial.remaining} of 3 free mentor messages left · Up to ${trial.wordLimit} words each`
                                            : 'Sign in for 3 free mentor messages across all mentors · Up to 200 words each'}
                                    </p>
                                    {trial?.limited && !trial.remaining && !trial.paidRemaining && trial.checkoutAvailable && (
                                        <CreditCheckout feature="mentor-message" onPaid={retryTrial} />
                                    )}
                                    <button onClick={() => {
                                        navigator.clipboard.writeText(window.location.href);
                                        toast.success("Profile link copied to clipboard!");
                                    }} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 py-3.5 rounded-xl font-bold hover:border-cyan-500 dark:hover:border-cyan-500 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-center gap-2 shadow-sm">
                                        <Share2 size={18} /> Share Profile
                                    </button>
                                </div>
                            </div>
                        </motion.div>

                        {/* Quick Stats - Only for Mentors */}
                        {mentor.role === 'mentor' && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2, duration: 0.5 }}
                                className="mt-6 grid grid-cols-2 gap-4"
                            >
                                <div className="bg-white dark:bg-[#111111] p-4 rounded-2xl border border-slate-150/80 dark:border-slate-800/80 shadow-sm text-center flex flex-col justify-center items-center">
                                    <div className="text-2xl font-extrabold text-teal-600 dark:text-teal-400">{lectures.length}</div>
                                    <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1">Lectures</div>
                                </div>
                                <div className="bg-white dark:bg-[#111111] p-4 rounded-2xl border border-slate-150/80 dark:border-slate-800/80 shadow-sm text-center flex flex-col justify-center items-center">
                                    <div className="text-2xl font-extrabold text-cyan-600 dark:text-cyan-400">4.9</div>
                                    <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1">Rating</div>
                                </div>
                            </motion.div>
                        )}
                    </div>

                    {/* === RIGHT CONTENT === */}
                    <div className="lg:col-span-8">
                        {/* Live Banner Mobile */}
                        {isLiveNow && (
                            <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl p-1 mb-6 shadow-xl shadow-red-200 animate-in slide-in-from-top-4 duration-500 lg:hidden">
                                <div className="bg-white dark:bg-[#181818] rounded-xl p-4 flex flex-row items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-red-50 dark:bg-red-900/30 p-2.5 rounded-full text-red-600 dark:text-red-400 animate-pulse"><Video size={20} /></div>
                                        <div><h3 className="font-bold text-gray-900 dark:text-white text-sm">Live Session Active!</h3></div>
                                    </div>
                                    <button onClick={handleJoinClass} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md">Join</button>
                                </div>
                            </div>
                        )}

                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                            className="bg-white dark:bg-[#111111] rounded-3xl shadow-sm border border-slate-150/80 dark:border-slate-800/80 overflow-hidden min-h-[600px]"
                        >
                            <div className="p-8">
                                <div className="flex flex-col space-y-8">

                                    {/* About Section */}
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                            <div className="p-2 bg-teal-50 dark:bg-teal-900/20 rounded-lg text-teal-600 dark:text-teal-400"><UserIcon size={20} /></div>
                                            About Me
                                        </h3>
                                        <div className="bg-slate-50/50 dark:bg-[#181818]/30 p-6 rounded-2xl border border-slate-150/80 dark:border-slate-800/80">
                                            <p className="text-slate-600 dark:text-slate-300 leading-8 text-lg whitespace-pre-wrap font-medium">
                                                {mentor.about || "No bio added yet."}
                                            </p>
                                        </div>
                                    </div>

                                    {/* What you'll get — only for mentors */}
                                    {mentor.role === 'mentor' && (
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                                <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-600 dark:text-amber-400"><Zap size={20} /></div>
                                                What you&apos;ll get
                                            </h3>
                                            <div className="grid sm:grid-cols-2 gap-4">
                                                {[
                                                    { icon: <Video size={18} />, title: 'A private 1-on-1 session', desc: 'Live video call, focused entirely on you.' },
                                                    { icon: <Zap size={18} />, title: 'A personalised action plan', desc: 'Concrete next steps for your goal.' },
                                                    { icon: <MessageSquare size={18} />, title: 'Ask anything', desc: 'Placements, GATE, internships, higher studies.' },
                                                    { icon: <CheckCircle size={18} />, title: 'Plan a session', desc: 'Discuss availability directly with your mentor.' },
                                                ].map((item, i) => (
                                                    <div key={i} className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50/50 dark:bg-[#181818]/30 border border-slate-150/80 dark:border-slate-800/80">
                                                        <div className="mt-0.5 p-2 rounded-lg bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex-shrink-0">{item.icon}</div>
                                                        <div>
                                                            <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">{item.title}</p>
                                                            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 leading-relaxed">{item.desc}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Schedule Section */}
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                            <div className="p-2 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg text-cyan-600 dark:text-cyan-400"><Calendar size={20} /></div>
                                            Upcoming Schedule
                                        </h3>

                                        <div className="relative">
                                            {/* Timeline Line */}
                                            <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-slate-150 dark:bg-slate-800"></div>

                                            {sessions.filter(s => new Date(s.endTime) > new Date()).length === 0 ? (
                                                <div className="text-center py-12 px-6 bg-slate-50 dark:bg-[#181818]/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                                                    <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#111111] border border-slate-150 dark:border-slate-800 flex items-center justify-center mx-auto mb-4 text-cyan-500">
                                                        <Calendar size={26} />
                                                    </div>
                                                    <p className="text-slate-600 dark:text-slate-300 font-bold mb-1">No public sessions scheduled</p>
                                                    <p className="text-slate-400 dark:text-slate-500 text-sm mb-5 max-w-xs mx-auto">Message your mentor to ask about upcoming sessions.</p>
                                                    {mentor.role === 'mentor' && !isLiveNow && (
                                                        <button onClick={() => navigate(`/chat/${mentor._id}`)} className="btn-primary px-6 py-3 rounded-xl text-sm">
                                                            <MessageSquare size={16} /> Ask about a session
                                                        </button>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="space-y-4">
                                                    {sessions.filter(s => new Date(s.endTime) > new Date()).map((session) => {
                                                        const now = new Date();
                                                        const start = new Date(session.startTime);
                                                        const end = new Date(session.endTime);
                                                        const timeString = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                                        const dateString = start.toLocaleDateString([], { month: 'short', day: 'numeric' });

                                                        const startBuffer = 5 * 60 * 1000;
                                                        const endBuffer = 10 * 60 * 1000;
                                                        const isSessionLive = now >= new Date(start.getTime() - startBuffer) && now <= new Date(end.getTime() + endBuffer);

                                                        return (
                                                            <div key={session._id || session.id} className={`relative pl-12 transition-all hover:pl-14 duration-300 group`}>
                                                                {/* Timeline Dot */}
                                                                <div className={`absolute left-[11px] top-6 w-3 h-3 rounded-full border-2 border-white dark:border-[#111111] shadow-sm z-10 ${isSessionLive ? 'bg-red-500 animate-pulse ring-4 ring-red-100 dark:ring-red-950' : 'bg-teal-500 dark:bg-teal-400'}`}></div>

                                                                <div className={`bg-white dark:bg-[#181818]/40 p-5 rounded-2xl border ${isSessionLive ? 'border-red-200 dark:border-red-900/50 shadow-red-100 dark:shadow-red-900/20 ring-1 ring-red-100 dark:ring-red-900/30' : 'border-slate-150/80 dark:border-slate-800/85 hover:border-teal-300 dark:hover:border-teal-800'} shadow-sm transition-all group-hover:shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
                                                                    <div>
                                                                        <h4 className="font-bold text-slate-800 dark:text-[#e2e8f0] text-lg mb-1">{session.title}</h4>
                                                                        <div className="flex items-center gap-3 text-sm">
                                                                            <span className={`font-bold ${isSessionLive ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-[#8696a0]'}`}>
                                                                                {isSessionLive ? '🔴 HAPPENING NOW' : dateString}
                                                                            </span>
                                                                            {!isSessionLive && <span className="w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full"></span>}
                                                                            {!isSessionLive && <span className="text-slate-400 dark:text-slate-500 font-medium">{timeString}</span>}
                                                                        </div>
                                                                    </div>
                                                                    {isSessionLive && (
                                                                        <button onClick={handleJoinClass} className="bg-red-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition whitespace-nowrap">
                                                                            Join Now
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Lectures Section */}
                                    {lectures.length > 0 && (
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                                <div className="p-2 bg-orange-50 dark:bg-orange-900/30 rounded-lg text-orange-600 dark:text-orange-400"><Video size={20} /></div>
                                                Recorded Sessions
                                            </h3>
                                            <div className="grid md:grid-cols-2 gap-6">
                                                {lectures.map((lecture) => {
                                                    const videoId = getYouTubeID(lecture.url);
                                                    return (
                                                        <div key={lecture._id} className="bg-white dark:bg-[#181818]/40 rounded-2xl shadow-sm border border-slate-150/80 dark:border-slate-800/80 overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                                            {videoId ? (
                                                                <div className="relative aspect-video bg-black/5 group-hover:bg-black/0 transition">
                                                                    <iframe
                                                                        width="100%"
                                                                        height="100%"
                                                                        src={`https://www.youtube.com/embed/${videoId}`}
                                                                        title={lecture.title}
                                                                        frameBorder="0"
                                                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                                        allowFullScreen
                                                                        className="absolute inset-0 pointer-events-none group-hover:pointer-events-auto"
                                                                    ></iframe>
                                                                </div>
                                                            ) : (
                                                                <div className="h-40 bg-slate-50 dark:bg-[#181818]/20 flex items-center justify-center text-slate-400 font-medium">
                                                                    Video Unavailable
                                                                </div>
                                                            )}
                                                            <div className="p-4">
                                                                <h4 className="font-bold text-slate-800 dark:text-[#e2e8f0] leading-snug line-clamp-2 mb-3 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition">{lecture.title}</h4>
                                                                <a href={lecture.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 uppercase tracking-wide transition">
                                                                    <ExternalLink size={12} /> Watch on YouTube
                                                                </a>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MentorProfile;
