import React, { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, BookOpen, ArrowUpRight, Linkedin, X, AlertTriangle, RotateCw, Users } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { getMentors, cachedMentors } from '../mentorDirectory';
import Avatar from '../components/Avatar';
import { MentorCardSkeleton } from '../components/SkeletonLoader';

const BRANCH_FILTERS = ['All', 'CSE', 'ECE', 'Mechanical', 'Civil', 'Chemical', 'Electrical'];
const BRANCH_ALIASES = {
  CSE: /\b(?:cse|computer science)\b/i,
  ECE: /\b(?:ece|electronics (?:and|&) communication)\b/i,
};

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
  const [sort, setSort] = useState('default');
  const [activeFilter, setActiveFilter] = useState('All');
  const [loading, setLoading] = useState(() => !cachedMentors());
  const [error, setError] = useState(false);
  const signedIn = typeof window !== 'undefined' && Boolean(localStorage.getItem("token"));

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

  const results = React.useRef(null);
  const terms = searchTerm.toLowerCase().trim().split(/\s+/);
  const filteredMentors = mentors.filter(mentor => {
    const fields = [mentor.username, mentor.college, mentor.branch].join(' ').toLowerCase();
    const matchesSearch = terms.every(term => fields.includes(term));
    const matchesFilter =
      activeFilter === 'All' ||
      (BRANCH_ALIASES[activeFilter]?.test(mentor.branch || '') ??
        (mentor.branch || '').toLowerCase().includes(activeFilter.toLowerCase()));
    return matchesSearch && matchesFilter;
  });
  if (sort === 'name') filteredMentors.sort((a,b) => (a.username || '').localeCompare(b.username || ''));

  const resetFilters = () => {
    setSearchTerm('');
    setSort('default');
    setActiveFilter('All');
  };

  return (
    <div className="min-h-screen bg-[#080808] text-neutral-100">
      <section className="inner-hero px-4 pb-9 pt-24 text-center sm:px-6 sm:pb-12 sm:pt-28">
        <div className="mx-auto max-w-3xl">
          <h1>Find your <span>mentor</span></h1>
          <p>Talk to a college senior about choosing a branch, finding internships or preparing for interviews.</p>
          <form
            role="search"
            onSubmit={event => { event.preventDefault(); results.current?.focus(); }}
            className="mx-auto flex max-w-xl items-center gap-2 rounded-2xl border p-1.5 text-left"
          >
            <Search className="ml-2 shrink-0 text-teal-300" size={20} aria-hidden="true" />
            <input
              type="text"
              aria-label="Search mentors"
              placeholder="Name, college or branch"
              className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-base text-white"
              value={draft}
              onChange={event => setSearchTerm(event.target.value)}
            />
            {draft && (
              <button type="button" aria-label="Clear search" onClick={() => setSearchTerm('')} className="grid size-11 shrink-0 place-items-center rounded-xl text-neutral-300 hover:bg-white/10 hover:text-white">
                <X size={18} aria-hidden="true" />
              </button>
            )}
            <button type="submit" className="btn-primary shrink-0 px-3 py-2.5 text-sm font-bold sm:px-5">
              Search
            </button>
          </form>
        </div>
      </section>

      <section ref={results} tabIndex={-1} aria-labelledby="mentor-results-heading" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-20 pt-6 sm:px-6 sm:pt-8">
        <div className="mb-5 rounded-2xl border border-white/10 bg-[#141615] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
            <div>
              <h2 id="mentor-results-heading" className="text-lg font-semibold text-white">Mentor directory</h2>
              {!loading && !error && (
                <p role="status" className="mt-0.5 break-words text-sm text-neutral-400">
                  {filteredMentors.length} mentor{filteredMentors.length !== 1 ? 's' : ''}
                  {searchTerm.trim() && <> matching &ldquo;{searchTerm.trim()}&rdquo;</>}
                  {activeFilter !== 'All' && <> in {activeFilter}</>}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-neutral-300">
                Sort by
                <select className="min-h-11 rounded-xl border border-white/15 bg-[#0c0e0d] px-3 text-white [color-scheme:dark]" value={sort} onChange={event => setSort(event.target.value)}>
                  <option value="default">Default</option>
                  <option value="name">Name A–Z</option>
                </select>
              </label>
              {(draft || activeFilter !== 'All' || sort !== 'default') && (
                <button type="button" className="min-h-11 rounded-lg px-2 text-sm font-semibold text-teal-300 hover:bg-teal-300/10" onClick={resetFilters}>
                  Reset filters
                </button>
              )}
            </div>
          </div>
          <div role="group" aria-label="Filter by branch" className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            {BRANCH_FILTERS.map(filter => (
              <button
                key={filter}
                type="button"
                aria-pressed={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
                className={`min-h-11 rounded-xl border px-3 text-sm font-semibold transition-colors sm:px-4 ${
                  activeFilter === filter
                    ? 'border-teal-300 bg-teal-300 text-[#071b16]'
                    : 'border-white/15 bg-white/[.03] text-neutral-300 hover:border-teal-300/60 hover:text-teal-200'
                }`}
              >
                {filter === 'All' ? 'All branches' : filter}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div role="alert" className="rounded-2xl border border-white/10 bg-[#141615] px-5 py-12 text-center">
            <AlertTriangle size={26} className="mx-auto mb-3 text-amber-300" aria-hidden="true" />
            <h3 className="text-xl font-semibold">We couldn&apos;t load mentors</h3>
            <p className="mb-5 mt-2 text-sm text-neutral-400">Check your connection and try again.</p>
            <button type="button" onClick={loadMentors} className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold">
              <RotateCw size={16} aria-hidden="true" /> Try again
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy={loading}>
            {loading ? (
              [1, 2, 3, 4, 5, 6].map(n => <MentorCardSkeleton key={n} />)
            ) : filteredMentors.length ? (
              filteredMentors.map((mentor, index) => (
                <article key={mentor._id} className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-gradient-to-br from-[#181e1c] to-[#101211] p-4 transition-colors hover:border-teal-300/40 focus-within:border-teal-300/40 sm:p-5">
                  <div className="flex items-start gap-3.5">
                    <Avatar
                      src={mentor.image}
                      name={mentor.username}
                      alt=""
                      size="size-[4.5rem] shrink-0"
                      fontSize="text-2xl"
                      className="!rounded-2xl !border-white/15 bg-[#24332f] object-center !shadow-none"
                      loading={index < 3 ? 'eager' : 'lazy'}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold leading-tight text-white">{mentor.username}</h3>
                      {mentor.college && (
                        <p className="mt-1.5 flex items-start gap-1.5 break-words text-sm leading-snug text-neutral-300">
                          <MapPin size={14} className="mt-0.5 shrink-0 text-teal-300" aria-hidden="true" />
                          <span className="min-w-0">{mentor.college}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  {mentor.branch && (
                    <p className="mb-1 mt-4 inline-flex max-w-full items-start gap-1.5 self-start rounded-lg bg-teal-300/[.09] px-2.5 py-1.5 text-xs font-semibold text-teal-200">
                      <BookOpen size={14} className="shrink-0" aria-hidden="true" />
                      <span className="min-w-0 break-words">{mentor.branch}</span>
                    </p>
                  )}
                  {mentor.headline ? (
                    <p className="mt-2 text-pretty break-words text-sm font-medium leading-relaxed text-neutral-200">{mentor.headline}</p>
                  ) : signedIn && mentor.about && (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-300">{mentor.about}</p>
                  )}
                  <div className="mt-auto pt-4">
                    <Link to={`/mentor/${mentor._id}`} aria-label={`${signedIn ? 'View profile' : 'Sign in to view profile'} for ${mentor.username}`} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-teal-300/25 bg-teal-300/[.07] px-3 text-sm font-semibold text-teal-200 transition-colors hover:border-teal-300/60 hover:bg-teal-300/[.14]">
                      {signedIn ? 'View profile' : 'Sign in to view profile'} <ArrowUpRight size={17} className="shrink-0" aria-hidden="true" />
                    </Link>
                    {mentor.linkedinUrl && (
                      <a
                        href={mentor.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${mentor.username}'s LinkedIn profile (opens in a new tab)`}
                        className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-xl border border-white/15 px-3 text-sm font-semibold text-neutral-200 transition-colors hover:border-teal-300/60 hover:bg-teal-300/[.07] hover:text-teal-200"
                      >
                        <Linkedin size={16} className="shrink-0" aria-hidden="true" />
                        LinkedIn profile
                        <ArrowUpRight size={17} className="ml-auto shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))
            ) : (
              <div className="col-span-full rounded-2xl border border-white/10 bg-[#141615] px-5 py-12 text-center">
                <Users size={28} className="mx-auto mb-3 text-teal-300" aria-hidden="true" />
                <h3 className="text-xl font-semibold">{searchTerm.trim() || activeFilter !== 'All' ? 'No mentors found' : 'Mentors are joining soon'}</h3>
                {searchTerm.trim() || activeFilter !== 'All' ? (
                  <>
                    <p className="mb-5 mt-2 text-sm text-neutral-400">Try a different name, college or branch.</p>
                    <button type="button" onClick={resetFilters} className="btn-primary px-4 py-2.5 text-sm font-semibold">Show all mentors</button>
                  </>
                ) : (
                  <Link to="/become-mentor" className="btn-primary mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold">
                    Become a mentor <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </div>
            )}
          </div>
        )}
      </section>
      <section aria-labelledby="mentor-guidance-heading" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="rounded-2xl border border-white/10 bg-[#141615] p-5 sm:p-7">
          <h2 id="mentor-guidance-heading" className="text-xl font-semibold text-white">Choose a senior who can help with your next decision</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-neutral-300">
            Compare mentors by college and engineering branch. If you’re choosing a course, ask a senior to walk you through a typical lab or project. If you’re preparing for interviews, bring one project you want feedback on.
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-neutral-300">
            Open a mentor’s LinkedIn profile when they’ve shared one, or sign in to message them on NaviGreat.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-teal-200">
            <Link className="underline underline-offset-4" to="/navimatch">Search internships with NaviMatch</Link>
            <Link className="underline underline-offset-4" to="/become-mentor">Become a NaviGreat mentor</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MentorsPage;
