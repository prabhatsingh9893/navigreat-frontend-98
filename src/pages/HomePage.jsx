import React, { useEffect, useState } from 'react';
import {
  BookOpen, CheckCircle, ArrowRight, Sparkles, Users, Award, Star,
  Target, Zap, Shield, TrendingUp, MessageSquare, Calendar, GraduationCap,
  ChevronRight
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import FAQSection from '../components/FAQSection';
import { API_BASE_URL } from '../config';
import Avatar from '../components/Avatar';
import PageTransition from '../components/PageTransition';
import { FadeIn } from '../components/Animations';
import { useTheme } from '../context/ThemeContext';

import { intro, questions } from '../seo.js';

const steps = [
  {
    step: '01',
    icon: <GraduationCap size={28} />,
    title: 'Create Your Profile',
    desc: 'Sign up as a student in under 2 minutes. Tell us about your goals and the exam or career path you are targeting.',
    color: 'from-teal-500 to-teal-600',
    glow: 'shadow-teal-500/20',
  },
  {
    step: '02',
    icon: <Users size={28} />,
    title: 'Browse Top Mentors',
    desc: 'Filter mentors by IIT, NIT, branch, and expertise. Read reviews and view full profiles before you connect.',
    color: 'from-cyan-500 to-cyan-600',
    glow: 'shadow-cyan-500/20',
  },
  {
    step: '03',
    icon: <MessageSquare size={28} />,
    title: 'Book a Session',
    desc: 'Book a priority 1-on-1 session directly. Pay securely and get a confirmed calendar invite instantly.',
    color: 'from-sky-500 to-blue-600',
    glow: 'shadow-sky-500/20',
  },
  {
    step: '04',
    icon: <TrendingUp size={28} />,
    title: 'Achieve Your Goals',
    desc: 'Get personalised roadmaps, resume reviews, and insider tips. Track your progress toward your dream.',
    color: 'from-amber-400 to-amber-500',
    glow: 'shadow-amber-500/20',
  },
];

const features = [
  {
    icon: <Shield size={24} />,
    title: 'Verified Mentors',
    desc: 'Every mentor is manually verified. We confirm their college ID and academic credentials.',
    grad: 'from-teal-500 to-teal-600',
  },
  {
    icon: <Zap size={24} />,
    title: 'Instant Booking',
    desc: 'Book a session in seconds. No back-and-forth emails. Get confirmed slots instantly.',
    grad: 'from-amber-400 to-amber-500',
  },
  {
    icon: <Target size={24} />,
    title: 'Goal-Focused',
    desc: 'Mentors tailor every session to your specific exam, internship, or placement target.',
    grad: 'from-sky-500 to-cyan-600',
  },
  {
    icon: <Star size={24} />,
    title: 'Rated & Reviewed',
    desc: 'See real student reviews before booking. Transparent ratings keep quality high.',
    grad: 'from-amber-400 to-orange-500',
  },
  {
    icon: <Calendar size={24} />,
    title: 'Flexible Scheduling',
    desc: 'Mentors post their available slots. Book at a time that fits your study timetable.',
    grad: 'from-cyan-500 to-teal-600',
  },
  {
    icon: <MessageSquare size={24} />,
    title: 'Live Chat',
    desc: 'Reach out to mentors via our built-in chat before and after your session.',
    grad: 'from-teal-400 to-emerald-500',
  },
];

const institutions = [
  'IIT Delhi', 'IIT Bombay', 'IIT Madras', 'IIT Kanpur', 'IIT Kharagpur',
  'NIT Trichy', 'NIT Surathkal', 'BITS Pilani', 'IIIT Hyderabad', 'VIT Vellore',
  'DTU', 'MANIT Bhopal',
];

function HomePage() {
  const { theme } = useTheme();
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

  return (
    <PageTransition className="pt-0">
      <div className="font-sans bg-slate-50 dark:bg-[#080d14] min-h-screen overflow-x-hidden">

        {/* ====== 1. HERO SECTION ====== */}
        <section className="relative min-h-screen flex items-center overflow-hidden">
          {/* Mesh gradient background */}
          <div className="absolute inset-0 bg-mesh-light dark:bg-mesh-hero" />
          {/* Floating orbs */}
          <div className="absolute top-1/4 -left-32 w-96 h-96 bg-teal-300/40 dark:bg-teal-600/30 rounded-full blur-[100px] animate-float-slow" />
          <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-cyan-300/35 dark:bg-cyan-600/20 rounded-full blur-[100px] animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-300/25 dark:bg-sky-600/10 rounded-full blur-[120px]" />

          {/* Grid pattern overlay */}
          <div className="absolute inset-0 opacity-[0.15] dark:opacity-10"
            style={{
              backgroundImage: theme === 'dark'
                ? `linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
                   linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)`
                : `linear-gradient(rgba(99,102,241,0.07) 1px, transparent 1px),
                   linear-gradient(90deg, rgba(99,102,241,0.07) 1px, transparent 1px)`,
              backgroundSize: '60px 60px'
            }}
          />

          <div className="container mx-auto px-6 relative z-10 py-32">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              {/* Left content */}
              <div className="lg:w-1/2 text-center lg:text-left">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-50/80 dark:bg-white/10 backdrop-blur-md border border-teal-100 dark:border-white/20 text-teal-950 dark:text-white/90 text-sm font-semibold mb-8">
                    <Sparkles size={14} className="text-amber-500 dark:text-amber-400" />
                    <span>1:1 guidance from college seniors</span>
                    <div className="dot-glow ml-1" />
                  </div>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="text-5xl md:text-6xl xl:text-7xl font-extrabold text-slate-900 dark:text-white leading-[1.1] tracking-tight mb-6"
                >
                  <span className="text-gradient-blue">NaviGreat</span><br />Student mentorship
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="text-lg md:text-xl text-slate-600 dark:text-slate-300/90 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-10"
                >
                  {intro}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12"
                >
                  {currentUser ? (
                    <Link
                      to={currentUser.role === 'mentor' ? '/dashboard/mentor' : '/dashboard/student'}
                      className="shimmer-btn text-white px-8 py-4 rounded-2xl font-bold shadow-2xl shadow-teal-500/30 transition-all hover:-translate-y-1 flex items-center justify-center gap-2 group text-base"
                    >
                      Go to Workspace ({currentUser.role === 'mentor' ? 'Mentor' : 'Student'})
                      <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/login?role=student"
                        className="shimmer-btn text-white px-8 py-4 rounded-2xl font-bold shadow-2xl shadow-teal-500/30 transition-all hover:-translate-y-1 flex items-center justify-center gap-2 group text-base"
                      >
                        Login as Student
                        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                      </Link>
                      <Link
                        to="/login?role=mentor"
                        className="bg-slate-100 hover:bg-slate-200/80 dark:bg-white/10 backdrop-blur-md text-slate-800 dark:text-white border border-slate-200 dark:border-white/20 px-8 py-4 rounded-2xl font-bold transition-all hover:-translate-y-1 flex items-center justify-center gap-2 text-base"
                      >
                        Login as Mentor
                      </Link>
                    </>
                  )}
                </motion.div>


                <Link to="/mentors" className="font-semibold text-teal-700 dark:text-teal-300 hover:underline">Compare mentors and session fees →</Link>
              </div>

              {/* Right: Hero visual */}
              <motion.div
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="lg:w-1/2 relative hidden lg:flex justify-center"
              >
                <div className="relative">
                  {/* Soft brand glow behind */}
                  <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-teal-400/30 via-cyan-400/20 to-amber-300/20 blur-3xl" />
                  {/* Tilted gradient backdrop card for depth */}
                  <div className="absolute -right-5 -top-5 w-[420px] h-full rounded-[2rem] bg-gradient-to-br from-teal-500/20 to-cyan-500/20 rotate-3" />

                  {/* Main image in a brand gradient frame */}
                  <motion.div
                    animate={{ y: [0, -10, 0], rotate: ['-0.6deg', '0.6deg', '-0.6deg'] }}
                    transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
                    className="relative z-10 p-1.5 rounded-3xl bg-gradient-to-br from-teal-400 via-cyan-400 to-sky-400 shadow-2xl shadow-teal-500/25 dark:shadow-black/50"
                  >
                    <img
                      src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=560&q=80"
                      alt="A mentor guiding students"
                      className="rounded-[1.35rem] w-[420px] h-[440px] object-cover"
                    />
                  </motion.div>

                  {/* Floating card 1 */}
                  <motion.div
                    animate={{ y: [0, -12, 0] }}
                    transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                    className="absolute -left-14 top-12 bg-white/95 dark:bg-white/10 backdrop-blur-xl border border-slate-200/80 dark:border-white/20 p-4 rounded-2xl shadow-xl shadow-teal-900/8 dark:shadow-black/40 flex items-center gap-3 z-20"
                  >
                    <div className="bg-emerald-100/70 dark:bg-emerald-400/20 p-2.5 rounded-xl">
                      <CheckCircle size={22} className="text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 dark:text-white text-sm">MANIT Bhopal</p>
                      <p className="text-slate-500 dark:text-white/60 text-xs">Verified Mentor</p>
                    </div>
                  </motion.div>

                  {/* Floating card 3 */}
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 0.5 }}
                    className="absolute -right-10 bottom-10 bg-white/95 dark:bg-white/10 backdrop-blur-xl border border-slate-200/80 dark:border-white/20 px-5 py-3.5 rounded-2xl shadow-xl shadow-teal-900/8 dark:shadow-black/40 z-20"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-amber-100/80 dark:bg-amber-400/20 p-2.5 rounded-xl">
                        <Star size={22} className="text-amber-500 fill-amber-500" />
                      </div>
                      <div>
                        <p className="font-extrabold text-slate-800 dark:text-white text-base leading-none">Interview prep</p>
                        <p className="text-slate-500 dark:text-white/60 text-xs mt-1">Practise with a senior</p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Bottom fade */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-50 dark:from-[#080d14] to-transparent" />
        </section>

        {/* ====== TRUSTED-BY MARQUEE ====== */}
        <section className="py-10 bg-slate-50 dark:bg-[#080d14] border-y border-slate-100 dark:border-slate-800/60 overflow-hidden">
          <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mb-7">
            Mentors from India&apos;s top institutions
          </p>
          <div className="group/marquee relative marquee-mask">
            <div className="flex w-max animate-marquee gap-4">
              {[...institutions, ...institutions].map((name, i) => (
                <span
                  key={i}
                  className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-sm font-bold text-slate-600 dark:text-slate-300 shadow-sm"
                >
                  <GraduationCap size={15} className="text-teal-500" /> {name}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-24 relative overflow-hidden bg-slate-50 dark:bg-[#080d14]">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/4 w-72 h-72 bg-teal-200/30 dark:bg-teal-900/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-cyan-200/30 dark:bg-cyan-900/20 rounded-full blur-3xl" />
          </div>
          <div className="container mx-auto px-6 relative z-10">
            <FadeIn>
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-16">
                <div className="max-w-xl">
                  <span className="inline-block px-4 py-1.5 rounded-full bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 text-sm font-bold tracking-wide mb-4 border border-teal-200 dark:border-teal-800">
                    Simple Process
                  </span>
                  <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white">
                    How It <span className="text-gradient-blue">Works</span>
                  </h2>
                </div>
                <p className="text-slate-500 dark:text-slate-400 lg:max-w-sm lg:text-right text-lg">
                  From signup to your first session in less than 10 minutes. It really is that simple.
                </p>
              </div>
            </FadeIn>

            {/* Steps */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {steps.map((s, idx) => (
                <FadeIn key={idx} delay={idx * 0.12} className="h-full">
                  <motion.div
                    whileHover={{ y: -8 }}
                    className={`step-card group h-full flex flex-col items-start text-left hover:shadow-2xl ${s.glow}`}
                  >
                    {/* Top row: icon + step number */}
                    <div className="flex items-center justify-between w-full mb-6">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white shadow-lg ${s.glow} group-hover:scale-110 transition-transform duration-300`}>
                        {s.icon}
                      </div>
                      <span className={`text-5xl font-black leading-none bg-gradient-to-br ${s.color} bg-clip-text text-transparent opacity-40 group-hover:opacity-100 transition-opacity duration-300`}>
                        {s.step}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2.5">{s.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{s.desc}</p>
                  </motion.div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ====== 4. FEATURES GRID ====== */}
        <section className="py-24 bg-white dark:bg-slate-900/30">
          <div className="container mx-auto px-6">
            <FadeIn>
              <div className="text-center mb-16">
                <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300 text-sm font-bold tracking-wide mb-4 border border-cyan-200 dark:border-cyan-800">
                  Platform Features
                </span>
                <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-4">
                  Everything You <span className="text-gradient-blue">Need</span>
                </h2>
                <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-lg">
                  Built for students who are serious about their future. Every feature is designed to get you results.
                </p>
              </div>
            </FadeIn>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f, idx) => (
                <FadeIn key={idx} delay={idx * 0.08}>
                  <motion.div whileHover={{ y: -6 }} className="feature-card group">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.grad} text-white flex items-center justify-center mb-5 shadow-lg shadow-slate-200/60 dark:shadow-black/30 group-hover:scale-110 transition-transform duration-300`}>
                      {f.icon}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                  </motion.div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ====== 5. TOP MENTORS ====== */}
        <section ref={directory} className="py-24 relative overflow-hidden bg-slate-50 dark:bg-[#080d14]">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-teal-100/60 dark:bg-teal-900/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-cyan-100/60 dark:bg-cyan-900/10 rounded-full blur-3xl" />
          </div>
          <div className="container mx-auto px-6 relative z-10">
            <FadeIn>
              <div className="text-center mb-16">
                <span className="inline-block px-4 py-1.5 rounded-full bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 text-sm font-bold tracking-wide mb-4 border border-sky-200 dark:border-sky-800">
                  Expert Guidance
                </span>
                <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-4">
                  Meet Your Future <span className="text-gradient-blue">Mentors</span>
                </h2>
                <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-lg">
                  Handpicked seniors from top institutions. Real experience. Real results.
                </p>
              </div>
            </FadeIn>

            <div className="grid md:grid-cols-3 gap-8">
              {loading ? (
                [1, 2, 3].map((n) => (
                  <div key={n} className="h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
                ))
              ) : !mentors || mentors.length === 0 ? (
                <div className="col-span-3 text-center py-20">
                  <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users size={36} className="text-slate-400" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-2">No Mentors Yet</h3>
                  <p className="text-slate-500 dark:text-slate-400">Check back soon!</p>
                </div>
              ) : (
                mentors.map((mentor, index) => (
                  <FadeIn key={mentor._id} delay={index * 0.12}>
                    <motion.div
                      whileHover={{ y: -10 }}
                      className="mentor-card-premium group shadow-lg shadow-slate-200/50 dark:shadow-black/30"
                    >
                      {/* Image */}
                      <div className="relative h-72 overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <Avatar
                          src={mentor.image}
                          name={mentor.username}
                          size="w-full h-full"
                          fontSize="text-5xl"
                          className="rounded-none object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        {/* Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                        {/* Verified badge */}
                        <div className="absolute top-4 right-4 bg-white/15 backdrop-blur px-3 py-1.5 rounded-full text-xs font-bold text-white flex items-center gap-1.5 border border-white/20">
                          <CheckCircle size={12} className="text-emerald-400" /> Verified
                        </div>
                        {/* Name overlay */}
                        <div className="absolute bottom-5 left-5 text-white z-10">
                          <h3 className="text-xl font-bold mb-0.5 drop-shadow-lg">{mentor.username}</h3>
                          <p className="text-white/80 text-sm">{mentor.college || 'Top University'}</p>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="bg-teal-100 dark:bg-teal-900/30 p-1.5 rounded-lg">
                            <BookOpen size={16} className="text-teal-600 dark:text-teal-400" />
                          </div>
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{mentor.branch || 'Engineering'}</span>
                        </div>
                        <button
                          onClick={() => navigate(`/mentor/${mentor._id}`)}
                          className="btn-primary w-full rounded-xl py-3"
                        >
                          View Profile <ChevronRight size={16} />
                        </button>
                      </div>
                    </motion.div>
                  </FadeIn>
                ))
              )}
            </div>

            <FadeIn delay={0.3}>
              <div className="text-center mt-14">
                <Link to="/mentors" className="btn-secondary px-8 py-4 rounded-2xl text-base">
                  View All Mentors <ArrowRight size={18} />
                </Link>
              </div>
            </FadeIn>
          </div>
        </section>

        <section className="py-20 bg-white dark:bg-slate-900/30">
          <div className="container mx-auto px-6">
            <h2 className="text-center text-4xl font-bold text-slate-900 dark:text-white mb-10">What to ask your mentor</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {questions.map(([topic, question, tip]) => (
                <article key={topic} className="rounded-2xl bg-slate-50 dark:bg-slate-900 p-7">
                  <h3 className="text-teal-700 dark:text-teal-300 font-semibold">{topic}</h3>
                  <p className="my-4 text-xl font-bold text-slate-900 dark:text-white">{question}</p>
                  <p className="leading-relaxed text-slate-600 dark:text-slate-300">{tip}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="py-24 bg-slate-50 dark:bg-[#080d14]">
          <div className="container mx-auto px-6">
            <FadeIn>
              <div className="relative overflow-hidden rounded-3xl p-12 md:p-16 text-center noise-overlay"
                style={{ background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 50%, #0ea5e9 100%)' }}
              >
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                  <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                </div>
                <div className="relative z-10">
                  <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
                    Ready to unlock your future?
                  </h2>
                  <p className="text-teal-50/90 text-lg max-w-2xl mx-auto mb-10">
                    Join thousands of students who are already getting the guidance they need from India&apos;s best engineers.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link to="/mentors"
                      className="bg-white text-teal-700 px-8 py-4 rounded-2xl font-bold hover:bg-teal-50 transition-all hover:-translate-y-1 shadow-2xl shadow-black/20 flex items-center justify-center gap-2 group"
                    >
                      Browse Mentors <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link to="/signup"
                      className="bg-white/10 backdrop-blur-md border border-white/30 text-white px-8 py-4 rounded-2xl font-bold hover:bg-white/20 transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
                    >
                      Sign Up Free
                    </Link>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ====== 8. FAQ ====== */}
        <FAQSection />

      </div>
    </PageTransition>
  );
}

export default HomePage;