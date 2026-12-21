import { ReviewHearts } from "@/components/platform/ReviewCard";
import DashboardAvatar from "../loading/DashboardAvatar";
import type { dashboardReviews } from "./reviewsData";

export default function ReviewRow({ review }: { review: typeof dashboardReviews[number] }) {
  return <article className="flex min-h-28 items-start gap-4 mx-4 my-3 rounded-xl border border-[#f1dce5] bg-[#fff8fa] px-4 py-5 sm:mx-6 max-[550px]:px-4"><DashboardAvatar src={review.image} name={review.name} initials={review.initials} variant="blush" className="size-10" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-jakarta text-[14px] font-semibold text-[#101929]">{review.name}</h2><span className="font-jakarta text-xs font-normal text-[#667085]">{review.time}</span></div><div className="mt-1 flex flex-wrap items-center gap-2"><ReviewHearts rating={review.rating} /><span className="font-jakarta text-xs text-[#667085]">· {review.careType}</span></div><p className="mt-2 font-jakarta whitespace-pre-wrap break-words text-sm leading-relaxed text-[#344054]">{review.message}</p></div></article>;
}
