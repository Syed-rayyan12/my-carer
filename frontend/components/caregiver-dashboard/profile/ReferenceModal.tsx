"use client";

import { useState } from "react";
import { UploadCloud } from "lucide-react";
import { useAuth } from "@/components/auth/AuthBoundary";
import { accountApi } from "@/components/auth/auth-client";
import CaregiverModal, { CaregiverModalFooter } from "../shared/CaregiverModal";
import { ProfileField } from "./ProfileSection";
import { uploadCaregiverFile } from "./upload-file";
import type { CaregiverReference } from "./caregiverProfileData";

const acceptedTypes = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
];

function fileIssue(file: File) {
  if (!acceptedTypes.includes(file.type)) return "Choose a PDF, DOCX, JPG or PNG file.";
  if (file.size > 10 * 1024 * 1024) return "The reference must be 10 MB or smaller.";
  return "";
}

export default function ReferenceModal({
  onClose,
  onSave,
  allowSharing,
}: {
  onClose: () => void;
  onSave: (reference: CaregiverReference) => Promise<boolean>;
  allowSharing: boolean;
}) {
  const session = useAuth()!;
  const [draft, setDraft] = useState({ contact: "", relationship: "", email: "", phone: "", fromDate: "", toDate: "" });
  const [file, setFile] = useState<File | null>(null);
  const [shareWithCareSeekers, setShareWithCareSeekers] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return <CaregiverModal title="Add Reference" subtitle="Add referee details or attach a written reference." onClose={onClose}>
    <form onSubmit={async event => {
      event.preventDefault();
      if (busy) return;
      if (!draft.contact.trim() || !draft.relationship.trim() || !draft.fromDate.trim() || !draft.toDate.trim() ||
          (!file && (!draft.email.trim() || !draft.phone.trim()))) {
        setError(file
          ? "Enter the company or referee, relationship, and both duration dates."
          : "Complete the reference details, or attach a written reference.");
        return;
      }
      setBusy(true);
      setError("");
      let documentUploadId: string | undefined;
      try {
        if (file) documentUploadId = (await uploadCaregiverFile(file, "reference", session.csrfToken)).id;
        const saved = await onSave({
          id: crypto.randomUUID(),
          contact: draft.contact.trim(),
          relationship: draft.relationship.trim(),
          email: draft.email.trim(),
          phone: draft.phone.trim(),
          fromDate: draft.fromDate,
          toDate: draft.toDate,
          ...(documentUploadId ? { documentUploadId, fileName: file!.name, shareWithCareSeekers: allowSharing && shareWithCareSeekers } : {}),
        });
        if (!saved && documentUploadId) {
          await accountApi(`platform/uploads/${documentUploadId}`, { method: "DELETE", csrfToken: session.csrfToken }).catch(() => {});
          setError("The reference could not be saved. Please try again.");
        }
      } catch (issue) {
        if (documentUploadId) {
          await accountApi(`platform/uploads/${documentUploadId}`, { method: "DELETE", csrfToken: session.csrfToken }).catch(() => {});
        }
        setError(issue instanceof Error ? issue.message : "Unable to save this reference.");
      } finally {
        setBusy(false);
      }
    }}>
      <fieldset disabled={busy} className="px-6 pb-5 disabled:opacity-60">
        <div className="grid grid-cols-2 gap-4 max-[450px]:grid-cols-1">
          {([
            { key: "contact", label: "Contact", type: "text", required: true },
            { key: "relationship", label: "Relationship", type: "text", required: true },
            { key: "email", label: "Email", type: "email", required: !file },
            { key: "phone", label: "Phone", type: "tel", required: !file },
            { key: "fromDate", label: "Duration From", type: "date", required: true },
            { key: "toDate", label: "Duration To", type: "date", required: true },
          ] as const).map(field => <ProfileField key={field.key} label={field.label} required={field.required} type={field.type} maxLength={200} value={draft[field.key]} onChange={event => setDraft(current => ({ ...current, [field.key]: event.target.value }))} />)}
        </div>
        <label className="mt-5 block rounded-xl border border-dashed border-[#d0d5dd] bg-slate-50 p-4 text-sm">
          <span className="flex items-center gap-2 font-semibold"><UploadCloud size={18} />Upload an existing reference <span className="font-normal text-[#667085]">(optional)</span></span>
          <input type="file" accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx,image/jpeg,.jpg,.jpeg,image/png,.png" className="mt-3 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#ffebf1] file:px-3 file:py-2 file:text-[#d92358]" onChange={event => {
            const next = event.target.files?.[0] ?? null;
            const issue = next ? fileIssue(next) : "";
            setError(issue);
            setFile(issue ? null : next);
            if (issue) event.target.value = "";
          }} />
          <span className="mt-2 block text-xs text-[#667085]">PDF, DOCX, JPG or PNG, up to 10 MB.{file ? ` Selected: ${file.name}` : ""}</span>
        </label>
        {file && allowSharing && <label className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#475467]">
          <input type="checkbox" checked={shareWithCareSeekers} onChange={event => setShareWithCareSeekers(event.target.checked)} className="mt-0.5 size-4 accent-[#ff2f68]" />
          I agree to share this reference document with signed-in care seekers viewing my profile.
        </label>}
        {file && !allowSharing && <p className="mt-4 text-xs leading-5 text-[#667085]">Your current membership keeps reference documents private to you.</p>}
        <p className="mt-3 text-[11px] text-[#667085]">Email and phone are optional when you attach a written reference. Without sharing consent, the document remains private to you.</p>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      </fieldset>
      <CaregiverModalFooter label={busy ? "Saving..." : "Add Reference"} disabled={busy || !!error} onClose={onClose} />
    </form>
  </CaregiverModal>;
}
