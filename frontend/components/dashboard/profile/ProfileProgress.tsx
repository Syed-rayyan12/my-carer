"use client";

import { ArrowRight } from "lucide-react";

export default function ProfileProgress({ total, missing }: {
  total: number;
  missing: { id: string; label: string }[];
}) {
  const percentage = Math.round(((total - missing.length) / total) * 100);
  function focusField(id: string) {
    const field = document.getElementById(id);
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  }

  return (
    <section className="flex min-h-[120px] items-center justify-between gap-6 rounded-[11px] border border-[#ff2f68] bg-[#ff2f68]/8 px-[38px] py-6 max-[700px]:flex-col max-[700px]:items-start max-[700px]:px-5" aria-labelledby="profile-progress-title">
      <div className="w-full min-w-0 flex-1">
        <h2 id="profile-progress-title" aria-live="polite" className="mb-2 font-jakarta text-base font-semibold text-black">Your Profile is {percentage}% Complete</h2>
        <svg className="mb-2 block h-2 w-full max-w-[448px] overflow-hidden rounded-full" viewBox="0 0 100 2" preserveAspectRatio="none" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage} aria-label="Profile completion">
          <rect width={100} height={2} rx={1} className="fill-white" />
          <rect width={percentage} height={2} rx={1} className="fill-[#ff2f68]" />
        </svg>
        {missing.length ? (
          <>
            <p className="text-sm font-semibold text-[#344054]">Fill in these fields to reach 100%</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {missing.map(({ id, label }) => (
                <button key={id} type="button" onClick={() => focusField(id)}
                  className="rounded-full border border-amber-400 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-950 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-amber-800">
                  {label}
                </button>
              ))}
            </div>
          </>
        ) : <p className="text-sm font-semibold text-emerald-800">All required fields are filled in.</p>}
      </div>
      {missing.length > 0 && <button type="button" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#ff2f68] px-3.5 py-2 font-nunito text-sm font-semibold text-white transition-colors hover:bg-[#e92359] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2f68]" onClick={() => focusField(missing[0].id)}>Complete Profile<ArrowRight size={16} /></button>}
    </section>
  );
}
