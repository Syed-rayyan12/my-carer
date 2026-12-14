"use client";

import { ArrowRight, CalendarDays, Clock3, Heart, MapPin } from "lucide-react";
import DashboardAvatar from "@/components/dashboard/loading/DashboardAvatar";
import type { PublicListing } from "./PublicListingDetails";

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });
const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

function Hearts({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${rating.toFixed(1)} out of 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Heart key={index} size={12} aria-hidden="true" className={index < Math.round(rating) ? "fill-[#ff2f68] text-[#ff2f68]" : "text-[#d0d5dd]"} />
      ))}
    </span>
  );
}

export default function CareRequestCard({ item, onView }: { item: PublicListing; onView: () => void }) {
  const initials = item.postedBy?.split(/\s+/).slice(0, 2).map((word) => word[0]).join("") || "CS";
  const tags = [...new Set([item.contractType ?? "", ...(item.tasks?.split(/[,\n]/) ?? []), ...(item.preferences ?? [])].map((tag) => tag.trim()).filter(Boolean))];
  const visibleTags = tags.slice(0, 5);
  const hours = Number(item.hours);

  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[#ececf0] bg-white p-5 font-nunito text-sm text-[#475467] shadow-[0_8px_24px_rgba(16,25,41,0.08)] sm:p-6">
      <header className="flex flex-wrap items-center gap-3">
        <DashboardAvatar src={item.photo ?? ""} name={item.postedBy ?? "Care seeker"} initials={initials} variant="blush" unoptimized />
        <div className="min-w-0 flex-1">
          <h2 className="break-words font-commissioner text-xl font-bold leading-tight text-[#101929]">{item.title}</h2>
          {item.postedBy && <p className="mt-1">Posted by <span className="font-semibold text-[#c51d50]">{item.postedBy}</span></p>}
        </div>
        {item.createdAt && <time dateTime={item.createdAt} className="rounded-full bg-[#d51e55] px-3 py-1 text-xs font-semibold text-white">Posted {date.format(new Date(item.createdAt))}</time>}
      </header>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {item.location && <p className="flex items-center gap-2"><MapPin size={16} aria-hidden="true" className="shrink-0 text-[#ff2f68]" />{item.location}</p>}
        {item.rating != null && <p className="flex items-center gap-1.5"><Hearts rating={item.rating} /><strong aria-hidden="true">{item.rating.toFixed(1)}</strong><span>({item.reviewCount} reviews)</span></p>}
      </div>
      <p>
        {item.budgetPence != null && <strong className="text-base text-[#c51d50]">{currency.format(item.budgetPence / 100)} / hour</strong>}
        {item.fundingType && <span> ({item.fundingType})</span>}
      </p>
      {(hours > 0 || item.frequency || item.schedule) && (
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
          {Number.isFinite(hours) && hours > 0 && <span className="inline-flex items-center gap-1.5"><Clock3 size={14} aria-hidden="true" className="text-[#ff2f68]" />{hours} {hours === 1 ? "hour" : "hours"} per {item.hoursUnit ?? "visit"}</span>}
          {(item.frequency || item.schedule) && <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} aria-hidden="true" className="shrink-0 text-[#ff2f68]" />{item.frequency || item.schedule}</span>}
        </div>
      )}
      {item.description && <p className="line-clamp-3 break-words leading-6">{item.description}</p>}
      {!!tags.length && (
        <div>
          <h3 className="mb-2 font-bold text-[#101929]">Tasks Required</h3>
          <ul className="flex flex-wrap gap-1.5">
            {visibleTags.map((tag) => <li key={tag} className="min-w-0 break-words rounded-full bg-[#fff1f5] px-2.5 py-1 text-xs font-semibold text-[#ad2452]">{tag}</li>)}
            {tags.length > visibleTags.length && <li className="rounded-full bg-[#fff1f5] px-2.5 py-1 text-xs font-semibold text-[#ad2452]">+{tags.length - visibleTags.length} more</li>}
          </ul>
        </div>
      )}
      {!!item.reviews?.length && (
        <div>
          <h3 className="mb-2 font-bold text-[#101929]">Latest Reviews</h3>
          <ul className="grid gap-2 sm:grid-cols-3">
            {item.reviews.map((review) => (
              <li key={review.id} className="min-w-0 rounded-lg border border-[#f0e8ec] bg-[#fdfafb] p-2.5">
                <div className="mb-1 flex items-center gap-1.5">
                  <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-[#ffe5ee] text-[10px] font-bold text-[#ad2452]">
                    {review.author.split(/\s+/).slice(0, 2).map((word) => word[0]).join("")}
                  </span>
                  <div className="min-w-0">
                    <strong className="block break-words text-xs text-[#101929]">{review.author}</strong>
                    <time dateTime={review.createdAt} className="block text-xs">{date.format(new Date(review.createdAt))}</time>
                  </div>
                </div>
                <Hearts rating={review.rating} />
                <p className="line-clamp-3 break-words text-xs leading-relaxed">{review.body}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-auto">
        <button type="button" onClick={onView} aria-haspopup="dialog" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#d51e55] px-5 font-semibold text-white hover:bg-[#bd1749]">View Profile <ArrowRight size={16} aria-hidden="true" /></button>
      </div>
    </article>
  );
}
