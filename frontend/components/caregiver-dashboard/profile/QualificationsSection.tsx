import { Award, FileText, Pencil, Plus, Trash2 } from "lucide-react";
import ProfileSection from "./ProfileSection";
import type { CaregiverQualification } from "./caregiverProfileData";

export default function QualificationsSection({ qualifications, onAdd, onEdit, onDelete }: {
  qualifications: CaregiverQualification[];
  onAdd: () => void;
  onEdit: (qualification: CaregiverQualification) => void;
  onDelete: (qualification: CaregiverQualification) => void;
}) {
  return <ProfileSection id="qualifications" title="Qualifications" description="Certificates are checked during verification." action={<button type="button" onClick={onAdd} className="inline-flex items-center gap-1 rounded-lg border border-[#ff2f68] px-3 py-1.5 text-xs text-[#ff2f68]"><Plus size={14} />Add Qualification</button>}>
    {qualifications.map(item => <div key={item.id} className="flex flex-wrap items-center gap-3 border-b border-[#eaecf0] px-6 py-4 last:border-0">
      <span className="flex size-9 items-center justify-center rounded-lg bg-[#fdf0f7] text-[#ff2f68]"><Award size={20} /></span>
      <div className="min-w-[160px] flex-1">
        <h3 className="text-sm font-bold">{item.name}</h3>
        <p className="text-xs text-[#98a2b3]">{item.institution} · {item.year}</p>
      </div>
      <span className="inline-flex max-w-full items-center gap-1 rounded bg-[#f8fafc] px-2 py-1 text-xs text-[#667085]" title={item.local ? "Certificate file is not uploaded" : "Certificate details"}>
        <FileText size={13} className="shrink-0" /><span className="max-w-[180px] truncate">{item.fileName || "No certificate"}</span>
      </span>
      <button type="button" aria-label={`Edit ${item.name}`} onClick={() => onEdit(item)} className="rounded p-1 text-[#ff2f68]"><Pencil size={16} /></button>
      <button type="button" aria-label={`Delete ${item.name}`} onClick={() => onDelete(item)} className="rounded p-1 text-[#ef3025]"><Trash2 size={16} /></button>
    </div>)}
    {!qualifications.length && <p className="p-6 text-sm text-[#98a2b3]">Add a qualification to show your care training.</p>}
  </ProfileSection>;
}
