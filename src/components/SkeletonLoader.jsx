import React from 'react';

// Shimmer helper class using Tailwind's animate-pulse and matching theme colors
const shimmerClass = "animate-pulse bg-slate-200 dark:bg-slate-700 rounded-lg";

export const MetricSkeleton = () => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between">
    <div className="space-y-3 w-2/3">
      <div className={`h-4 w-1/2 ${shimmerClass}`}></div>
      <div className={`h-8 w-3/4 ${shimmerClass}`}></div>
    </div>
    <div className={`w-12 h-12 rounded-xl ${shimmerClass}`}></div>
  </div>
);

export const MentorCardSkeleton = () => (
  <div aria-hidden="true" className="rounded-2xl border border-white/10 bg-[#141615] p-4 motion-safe:animate-pulse sm:p-5">
    <div className="flex items-start gap-3.5">
      <div className="size-[4.5rem] shrink-0 rounded-2xl bg-white/10" />
      <div className="flex flex-1 flex-col gap-2 pt-1">
        <div className="h-4 w-1/2 rounded bg-white/10" />
        <div className="h-3 w-3/4 rounded bg-white/10" />
      </div>
    </div>
    <div className="mt-4 h-7 w-24 rounded-lg bg-white/10" />
    <div className="mt-5 h-11 rounded-xl bg-white/10" />
  </div>
);

export const SessionRowSkeleton = () => (
  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-700/50">
    <div className="flex items-center gap-4 flex-1">
      <div className={`w-12 h-12 rounded-full ${shimmerClass}`}></div>
      <div className="space-y-2 flex-1">
        <div className={`h-4 w-1/4 ${shimmerClass}`}></div>
        <div className={`h-3 w-1/3 ${shimmerClass}`}></div>
      </div>
    </div>
    <div className={`w-24 h-9 ${shimmerClass}`}></div>
  </div>
);
