"use client";
import { useState, type ReactNode } from 'react';
import { Award, BriefcaseBusiness, CalendarDays, Download, Heart, MapPin, MessageSquare, ShieldCheck, UserRound } from 'lucide-react';
import type { PublicCaregiverProfile } from '@/config/caregiver-public-profile';
import type { CaregiverProfile } from '@/components/website/CaregiverProfileModal';
import ReviewCard, { ReviewHearts } from "./ReviewCard";
import { accountFile, AuthApiError } from '@/components/auth/auth-client';
function Card({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return <section className="min-w-0 rounded-xl border border-[#eaecf0] bg-white p-5 sm:p-6"><h3 className="mb-4 flex items-center gap-2.5 text-base font-bold text-[#344054]"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#fff0f5] text-[#ff2f68]">{icon}</span>{title}</h3>{children}</section>;
}
function Fact({ label, children }: { label: string; children: ReactNode }) { return <div className="min-w-0"><dt className="text-xs font-medium text-[#667085]">{label}</dt><dd className="mt-1.5 break-words text-sm font-semibold text-[#344054]">{children}</dd></div>; }
function SharedReferenceDownload({ caregiverId, referenceId, fileName }: { caregiverId: string; referenceId: string; fileName: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return <div className="mt-2">
    <button type="button" disabled={busy} onClick={async () => {
      setBusy(true); setError('');
      try {
        const blob = await accountFile(`platform/directory/${caregiverId}/references/${referenceId}/document`);
        const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
        anchor.href = url; anchor.download = fileName || 'caregiver-reference'; document.body.appendChild(anchor);
        anchor.click(); anchor.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (issue) {
        setError(issue instanceof AuthApiError && [401, 403].includes(issue.statusCode)
          ? 'Sign in as a care seeker to download this reference.'
          : issue instanceof Error ? issue.message : 'Unable to download reference.');
      } finally { setBusy(false); }
    }} className="inline-flex items-center gap-1.5 rounded-lg border border-[#ff2f68] px-2.5 py-1.5 text-xs font-semibold text-[#ff2f68] disabled:opacity-60">
      <Download size={13} />{busy ? 'Downloading...' : 'Download written reference'}
    </button>
    {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
  </div>;
}
export default function CaregiverProfileBody({ data, profile, onContact, onFavouriteChange, saved = false }: {
  data: PublicCaregiverProfile | null; profile: CaregiverProfile; saved?: boolean;
  onContact?: (profile: CaregiverProfile) => void; onFavouriteChange?: (saved: boolean, profile: CaregiverProfile) => void;
}) {
  const p = data?.professional; const extra = data?.profileDetails;
  const name = data ? `${data.firstName} ${data.lastName}` : profile.name;
  const photo = data ? data.photo : profile.image;
  const reviews = data?.reviewsReceived ?? [];
  const rating = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : null;
  const rate = p ? new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(p.hourlyRatePence / 100) : profile.hourlyRate;
  const qualifications = extra?.qualifications.length ? extra.qualifications : data ? (p?.qualifications ?? '').split('\n').filter(Boolean).map(title => ({ title, provider: '', date: '' })) : profile.qualifications;
  const services = (p?.services ?? profile.specializations.join(', ')).split(/[,\n]/).map(value => value.trim()).filter(Boolean);
  const muted = 'text-sm leading-6 text-[#667085]';
  return <>
    <div className="bg-[#f8fafb] p-4 sm:p-6">
      <section className="mb-5 overflow-hidden rounded-xl border border-[#eaecf0] bg-white"><div className="h-2 bg-[#ff2f68]" /><div className="flex flex-wrap items-start justify-between gap-5 p-5 sm:p-6"><div className="flex min-w-0 flex-1 items-center gap-4 max-[480px]:flex-col max-[480px]:items-start">{photo ? <img src={photo} alt={name} className="size-20 shrink-0 rounded-2xl object-cover ring-4 ring-[#fff0f5] sm:size-24" /> : <span className="grid size-20 shrink-0 place-items-center rounded-2xl bg-[#fff0f5] font-commissioner text-3xl font-bold text-[#ff2f68]">{name.split(' ').map(part => part[0]).slice(0, 2).join('')}</span>}<div className="min-w-0"><p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#ff2f68]">Professional caregiver</p><h3 className="break-words font-commissioner text-2xl font-bold leading-tight text-[#202925]">{name}</h3><p className="mt-2 flex items-center gap-1.5 text-sm text-[#667085]"><MapPin size={15} className="shrink-0" />{p?.location || profile.location || 'Location not added'}</p>{rating != null && <p className="mt-2 flex items-center gap-1.5 text-xs text-[#667085]"><ReviewHearts rating={rating} size={13} /><strong className="text-[#344054]">{rating.toFixed(1)}</strong> · {reviews.length} reviews</p>}</div></div><div className="min-w-[150px] rounded-xl bg-[#fff5f8] p-4"><p className="text-xs font-medium text-[#a94d6c]">Hourly rate</p><p className="mt-1 text-2xl font-bold text-[#ff2f68]">{rate}<span className="ml-1 text-xs font-normal text-[#667085]">/ hour</span></p>{extra?.mileageRate != null && <p className="mt-2 text-xs text-[#667085]">£{extra.mileageRate.toFixed(2)} per mile</p>}</div></div><dl className="grid grid-cols-2 gap-x-5 gap-y-4 border-t border-[#eaecf0] bg-[#fcfcfd] px-5 py-4 sm:grid-cols-4 sm:px-6"><Fact label="Experience">{p?.experience ? `${p.experience} years` : profile.experience || 'Not added'}</Fact><Fact label="Travel radius">{p ? `${p.travelRadiusMiles} miles` : 'Not added'}</Fact><Fact label="Minimum visit">{extra?.minimumVisitMinutes != null ? `${extra.minimumVisitMinutes} minutes` : 'Not added'}</Fact><Fact label="Verification">{data?.verifications.length ? <span className="inline-flex items-center gap-1 text-[#027a48]"><ShieldCheck size={14} />Approved evidence</span> : 'Not verified'}</Fact></dl></section>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,1fr)]">
        <div className="min-w-0 space-y-5">
          <Card title="About" icon={<UserRound size={17} />}><p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#475467]">{(p?.bio ?? profile.about) || 'No introduction added.'}</p>{extra?.gender && <p className="mt-4 text-xs text-[#667085]">Gender: <span className="font-medium text-[#344054]">{extra.gender}</span></p>}</Card>
          <Card title="Experience" icon={<BriefcaseBusiness size={17} />}>{extra?.workHistory.length ? <div className="space-y-5">{extra.workHistory.map((job, index) => <article key={index} className="relative border-l-2 border-[#ffe0e9] pl-4"><span className="absolute -left-[5px] top-1.5 size-2 rounded-full bg-[#ff2f68]" /><h4 className="break-words text-sm font-bold text-[#344054]">{job.title}</h4><p className="mt-1 text-sm text-[#667085]">{job.employer}</p><p className="mt-2 text-xs text-[#98a2b3]">{job.start} – {job.current ? 'Present' : job.end}</p>{job.responsibilities && <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#475467]">{job.responsibilities}</p>}</article>)}</div> : <p className={muted}>{p?.experience ? `${p.experience} years of care experience.` : profile.experience || 'Work history has not been added.'}</p>}</Card>
          <Card title="Care services" icon={<Heart size={17} />}><div className="flex flex-wrap gap-2">{services.map(service => <span key={service} className="rounded-full bg-[#fff0f5] px-3 py-1.5 text-xs font-medium text-[#d92358]">{service}</span>)}</div>{!services.length && <p className={muted}>No services displayed.</p>}<div className="mt-4 divide-y divide-[#eaecf0]">{extra?.services.map(service => <article key={service.name} className="py-4 first:pt-0 last:pb-0"><div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-bold text-[#344054]">{service.name}</h4><span className="text-xs text-[#98a2b3]">{service.experience} years experience</span></div><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[#667085]">{service.description}</p>{service.preferredClients && <p className="mt-2 text-xs text-[#667085]"><strong className="font-semibold">Preferred clients:</strong> {service.preferredClients}</p>}{service.additionalInformation && <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[#667085]">{service.additionalInformation}</p>}</article>)}</div></Card>
        </div>
        <aside className="min-w-0 space-y-5">
          <Card title="Availability" icon={<CalendarDays size={17} />}>{extra?.schedule.length ? <dl className="divide-y divide-[#f2f4f7]">{extra.schedule.map(day => <div key={day.day} className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0"><dt className="shrink-0 text-xs font-semibold text-[#475467]">{day.day}</dt><dd className={`text-right text-xs leading-5 ${day.slots.length ? 'text-[#344054]' : 'text-[#98a2b3]'}`}>{day.slots.length ? day.slots.map((slot, index) => <p key={index}>{slot.start} – {slot.end}</p>) : 'Unavailable'}</dd></div>)}</dl> : <p className={`${muted} whitespace-pre-wrap`}>{p?.availability || (data ? 'No availability displayed.' : profile.availability.join(', '))}</p>}{!!extra?.timeOff.length && <div className="mt-4 rounded-lg bg-[#f9fafb] p-3"><h4 className="mb-2 text-xs font-bold text-[#475467]">Time off</h4>{extra.timeOff.map((row, index) => <p key={index} className="mt-1 text-xs leading-5 text-[#667085]">{row.start} – {row.end}</p>)}</div>}</Card>
          <Card title="Qualifications & training" icon={<Award size={17} />}>{qualifications.length ? <div className="space-y-4">{qualifications.map((q, index) => <article key={index} className="border-l-2 border-[#ffe0e9] pl-3"><h4 className="text-sm font-semibold text-[#344054]">{q.title}</h4>{(q.provider || q.date) && <p className="mt-1 text-xs leading-5 text-[#667085]">{[q.provider, q.date].filter(Boolean).join(' · ')}</p>}</article>)}</div> : <p className={muted}>No qualifications displayed.</p>}</Card>
          <Card title="References" icon={<UserRound size={17} />}>{extra?.references.length ? <div className="space-y-3">{extra.references.map((r, index) => <div key={r.id || index} className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f2f4f7] text-xs font-semibold text-[#667085]">{r.contact.split(' ').map(part => part[0]).slice(0, 2).join('')}</span><div><p className="text-sm font-semibold text-[#344054]">{r.contact}</p><p className="mt-0.5 text-xs text-[#667085]">{r.role}</p>{(r.fromDate || r.toDate) && <p className="mt-1 text-xs text-[#667085]">Duration: {r.fromDate || 'Unknown'} to {r.toDate || 'Present'}</p>}{r.documentAvailable && r.id && data?.id && <SharedReferenceDownload caregiverId={data.id} referenceId={r.id} fileName={r.fileName} />}</div></div>)}</div> : <p className={muted}>No references displayed.</p>}</Card>
          {!!data?.verifications.length && <Card title="Verification" icon={<ShieldCheck size={17} />}><div className="flex flex-wrap gap-2">{data.verifications.map(v => <span key={v.kind} className="rounded-full bg-[#ecfdf3] px-2.5 py-1 text-xs font-medium text-[#027a48]">{v.kind.replaceAll('_', ' ')}</span>)}</div></Card>}
        </aside>
        <div className="lg:col-span-2"><Card title={`Reviews${reviews.length ? ` (${reviews.length})` : ''}`} icon={<MessageSquare size={17} />}>{reviews.length ? <div className="grid gap-4 sm:grid-cols-2">{reviews.map((review, index) => <ReviewCard key={index} rating={review.rating} body={review.body} response={review.response} responseLabel="Caregiver response" date={new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} />)}</div> : <p className={muted}>No published reviews yet.</p>}</Card></div>
      </div>
    </div>
    {(onContact || onFavouriteChange) && <footer className="sticky bottom-0 z-10 flex flex-wrap justify-end gap-3 border-t border-[#eaecf0] bg-white px-5 py-4 sm:px-6">{onFavouriteChange && <button type="button" aria-pressed={saved} onClick={() => onFavouriteChange(!saved, profile)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#ffc1d4] px-4 text-sm font-semibold text-[#ff2f68] transition hover:bg-[#fff5f8]"><Heart size={16} fill={saved ? 'currentColor' : 'none'} />{saved ? 'Saved caregiver' : 'Save caregiver'}</button>}{onContact && <button type="button" onClick={() => onContact(profile)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#ff2f68] px-5 text-sm font-semibold text-white transition hover:bg-[#e92359]"><MessageSquare size={16} />Contact caregiver</button>}</footer>}
  </>;
}
