import { useRef, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { useAuth } from "@/components/auth/AuthBoundary";
import CaregiverModal, { CaregiverModalFooter } from "../shared/CaregiverModal";
import { uploadCaregiverFile } from "./upload-file";

const maxPhotoBytes = 4 * 1024 * 1024;

export default function PhotoModal({ photo, initials, onClose, onSave }: {
  photo: string;
  initials: string;
  onClose: () => void;
  onSave: (photo: string) => Promise<boolean>;
}) {
  const session = useAuth();
  const [draft, setDraft] = useState(photo);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const version = useRef(0);

  function choosePhoto(selected: File) {
    const currentVersion = ++version.current;
    setSaveError("");
    if (!["image/jpeg", "image/png"].includes(selected.type) || selected.size > maxPhotoBytes) {
      setLoading(false);
      setError("Choose a JPG or PNG up to 4 MB.");
      return;
    }

    setLoading(true);
    setError("");
    const fail = (message: string) => {
      if (currentVersion !== version.current) return;
      setLoading(false);
      setError(message);
    };
    const reader = new FileReader();
    reader.onerror = () => fail("Unable to read this file.");
    reader.onload = () => {
      if (currentVersion !== version.current) return;
      const preview = reader.result;
      if (typeof preview !== "string") {
        fail("Unable to read this file.");
        return;
      }
      const image = new window.Image();
      image.onload = () => {
        if (currentVersion !== version.current) return;
        if (image.width < 400 || image.height < 400) {
          fail("Choose a photo at least 400 × 400px.");
          return;
        }
        setDraft(preview);
        setFile(selected);
        setLoading(false);
      };
      image.onerror = () => fail("This image could not be opened.");
      image.src = preview;
    };
    reader.readAsDataURL(selected);
  }

  async function savePhoto() {
    if (!file && draft === photo) {
      onClose();
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      let url = draft;
      if (file) {
        if (!session) throw new Error("Sign in again to upload a photo.");
        const uploaded = await uploadCaregiverFile(file, "photo", session.csrfToken);
        url = uploaded.url;
        setDraft(url);
        setFile(null);
      }
      if (!(await onSave(url))) setSaveError("Unable to save your photo.");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save your photo.");
    } finally {
      setSaving(false);
    }
  }

  const close = () => { if (!saving) onClose(); };
  return <CaregiverModal title="Update Profile Photo" subtitle="A clear, friendly photo helps care seekers trust you." width="small" onClose={close}>
    <div className="px-6 pb-6">
      {draft
        ? <img src={draft} alt="Profile photo preview" className="mx-auto my-5 size-32 rounded-full object-cover" />
        : <span className="mx-auto my-5 flex size-32 items-center justify-center rounded-full bg-pink-50 text-3xl text-[#ff2f68]">{initials}</span>}
      <div className="flex gap-2">
        <button type="button" disabled={saving} onClick={() => input.current?.click()} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#ff2f68] px-2 py-2.5 text-sm text-[#ff2f68]"><Upload size={16} />Upload Photo</button>
        <button type="button" disabled={saving} onClick={() => {
          version.current++;
          setLoading(false);
          setDraft("");
          setFile(null);
          setError("");
          setSaveError("");
        }} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#fee4e2] px-2 py-2.5 text-sm text-[#f04438]"><Trash2 size={16} />Remove Photo</button>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png" className="hidden" aria-label="Choose profile photo" onChange={event => {
        const selected = event.target.files?.[0];
        event.target.value = "";
        if (selected) choosePhoto(selected);
      }} />
      <p className="mt-3 text-center text-xs text-[#667085]">JPG or PNG, at least 400 × 400px · up to 4 MB</p>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
      {saveError && <p role="alert" className="mt-2 text-xs text-red-700">{saveError}</p>}
      {loading && <p role="status" className="mt-2 text-xs text-[#667085]">Loading photo…</p>}
    </div>
    <CaregiverModalFooter label={saving ? "Saving…" : "Save Photo"} disabled={loading || saving || !!error} onClose={close} onConfirm={() => void savePhoto()} />
  </CaregiverModal>;
}
