import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import CaregiverModal, { CaregiverModalFooter } from "../shared/CaregiverModal";
import { ProfileField } from "./ProfileSection";
import type { CaregiverQualification } from "./caregiverProfileData";

export default function QualificationModal({
  qualification,
  onClose,
  onSave,
}: {
  qualification?: CaregiverQualification;
  onClose: () => void;
  onSave: (qualification: CaregiverQualification) => void;
}) {
  const [name, setName] = useState(qualification?.name ?? "");
  const [institution, setInstitution] = useState(qualification?.institution ?? "");
  const [year, setYear] = useState(qualification?.year ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const editing = !!qualification;

  return <CaregiverModal title={editing ? "Edit Qualification" : "Add Qualification"} onClose={onClose}>
    <form onSubmit={event => {
      event.preventDefault();
      if (!editing && !file) { setError("Choose a certificate file."); return; }
      if (!name.trim() || !institution.trim() || !year) return;
      onSave({
        id: qualification?.id ?? crypto.randomUUID(),
        name: name.trim(),
        institution: institution.trim(),
        year,
        fileName: file?.name ?? qualification?.fileName ?? "",
        ...(qualification?.fileUrl ? { fileUrl: qualification.fileUrl } : {}),
        ...(file ? { local: true } : qualification?.local === undefined ? {} : { local: qualification.local }),
      });
    }}>
      <div className="space-y-4 px-6 pb-5">
        <ProfileField label="Qualification Name" required maxLength={200} placeholder="e.g. Care Certificate" value={name} onChange={event => setName(event.target.value)} />
        <ProfileField label="Institution" required maxLength={200} value={institution} onChange={event => setInstitution(event.target.value)} />
        <ProfileField label="Year Obtained" required type="number" min={1950} max={new Date().getFullYear()} step={1} value={year} onChange={event => setYear(event.target.value)} />
        <div>
          <p className="mb-2 text-sm">Certificate</p>
          <button type="button" onClick={() => ref.current?.click()} className="flex min-h-[120px] w-full flex-col items-center justify-center gap-2 rounded-lg border border-[#d0d5dd] px-4">
            <UploadCloud size={23} className="text-[#ff2f68]" />
            <span className="max-w-full break-all text-sm font-semibold">{file?.name ?? qualification?.fileName ?? "Choose file"}</span>
            <span className="text-xs text-[#667085]">PDF, JPG or PNG up to 10 MB</span>
          </button>
          <input ref={ref} type="file" accept="application/pdf,image/jpeg,image/png" className="hidden" aria-label="Choose certificate file" onChange={event => {
            const selected = event.target.files?.[0];
            if (!selected) return;
            if (!["application/pdf", "image/jpeg", "image/png"].includes(selected.type) || selected.size > 10 * 1024 * 1024) {
              setError("Choose a PDF, JPG or PNG up to 10 MB.");
              setFile(null);
            } else {
              setError("");
              setFile(selected);
            }
            event.target.value = "";
          }} />
          <p className="mt-2 text-[11px] leading-5 text-[#98a2b3]">Certificate file uploads and verification are not connected yet.</p>
        </div>
        {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      </div>
      <CaregiverModalFooter label={editing ? "Save Changes" : "Add Qualification"} disabled={!!error} onClose={onClose} />
    </form>
  </CaregiverModal>;
}
