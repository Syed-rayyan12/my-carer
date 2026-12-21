"use client";

import { useState } from "react";
import { Download, Plus, Trash2, UsersRound } from "lucide-react";
import { accountFile } from "@/components/auth/auth-client";
import ProfileSection from "./ProfileSection";
import { caregiverReferenceContact, type CaregiverReference } from "./caregiverProfileData";

function ReferenceDocumentButton({ uploadId, fileName }: { uploadId: string; fileName: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return <div className="mt-3">
    <button type="button" disabled={busy} onClick={async () => {
      setBusy(true);
      setError("");
      try {
        const blob = await accountFile(`platform/uploads/${uploadId}`);
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = fileName;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (issue) {
        setError(issue instanceof Error ? issue.message : "Unable to download reference.");
      } finally {
        setBusy(false);
      }
    }} className="inline-flex items-center gap-2 rounded-lg border border-[#ff2f68] px-3 py-2 text-xs font-semibold text-[#ff2f68] disabled:opacity-60">
      <Download size={14} />{busy ? "Downloading..." : `Download ${fileName}`}
    </button>
    {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
  </div>;
}

export default function ReferencesSection({ references, onAdd, onDelete }: {
  references: CaregiverReference[];
  onAdd: () => void;
  onDelete: (reference: CaregiverReference) => void;
}) {
  return <ProfileSection id="references" title="References" description="Add referee details or upload written references." action={references.length ? <button type="button" className="inline-flex items-center gap-1 rounded-lg border border-[#ff2f68] px-3 py-1.5 text-xs text-[#ff2f68]" onClick={onAdd}><Plus size={14} />Add Reference</button> : undefined}>
    {references.length ? <div>{references.map(item => <div key={item.id} className="flex items-start justify-between gap-3 border-b border-[#eaecf0] px-6 py-5 last:border-0">
      <div>
        <h3 className="text-sm font-bold">{caregiverReferenceContact(item)}</h3>
        <p className="mt-1 text-xs text-[#667085]">{item.relationship}</p>
        {(item.email || item.phone) && <p className="mt-2 break-all text-xs text-[#667085]">{[item.email, item.phone].filter(Boolean).join(" · ")}</p>}
        {(item.fromDate || item.toDate) ? <p className="mt-1 text-xs text-[#667085]">Duration: <time dateTime={item.fromDate}>{item.fromDate || "Unknown"}</time> to <time dateTime={item.toDate}>{item.toDate || "Present"}</time></p> : item.date && <p className="mt-1 text-xs text-[#667085]">Date: <time dateTime={item.date}>{item.date}</time></p>}
        {item.documentUploadId && item.fileName && <>
          <ReferenceDocumentButton uploadId={item.documentUploadId} fileName={item.fileName} />
          <p className="mt-1 text-[10px] text-[#667085]">{item.shareWithCareSeekers ? "Shared with care seekers viewing your profile" : "Private reference document"}</p>
        </>}
      </div>
      <button type="button" aria-label={`Delete reference ${caregiverReferenceContact(item)}`} onClick={() => onDelete(item)} className="rounded p-1 text-[#ef3025]"><Trash2 size={16} /></button>
    </div>)}</div> : <div className="flex min-h-[290px] flex-col items-center justify-center px-6 py-10 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-[#fff0f5] text-[#ff2f68]"><UsersRound size={23} /></span>
      <h3 className="text-sm font-bold">Add Your References</h3>
      <p className="mt-2 mb-5 max-w-[330px] text-xs leading-5 text-[#98a2b3]">Add referee details or a written reference from a former client or care agency.</p>
      <button type="button" className="inline-flex items-center gap-2 rounded-lg bg-[#ff2f68] px-4 py-2.5 text-sm font-semibold text-white" onClick={onAdd}><Plus size={16} />Add Reference</button>
    </div>}
  </ProfileSection>;
}
