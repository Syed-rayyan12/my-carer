import { useState } from "react";
import { Trash2 } from "lucide-react";
import CaregiverModal from "../shared/CaregiverModal";

export default function RemoveApplicationModal({ onClose, onRemove }: { onClose: () => void; onRemove: () => Promise<boolean> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    setBusy(true);
    setError("");
    try {
      if (!(await onRemove())) setError("Unable to remove application. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return <CaregiverModal width="small" onClose={() => { if (!busy) onClose(); }}>
    <div className="px-6 pb-6 text-center">
      <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-[#fef3f2] text-[#f04438]"><Trash2 size={24} /></span>
      <h2 className="font-jakarta text-lg font-bold">Remove Application?</h2>
      <p className="mt-2 mb-6 text-sm leading-6 text-[#667085]">Remove this withdrawn application from your list? Its application history will be retained.</p>
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      <div className="flex gap-2">
        <button type="button" autoFocus disabled={busy} onClick={onClose} className="flex-1 rounded-lg border border-[#d0d5dd] py-2.5 text-sm font-semibold">Cancel</button>
        <button type="button" disabled={busy} onClick={() => void remove()} className="flex-1 rounded-lg bg-[#df241c] py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Removing…" : "Remove"}</button>
      </div>
    </div>
  </CaregiverModal>;
}
