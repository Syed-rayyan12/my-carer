"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Plus } from "lucide-react";
import { useCareRequirements, type CareRequirement, type RequirementInput } from "./CareRequirementsContext";

const careTypes = ["Dementia Care", "Elderly Care", "Personal Care", "Companionship", "Respite Care", "Post-surgery Support", "Live-in Care", "Child Care", "Other"];
const additionalPreferences = ["Dementia experience", "Mobility assistance", "Personal care", "Medication support", "Companionship", "Live-in care"];

function ChoiceGroup({ legend, options, selected, onSelect, multiple = false }: { legend: string; options: string[]; selected: string[]; onSelect: (value: string) => void; multiple?: boolean }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-nunito text-base font-semibold text-black">{legend}</legend>
      <div className="flex flex-wrap gap-2">{options.map(option => {
        const active = selected.includes(option);
        return <button key={option} type="button" aria-pressed={active} className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border px-4 py-1.5 font-nunito text-base font-medium transition-colors ${active ? "border-[#ff2f68] bg-[#ffebf1] text-[#ff2f68]" : "border-[#e5e2dc] bg-white text-[#64716b] hover:border-[#ff9bb5]"}`} onClick={() => onSelect(option)}>{multiple && active && <Check size={15} />}{option}</button>;
      })}</div>
    </fieldset>
  );
}

export default function CareRequirementForm({ requirement }: { requirement?: CareRequirement }) {
  const router = useRouter();
  const { createRequirement, updateRequirement, storageError, ready } = useCareRequirements();
  const [careType, setCareType] = useState(requirement?.careType ?? "");
  const [location, setLocation] = useState(requirement?.location ?? "");
  const [recipient, setRecipient] = useState(requirement?.recipient ?? "Parent");
  const [startDate, setStartDate] = useState(requirement?.startDate ?? "");
  const [frequency, setFrequency] = useState(requirement?.frequency ?? "Weekly");
  const [times, setTimes] = useState(requirement?.preferredTimes ?? ["Morning"]);
  const [hoursUnit, setHoursUnit] = useState<CareRequirement["hoursUnit"]>(requirement?.hoursUnit ?? "visit");
  const maxHours = { visit: 24, week: 168, month: 744 }[hoursUnit];
  const [hours, setHours] = useState(requirement?.hours ?? "");
  const [budget, setBudget] = useState(requirement?.budget ?? "20");
  const [description, setDescription] = useState(requirement?.description ?? "");
  const [preferences, setPreferences] = useState(requirement?.preferences ?? []);
  const [contractType, setContractType] = useState(requirement?.contractType ?? "");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editedValue, setEditedValue] = useState("");
  const customPreferences = preferences.filter(value => !additionalPreferences.includes(value));
  const duplicate = [...additionalPreferences, ...customPreferences].some(
    value => value !== editing && value.toLowerCase() === editedValue.trim().toLowerCase()
  );

  function updatePreference() {
    if (!editedValue.trim() || duplicate) return;
    setPreferences(current => current.map(value => value === editing ? editedValue.trim() : value));
    setEditing(null);
  }

  function addPreference() {
    const value = draft.trim();
    if (!value) return;
    const match = [...additionalPreferences, ...customPreferences].find(option => option.toLowerCase() === value.toLowerCase());
    if (!preferences.includes(match ?? value)) {
      if (preferences.length >= 30) {
        setError("Remove a preference before adding another.");
        return;
      }
      togglePreference(match ?? value);
    }
    setError("");
    setDraft("");
  }

  const [error, setError] = useState("");

  function togglePreference(value: string) { setPreferences(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value]); }
  function toggleTime(value: string) { setTimes(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value]); }

  return (
    <form className="overflow-hidden rounded-[11px] border border-[#d9d9d9] bg-white" onSubmit={async event => {
      event.preventDefault();
      if (!ready) return;
      if (editing !== null) return;
      if (draft.trim()) { setError("Add your preference with + or clear the field before saving."); return; }
      if (!location.trim()) { setError("Please enter a location."); return; }
      if (!times.length) { setError("Please choose at least one preferred time."); return; }
      if (!/^\d+(?:\.\d{1,2})?(?:[–-]\d+(?:\.\d{1,2})?)?$/.test(budget.trim()) || budget.trim().split(/[–-]/).some(value => Number(value) <= 0)) { setError("Enter a positive hourly budget, such as 20 or 18–22."); return; }
      const recipientName = ({ Myself: "Myself", Parent: "Mum", Partner: "My Partner", Child: "My Child", Other: "a Loved One" } as Record<string, string>)[recipient];
      const unchangedSchedule = requirement && requirement.frequency === frequency && requirement.hours === hours && requirement.hoursUnit === hoursUnit && requirement.preferredTimes.join() === times.join();
      const input: RequirementInput = {
        title: requirement && requirement.careType === careType && requirement.recipient === recipient ? requirement.title : `${careType} for ${recipientName}`,
        careType, location: location.trim(), recipient, contractType: contractType || undefined, startDate, frequency, preferredTimes: times, hours, hoursUnit, budget: budget.trim(), description: description.trim(), preferences,
        schedule: unchangedSchedule ? requirement.schedule : `${frequency}: ${times.join(", ")} · ${Number(hours)} ${Number(hours) === 1 ? "hour" : "hours"} per ${hoursUnit}`,
      };
      const saved = requirement ? await updateRequirement(requirement.id, input) : await createRequirement(input);
      if (!saved) return;
      router.push("/care-seeker-dashboard/care-requirements");
    }}>
      <div className="grid grid-cols-2 gap-x-6 gap-y-6 px-5 pt-7 pb-9 max-[700px]:grid-cols-1">
        <label className="flex min-w-0 flex-col gap-1.5 font-nunito text-base font-semibold text-black" htmlFor="requirement-care-type">What type of care do you need?
          <select id="requirement-care-type" className="h-[46px] w-full appearance-none rounded-lg border border-[#e5e2dc] bg-white px-3.5 font-nunito text-sm font-normal text-[#525252] outline-none focus:border-[#ff2f68] focus:ring-2 focus:ring-[#ff2f68]/10" required value={careType} onChange={event => setCareType(event.target.value)}><option value="" disabled aria-label="Choose a care type" />{careTypes.map(type => <option key={type} value={type}>{type}</option>)}</select>
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 font-nunito text-base font-semibold text-black" htmlFor="requirement-location">Location
          <input id="requirement-location" className="h-[46px] w-full rounded-lg border border-[#e5e2dc] px-3.5 text-sm font-normal text-[#525252] outline-none placeholder:text-[#9ca3af] focus:border-[#ff2f68] focus:ring-2 focus:ring-[#ff2f68]/10" placeholder="Enter postcode or location" autoComplete="address-level2" required value={location} onChange={event => setLocation(event.target.value)} />
        </label>
        <ChoiceGroup legend="Who needs care?" options={["Myself", "Parent", "Partner", "Child", "Other"]} selected={[recipient]} onSelect={setRecipient} />
        <ChoiceGroup legend="Contract type" options={["Permanent", "Temporary", "Fixed-term"]} selected={[contractType]} onSelect={value => setContractType(value === contractType ? "" : value)} />
        <label className="flex min-w-0 flex-col gap-1.5 font-nunito text-base font-semibold text-black" htmlFor="requirement-start-date">When do you need care?
          <input id="requirement-start-date" type="date" className="h-[46px] w-full rounded-lg border border-[#e5e2dc] px-3.5 text-sm font-normal text-[#525252] outline-none focus:border-[#ff2f68] focus:ring-2 focus:ring-[#ff2f68]/10" required value={startDate} onChange={event => setStartDate(event.target.value)} />
        </label>
        <ChoiceGroup legend="How often do you need care?" options={["Daily", "Weekly", "One-off", "Flexible"]} selected={[frequency]} onSelect={setFrequency} />
        <div className="col-span-2 max-[700px]:col-span-1"><ChoiceGroup legend="Preferred Times" options={["Morning", "Afternoon", "Evening", "Overnight"]} selected={times} onSelect={toggleTime} multiple /></div>
        <div><label className="flex flex-col gap-1.5 font-nunito text-base font-semibold text-black" htmlFor="requirement-hours">How many hours?</label>
          <div className="mt-1.5 flex gap-2">
            <input id="requirement-hours" type="number" min="0.5" max={maxHours} step="0.5" className="h-[46px] min-w-0 flex-1 rounded-lg border border-[#e5e2dc] px-3.5 text-sm font-normal text-[#525252] outline-none placeholder:text-[#525252] focus:border-[#ff2f68] focus:ring-2 focus:ring-[#ff2f68]/10" placeholder="Enter hours" required value={hours} onChange={event => setHours(event.target.value)} aria-describedby="requirement-hours-hint" />
            <select aria-label="Hours period" value={hoursUnit}
              className="h-[46px] rounded-lg border border-[#e5e2dc] bg-white px-3 text-sm focus:border-[#ff2f68]"
              onChange={event => setHoursUnit(event.target.value as CareRequirement["hoursUnit"])}>
              <option value="visit">Per visit</option>
              <option value="week">Per week</option>
              <option value="month">Per month</option>
            </select>
          </div>
          <p id="requirement-hours-hint" className="mt-1.5 font-nunito text-xs text-[#8d9692]">0.5 to {maxHours} hours per {hoursUnit}, in half-hour steps.</p></div>
        <div><label className="mb-1.5 block font-nunito text-base font-semibold text-black" htmlFor="requirement-budget">Budget</label><div className="flex h-[46px] items-center gap-0.5 rounded-lg border border-[#e5e2dc] px-3.5 text-sm text-[#525252] focus-within:border-[#ff2f68] focus-within:ring-2 focus-within:ring-[#ff2f68]/10"><span aria-hidden="true">£</span><input id="requirement-budget" className="w-full min-w-0 bg-transparent outline-none" inputMode="decimal" required value={budget} onChange={event => setBudget(event.target.value)} aria-describedby="requirement-budget-hint" /></div><p id="requirement-budget-hint" className="mt-1.5 font-nunito text-xs text-[#8d9692]">Per hour</p></div>
        <label className="col-span-2 flex flex-col gap-1.5 font-nunito text-base font-semibold text-black max-[700px]:col-span-1" htmlFor="requirement-description">Tell us more about your requirements<textarea id="requirement-description" className="min-h-[116px] w-full resize-y rounded-lg border border-[#e5e2dc] px-3.5 py-3 font-nunito text-sm font-normal text-[#525252] outline-none placeholder:text-[#525252] focus:border-[#ff2f68] focus:ring-2 focus:ring-[#ff2f68]/10" placeholder="Please provide any additional information that could help caregivers understand the support you need." maxLength={4000} value={description} onChange={event => setDescription(event.target.value)} /><span className="self-end text-sm font-normal text-[#525252]">{description.length} / 4,000 characters</span></label>
        <fieldset className="col-span-2 pt-1 max-[700px]:col-span-1"><legend className="mb-3 font-nunito text-base font-semibold text-black">Additional Preferences</legend><div className="grid grid-cols-3 gap-x-5 gap-y-2 max-[1000px]:grid-cols-2 max-[500px]:grid-cols-1">{additionalPreferences.map(preference => <label key={preference} className="flex items-center gap-2.5 font-nunito text-base font-normal text-[#525252]"><input type="checkbox" className="size-4 rounded border-[#64716b] accent-[#ff2f68]" disabled={preferences.length >= 30 && !preferences.includes(preference)} checked={preferences.includes(preference)} onChange={() => togglePreference(preference)} /><span className="break-all">{preference}</span></label>)}</div>
          {customPreferences.map(preference => (
            <div key={preference} className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-[#fff5f8] px-3 py-2 text-sm">
              {editing === preference ? (
                <>
                  <input autoFocus aria-label="Edit preference" maxLength={100}
                    className="min-w-0 flex-1 basis-48 rounded-lg border border-[#e5e2dc] bg-white px-3 py-2"
                    value={editedValue} onChange={event => setEditedValue(event.target.value)}
                    onKeyDown={event => {
                      if (event.nativeEvent.isComposing) return;
                      if (event.key === "Enter") {
                        event.preventDefault();
                        updatePreference();
                      }
                      if (event.key === "Escape") setEditing(null);
                    }} />
                  <button type="button" className="font-semibold text-[#ad2452] disabled:opacity-50"
                    disabled={!editedValue.trim() || duplicate} onClick={updatePreference}>Update</button>
                  <button type="button" onClick={() => setEditing(null)}>Cancel</button>
                  {duplicate && <span role="alert" className="w-full text-red-700">This preference already exists.</span>}
                </>
              ) : (
                <>
                  <span className="min-w-0 flex-1 wrap-anywhere">{preference}</span>
                  <button type="button" aria-label={"Edit " + preference} disabled={editing !== null}
                    className="py-1 font-semibold text-[#ad2452] disabled:opacity-50"
                    onClick={() => { setEditing(preference); setEditedValue(preference); }}>Edit</button>
                  <button type="button" aria-label={"Delete " + preference} className="py-1 font-semibold text-red-700"
                    onClick={() => setPreferences(current => current.filter(value => value !== preference))}>Delete</button>
                </>
              )}
            </div>
          ))}
          <div className="mt-4 flex gap-2">
            <input aria-label="Custom preference" placeholder="Add a preference" maxLength={100}
              className="min-w-0 flex-1 rounded-lg border border-[#e5e2dc] px-3 text-sm focus:border-[#ff2f68]"
              value={draft} onChange={event => setDraft(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  addPreference();
                }
              }} />
            <button type="button" aria-label="Add preference" disabled={!draft.trim()}
              className="grid size-11 place-items-center rounded-lg bg-[#ff2f68] text-white disabled:opacity-50"
              onClick={addPreference}><Plus size={20} /></button>
          </div>
          <p className="mt-1 text-sm text-[#525252]">{preferences.length} / 30 selected. {editing !== null && "Update or cancel your edit before saving."}</p>
        </fieldset>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-4 border-t border-[#e5e2dc] px-5 py-4">
        <p className="mr-auto max-w-lg font-nunito text-xs text-[#525252]">Your open request appears on the public Care Seekers page. Leave contact details and private care information out of the listing.</p>
        {error && <p role="alert" className="mr-auto font-nunito text-sm text-red-600">{error}</p>}
        {storageError && <p role="status" className="mr-auto font-nunito text-xs text-amber-700">Browser storage is unavailable. Changes will only last for this session.</p>}
        <button type="submit" disabled={!ready || editing !== null} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#ff2f68] px-5 py-3 font-nunito text-sm font-semibold text-white hover:bg-[#e92359] disabled:cursor-wait disabled:opacity-60">{requirement ? "Save Changes" : "Post Care Requirement"}<ArrowRight size={16} /></button>
      </div>
    </form>
  );
}
