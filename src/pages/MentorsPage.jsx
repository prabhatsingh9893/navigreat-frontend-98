import React, { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, BookOpen, Frown, Sparkles, Filter, ChevronRight, X, Wallet, AlertTriangle, RotateCw, Users } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getMentors, cachedMentors } from '../mentorDirectory';
import Avatar from '../components/Avatar';
import { motion } from 'framer-motion';
import { MentorCardSkeleton } from '../components/SkeletonLoader';

const BRANCH_FILTERS = ['All', 'CSE', 'ECE', 'Mechanical', 'Civil', 'Chemical', 'Electrical'];

function MentorsPage() {
  const [mentors, setMentors] = useState(() => cachedMentors() ?? []);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  // Router updates may be deferred. Keep keystrokes synchronous and coalesce URL writes.
  const [draft, setSearchTerm] = useState(query);
  const searchTerm = React.useDeferredValue(draft);
  const lastWrite = React.useRef(null);
  useEffect(() => {
    if (lastWrite.current !== query) setSearchTerm(query);
    lastWrite.current = null;
  }, [query]);
  useEffect(() => {
    if (draft === query) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (draft) next.set('q', draft);
      else next.delete('q');
      lastWrite.current = draft;
      setParams(next, { replace: true, preventScrollReset: true });
    }, 160);
    return () => clearTimeout(timer);
  }, [draft, query, params, setParams]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [loading, setLoading] = useState(() => !cachedMentors());
  const [error, setError] = useState(false);
  const signedIn = typeof window !== 'undefined' && Boolean(localStorage.getItem("token"));
  const navigate = useNavigate();

  const loadMentors = useCallback(async () => {
    setLoading(!cachedMentors());
    setError(false);
    try {
      const list = await getMentors();
      React.startTransition(() => {
        setMentors(list);
        setLoading(false);
      });
    } catch {
      setError(true);
      setMentors([]);
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadMentors(); }, [loadMentors]);

  const terms = searchTerm.toLowerCase().trim().split(/\s+/);
  const filteredMentors = mentors.filter(mentor => {
    const fields = [mentor.username, mentor.college, mentor.branch].join(' ').toLowerCase();
    const matchesSearch = terms.every(term => fields.includes(term));
    const matchesFilter =
      activeFilter === 'All' ||
      (mentor.branch || '').toLowerCase().includes(activeFilter.toLowerCase());
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-[#080808] overflow-x-hidden">

      {/* ====== HERO ====== */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-neutral-950 to-neutral-900" />
        {/* Orbs */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-teal-600/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-cyan-600/15 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
        {/* Grid */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}
        />

        <div className="max-w-5xl mx-auto px-6 relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-teal-200 text-sm font-semibold mb-6">
              <Sparkles size={14} className="text-amber-400" /> Connecting Ambitions
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 leading-tight tracking-tight">
              Find Your Perfect{' '}
              <span className="text-gradient-cyan">Mentor</span>
            </h1>
            <p className="text-xl text-teal-200/90 max-w-2xl mx-auto leading-relaxed mb-10">
              Connect with seniors from IITs, NITs, and Top Universities who&apos;ve walked the road and are ready to guide you.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="max-w-2xl mx-auto"
          >
            <div className="relative bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 flex items-center p-2 focus-within:border-white/40 focus-within:bg-white/15 transition-all duration-300">
              <Search className="ml-3 text-white/60 flex-shrink-0" size={22} />
              <input
                type="text"
                placeholder="Search by name, college, or branch..."
                className="w-full pl-3 pr-4 py-3 bg-transparent border-none outline-none text-white text-base placeholder:text-white/50 font-medium"
                value={draft}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button aria-label="Clear search" onClick={() => setSearchTerm('')} className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-all">
                  <X size={18} />
                </button>
              )}
              <button className="flex-shrink-0 bg-white text-teal-700 px-5 py-2.5 rounded-xl font-bold hover:bg-teal-50 transition-all shadow-lg shadow-black/10 text-sm hidden sm:block">
                Search
              </button>
            </div>
          </motion.div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-slate-50 dark:from-[#080808] to-transparent" />
      </section>

      {/* ====== FILTERS + GRID ====== */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-24">

        {/* Filter chips */}
        <div className="flex items-center gap-3 mb-10 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-sm font-medium flex-shrink-0">
            <Filter size={15} /> Filter:
          </div>
          {BRANCH_FILTERS.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeFilter === filter
                  ? 'bg-teal-600 text-white shadow-lg shadow-teal-500/25 scale-105'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-teal-300 dark:hover:border-teal-600 hover:text-teal-600 dark:hover:text-teal-400'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Results count */}
        {!loading && !error && (
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
            Showing <span className="font-bold text-slate-700 dark:text-slate-200">{filteredMentors.length}</span> mentor{filteredMentors.length !== 1 ? 's' : ''}
            {searchTerm && <> for &ldquo;<span className="text-teal-600 dark:text-teal-400">{searchTerm}</span>&rdquo;</>}
            {activeFilter !== 'All' && <> in <span className="text-cyan-600 dark:text-cyan-400">{activeFilter}</span></>}
          </p>
        )}

        {/* ===== ERROR STATE ===== */}
        {!loading && error && (
          <div className="text-center py-24">
            <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} className="text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">We couldn&apos;t load mentors</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
              Something went wrong reaching our servers. Check your connection and try again.
            </p>
            <button onClick={loadMentors} className="btn-primary px-6 py-3 rounded-xl">
              <RotateCw size={16} /> Try again
            </button>
          </div>
        )}

        {/* ===== LOADING / DATA / EMPTY ===== */}
        {!error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {loading ? (
              [1, 2, 3, 4, 5, 6].map((n) => <MentorCardSkeleton key={n} />)
            ) : filteredMentors.length > 0 ? (
              filteredMentors.map((mentor, index) => (
                <div
                  key={mentor._id}
                  style={{ '--stagger': Math.min(index, 5) * 80 + 'ms' }}
                  className="mentor-card-premium group shadow-sm hover:shadow-2xl hover:shadow-teal-100/50 dark:hover:shadow-black/40"
                >
                  {/* Image */}
                  <div className="relative h-64 overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                    {/* Badge */}
                    <div className="absolute top-4 right-4 z-20 bg-white/15 backdrop-blur-md border border-white/20 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                      {mentor.role || 'Mentor'}
                    </div>
                    <Avatar
                      src={mentor.image}
                      name={mentor.username}
                      size="w-full h-full"
                      fontSize="text-6xl"
                      className="rounded-none group-hover:scale-110 transition-transform duration-700 object-cover"
                      loading={index === 0 ? 'eager' : 'lazy'}
                      fetchPriority={index === 0 ? 'high' : 'low'}
                    />
                    {/* Name overlay */}
                    <div className="absolute bottom-5 left-5 z-20 text-white">
                      <h3 className="font-bold text-xl leading-tight mb-1">{mentor.username}</h3>
                      <p className="text-white/75 text-sm flex items-center gap-1.5">
                        <MapPin size={12} className="text-teal-400" />
                        {mentor.college?.split(',')[0] || 'Top University'}
                      </p>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 bg-white dark:bg-slate-800 relative">
                    {/* Decorative circle */}
                    <div className="absolute -top-5 right-6 w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center text-white border-2 border-white dark:border-slate-800 shadow-lg z-20 group-hover:scale-110 transition duration-300">
                      <BookOpen size={16} />
                    </div>

                    {/* Branch + fee */}
                    <div className="flex items-center justify-between gap-2 mb-4 pt-2">
                      <span className="inline-block bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 px-3 py-1 rounded-lg text-xs font-bold border border-teal-100 dark:border-teal-800">
                        {mentor.branch || 'General Engineering'}
                      </span>
                      <span className="flex items-center gap-1 text-slate-700 dark:text-slate-200 text-sm font-bold">
                        <Wallet size={14} className="text-amber-500" />
                        ₹{mentor.sessionFee ?? 500}
                        <span className="text-slate-400 dark:text-slate-500 font-medium text-xs">/session</span>
                      </span>
                    </div>

                    <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2 leading-relaxed mb-5">
                      {signedIn ? (mentor.about || 'Ready to guide juniors to achieve their dreams. Let\'s connect and discuss your future path.') : 'Sign in to see the full profile and booking options.'}
                    </p>

                    <button
                      onClick={() => navigate(`/mentor/${mentor._id}`)}
                      className="btn-primary w-full py-3 rounded-xl text-sm"
                    >
                      {signedIn ? 'View Profile' : 'Sign in to view profile'} <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              ))
            ) : (searchTerm || activeFilter !== 'All') ? (
              /* No results for the current search/filter */
              <div className="col-span-full text-center py-24">
                <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 relative">
                  <div className="absolute inset-0 bg-teal-100 dark:bg-teal-900/30 rounded-full animate-ping opacity-30" />
                  <Frown size={44} className="text-slate-400 dark:text-slate-500 relative z-10" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">No mentors found</h3>
                <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
                  We couldn&apos;t find anyone {searchTerm && <>matching &ldquo;{searchTerm}&rdquo;</>} {activeFilter !== 'All' && <>in {activeFilter}</>}. Try a different search or branch.
                </p>
                <div className="flex items-center justify-center gap-3">
                  {searchTerm && (
                    <button onClick={() => setSearchTerm('')} className="btn-secondary px-6 py-3 rounded-xl">Clear search</button>
                  )}
                  {activeFilter !== 'All' && (
                    <button onClick={() => setActiveFilter('All')} className="btn-primary px-6 py-3 rounded-xl">Show all mentors</button>
                  )}
                </div>
              </div>
            ) : (
              /* Genuinely no mentors on the platform yet */
              <div className="col-span-full text-center py-24">
                <div className="w-24 h-24 bg-teal-50 dark:bg-teal-900/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Users size={44} className="text-teal-500" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Mentors are joining soon</h3>
                <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
                  We&apos;re onboarding verified seniors from top colleges. Check back shortly — or share your own experience as a mentor.
                </p>
                <Link to="/become-mentor" className="btn-primary px-6 py-3 rounded-xl inline-flex">
                  Become a mentor <ChevronRight size={16} />
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MentorsPage;
