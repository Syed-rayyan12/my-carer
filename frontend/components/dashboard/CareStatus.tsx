export default function CareStatus({ label }: { label: "Live" | "Accepted" | "Closed" | "Completed" }) {
  const positive = label === "Live" || label === "Accepted";
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-nunito text-sm font-semibold ${positive ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
