import { Heart } from "lucide-react";
import type { ReactNode } from "react";

export function ReviewHearts({ rating, size = 16 }: { rating: number; size?: number }) {
  return <span role="img" aria-label={`${rating} out of 5`} className="inline-flex shrink-0 items-center gap-1">
    {Array.from({ length: 5 }, (_, index) => <Heart key={index} size={size} aria-hidden="true" className={index < Math.round(rating) ? "fill-[#ff2f68] text-[#ff2f68]" : "fill-[#f3e9ed] text-[#e5d7de]"} />)}
  </span>;
}

export default function ReviewCard({ rating, body, name, date, response, responseLabel = "Response", children }: {
  rating: number; body: string; name?: string; date?: string; response?: string | null; responseLabel?: string; children?: ReactNode;
}) {
  return <article className="min-w-0 rounded-xl border border-[#f1dce5] bg-gradient-to-br from-white to-[#fff8fa] p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2"><ReviewHearts rating={rating} /><span className="text-xs font-semibold text-[#a52b53]">{rating} / 5</span></div>
      {date && <span className="text-xs text-[#667085]">{date}</span>}
    </div>
    {name && <h4 className="mt-2 break-words text-sm font-semibold text-[#344054]">{name}</h4>}
    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#475467]">{body}</p>
    {response && <div className="mt-3 rounded-lg border-l-2 border-[#ff9ebd] bg-white p-3"><p className="text-xs font-semibold text-[#b6204c]">{responseLabel}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[#667085]">{response}</p></div>}
    {children}
  </article>;
}

export function ReviewSavedCard({ rating, body, name, onClose }: { rating: number; body: string; name?: string; onClose: () => void }) {
  return <section role="status" className="mb-6 rounded-2xl border border-[#f4c8d8] bg-[#fff5f8] p-5 sm:p-6">
    <div className="mb-4 flex items-center gap-3"><span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-white text-[#ff2f68]"><Heart size={24} fill="currentColor" /><Heart size={10} fill="currentColor" className="absolute right-0 top-0 text-[#ff86ab]" /></span><div><h2 className="font-commissioner text-xl font-bold text-[#202925]">Review saved!</h2><p className="mt-1 text-sm text-[#667085]">Thank you for sharing your care experience.</p></div></div>
    <ReviewCard rating={rating} body={body} name={name} />
    <button type="button" onClick={onClose} className="mt-4 inline-flex rounded-lg bg-[#ff2f68] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e92359]">Done</button>
  </section>;
}
