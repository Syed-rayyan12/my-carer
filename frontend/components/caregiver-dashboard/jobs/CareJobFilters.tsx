import { useState } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { defaultCareJobFilters, type CareJobFilters as Filters } from "./caregiverJobsData";

const types = ["Elderly Care", "Dementia Care", "Personal Care", "Companionship", "Disability Care", "Respite Care", "Mobility Support"];
export default function CareJobFilters({ filters, customCareTypes, onAddCareType, onRemoveCareType, onChange }: { filters: Filters; customCareTypes: string[]; onAddCareType: (name: string) => Promise<boolean>; onRemoveCareType: (name: string) => Promise<boolean>; onChange: (filters: Filters) => void }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const careTypes = [...types, ...customCareTypes.filter(type => !types.some(item => item.toLowerCase() === type.toLowerCase()))];
  async function addType() {
    const value = name.trim().replace(/\s+/g, " ");
    if (!value || /[,\r\n]/.test(value)) { setError("Enter a care type name without commas."); return; }
    if (careTypes.some(type => type.toLowerCase() === value.toLowerCase())) { setError("This care type already exists."); return; }
    setBusy(true);
    setError("");
    try {
      if (await onAddCareType(value)) { setName(""); setAdding(false); }
      else setError("Unable to add care type. Please try again.");
    } finally { setBusy(false); }
  }
  async function removeType(type: string) {
    setBusy(true);
    setError("");
    try {
      if (await onRemoveCareType(type)) onChange({ ...filters, careTypes: filters.careTypes.filter(item => item !== type) });
      else setError("Unable to remove care type. Please try again.");
    } finally { setBusy(false); }
  }
  return <aside className="overflow-hidden rounded-xl border border-[#eaecf0] bg-white"><header className="flex items-center justify-between border-b border-[#eaecf0] px-5 py-5"><h2 className="text-sm font-bold">Filters</h2><button type="button" onClick={() => onChange(defaultCareJobFilters)} className="text-xs text-[#98a2b3] hover:text-[#ff2f68]">Clear all</button></header><div className="space-y-6 p-5"><fieldset>
        <legend className="mb-3 w-full text-xs font-semibold text-[#667085]"><span className="flex items-center justify-between">Care Type<button type="button" aria-label="Add care type" aria-expanded={adding} onClick={() => { setAdding(!adding); setError(""); }} className="rounded-md border border-[#ff2f68] p-1 text-[#ff2f68]"><Plus size={16} /></button></span></legend>
        {adding && <div className="mb-3 flex flex-wrap gap-2"><input aria-label="New care type" maxLength={100} value={name} onChange={event => setName(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); if (!busy) void addType(); } }} placeholder="Enter care type" className="min-w-0 w-full rounded-md border border-[#d9d9d9] px-2 py-2 text-sm"/><button type="button" disabled={busy} onClick={() => void addType()} className="rounded-md bg-[#ff2f68] px-3 py-1.5 text-sm text-white disabled:opacity-50">Add</button><button type="button" onClick={() => { setAdding(false); setError(""); }} className="px-2 text-sm text-[#667085]">Cancel</button></div>}
        <div className="flex flex-col gap-2.5">{careTypes.map(type => <div key={type} className="flex items-center justify-between gap-2"><label className="flex min-w-0 cursor-pointer items-center gap-2.5 text-sm text-[#475467]"><input type="checkbox" className="size-4 shrink-0 rounded border-[#64716b] accent-[#ff2f68]" checked={filters.careTypes.includes(type)} onChange={event => onChange({ ...filters, careTypes: event.target.checked ? [...filters.careTypes, type] : filters.careTypes.filter(item => item !== type) })} /><span className="break-words">{type}</span></label>{!types.includes(type) && <button type="button" disabled={busy} aria-label={`Remove ${type}`} onClick={() => void removeType(type)} className="shrink-0 p-1 text-[#f04438] disabled:opacity-50"><Trash2 size={15} /></button>}</div>)}</div>
        {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
</fieldset><label className="block text-xs font-semibold text-[#667085]">Location<div className="mt-2 flex h-10 items-center gap-2 rounded-lg border border-[#d0d5dd] px-3"><MapPin size={15} /><input type="search" value={filters.location} onChange={event => onChange({ ...filters, location: event.target.value })} placeholder="Enter location…" className="w-full min-w-0 text-xs font-normal text-[#344054] outline-none placeholder:text-[#98a2b3]" /></div></label>{([{ key: "distance", label: "Distance", options: [["5", "Within 5 miles"], ["10", "Within 10 miles"], ["25", "Within 25 miles"]] }, { key: "pay", label: "Pay Rate", options: [["15", "£15+ / hour"], ["18", "£18+ / hour"], ["20", "£20+ / hour"]] }, { key: "mileage", label: "Mileage / Travel Rate", options: [["45", "45p+ per mile"], ["55", "55p+ per mile"]] }] as const).map(field => <label key={field.key} className="block text-xs font-semibold text-[#667085]">{field.label}<select value={filters[field.key]} onChange={event => onChange({ ...filters, [field.key]: event.target.value })} className="mt-2 h-10 w-full rounded-lg border border-[#d0d5dd] bg-white px-3 text-xs font-normal text-[#475467] outline-none focus:border-[#ff2f68]"><option value="">Any</option>{field.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>)}<fieldset><legend className="mb-2 text-xs font-semibold text-[#667085]">Job Type</legend><div className="flex flex-wrap gap-2">{["Part-time", "Full-time", "Flexible"].map(type => <button key={type} type="button" aria-pressed={filters.jobTypes.includes(type)} onClick={() => onChange({ ...filters, jobTypes: filters.jobTypes.includes(type) ? filters.jobTypes.filter(item => item !== type) : [...filters.jobTypes, type] })} className={`rounded-full border px-3 py-2 text-xs ${filters.jobTypes.includes(type) ? "border-[#ff2f68] bg-[#fff0f5] text-[#ff2f68]" : "border-[#d0d5dd]"}`}>{type}</button>)}</div></fieldset><p className="text-[10px] leading-4 text-[#98a2b3]">Distance is measured from Manchester for these sample jobs.</p></div></aside>; }
