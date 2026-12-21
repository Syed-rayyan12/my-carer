"use client";

import {useLiveWorkspace} from '@/components/platform/LiveWorkspace';
import {PackageNotice} from '@/components/platform/PackageAccess';
import {useAuth} from '@/components/auth/AuthBoundary';
import {accountApi} from '@/components/auth/auth-client';
import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { useCaregiverDashboard } from "../CaregiverDashboardContext";
import type { CaregiverExperience, CaregiverProfile, CaregiverQualification } from "./caregiverProfileData";
import PersonalInformationForm from "./PersonalInformationForm";
import AboutMeForm from "./AboutMeForm";
import RatesForm from "./RatesForm";
import ExperienceSection from "./ExperienceSection";
import ExperienceModal from "./ExperienceModal";
import QualificationsSection from "./QualificationsSection";
import QualificationModal from "./QualificationModal";
import ReferencesSection from "./ReferencesSection";
import ReferenceModal from "./ReferenceModal";
import PhotoModal from "./PhotoModal";
import DeleteProfileItemModal from "./DeleteProfileItemModal";
import ProfilePreviewModal from "./ProfilePreviewModal";
import SavedModal from "../shared/SavedModal";
import CaregiverProfileSkeleton from "./CaregiverProfileSkeleton";

type ProfileDialog = { type: "photo" | "saved" | "reference" | "preview" } | { type: "qualification"; qualification?: CaregiverQualification } | { type: "experience"; experience?: CaregiverExperience } | { type: "delete"; kind: "Experience" | "Qualification" | "Reference"; id: string } | null;
const sections = [{ id: "personal-information", label: "Personal Information" }, { id: "about-me", label: "About Me" }, { id: "rates", label: "Rates" }, { id: "professional-experience", label: "Professional Experience" }, { id: "qualifications", label: "Qualifications" }, { id: "references", label: "References" }];
export default function CaregiverProfilePage() {
  const session = useAuth()!;
  const {snapshot}=useLiveWorkspace();const entitlements=snapshot.access?.entitlements??{};
  const { profile, ready, storageError, updateProfile } = useCaregiverDashboard(); const [dialog, setDialog] = useState<ProfileDialog>(null);
  const [activeSection, setActiveSection] = useState('personal-information');
  useEffect(() => {
    if (!ready) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActiveSection(visible[0].target.id);
    }, { rootMargin: '-5% 0px -65% 0px', threshold: 0 });
    sections.forEach(section => { const element = document.getElementById(section.id); if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, [ready]);
  if (!ready) return <CaregiverProfileSkeleton />;
  async function save(update: (profile: CaregiverProfile) => CaregiverProfile) { if (await updateProfile(update)) { setDialog({ type: "saved" }); return true; } return false; }
  return <main className="mx-auto max-w-[1530px] px-8 pt-2 pb-6 font-nunito text-[#101828] max-[1250px]:px-6 max-[640px]:px-4"><header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#d9d9d9] bg-white px-5 py-[18px]"><div><h1 className="mb-1 font-commissioner text-[42px] font-bold leading-[1.3] tracking-tight text-black max-[640px]:text-[30px]">My Profile</h1><p className="text-sm text-[#363636]">Manage the professional profile care seekers see when they review your applications.</p></div><button type="button" onClick={() => setDialog({ type: "preview" })} className="inline-flex items-center gap-2 rounded-lg border border-[#ff2f68] px-4 py-2.5 text-xs font-semibold text-[#ff2f68]"><Eye size={14} />Preview Profile</button></header>{storageError && <p role="status" className="mb-4 text-sm text-amber-700">Browser storage is unavailable or full. Your updates may not persist after this visit.</p>}<div className="grid grid-cols-[210px_minmax(0,1fr)] items-start gap-6 max-[1100px]:grid-cols-1"><nav aria-label="Profile sections" className="sticky top-4 z-10 flex flex-col gap-2 rounded-xl border border-[#eaecf0] bg-white p-3 text-sm text-[#475467] max-[1100px]:flex-row max-[1100px]:overflow-x-auto">{sections.map(section => <a key={section.id} href={`#${section.id}`} aria-current={activeSection === section.id ? 'location' : undefined} onClick={event => { event.preventDefault(); setActiveSection(section.id); document.getElementById(section.id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }); }} className={`shrink-0 rounded-lg px-3 py-2 transition-colors hover:bg-pink-50 hover:text-[#ff2f68] ${activeSection === section.id ? 'bg-pink-50 font-bold text-[#ff2f68]' : ''}`}>{section.label}</a>)}</nav><div className="min-w-0 space-y-6"><PersonalInformationForm personal={profile.personal} photo={profile.photo} onPhoto={() => setDialog({ type: "photo" })} onSave={personal => save(current => ({ ...current, personal }))} /><div id="about-me" className="scroll-mt-24"><PackageNotice feature="bio" label="Profile bio"/>{entitlements.bio===true&&<AboutMeForm about={profile.about} onSave={about => save(current => ({ ...current, about }))} />}</div><RatesForm travelRadiusMiles={profile.travelRadiusMiles} hourlyRate={profile.hourlyRate} mileageRate={profile.mileageRate} onSave={rates => save(current => ({ ...current, ...rates }))} /><ExperienceSection experiences={profile.experiences} years={profile.yearsExperience} onAdd={() => setDialog({ type: "experience" })} onEdit={experience => setDialog({ type: "experience", experience })} onDelete={experience => setDialog({ type: "delete", kind: "Experience", id: experience.id })} onYears={yearsExperience => updateProfile(current => ({ ...current, yearsExperience }))} /><div id="qualifications" className="scroll-mt-24"><PackageNotice feature="qualifications" label="Qualifications"/>{entitlements.qualifications===true&&<QualificationsSection qualifications={profile.qualifications} onAdd={() => setDialog({ type: "qualification" })} onEdit={qualification => setDialog({ type: "qualification", qualification })} onDelete={qualification => setDialog({ type: "delete", kind: "Qualification", id: qualification.id })} />}</div><ReferencesSection references={profile.references} onAdd={() => setDialog({ type: "reference" })} onDelete={reference => setDialog({ type: "delete", kind: "Reference", id: reference.id })} /></div></div>{dialog?.type === "photo" && <PhotoModal photo={profile.photo} initials={`${profile.personal.firstName[0] ?? ""}${profile.personal.lastName[0] ?? ""}`} onClose={() => setDialog(null)} onSave={photo => save(current => ({ ...current, photo }))} />}{dialog?.type === "experience" && <ExperienceModal experience={dialog.experience} onClose={() => setDialog(null)} onSave={experience => save(current => ({ ...current, experiences: [...current.experiences.filter(item => item.id !== experience.id), experience].sort((a, b) => b.start.localeCompare(a.start)) }))} />}{dialog?.type === "qualification" && <QualificationModal qualification={dialog.qualification} onClose={() => setDialog(null)} onSave={qualification => save(current => ({ ...current, qualifications: current.qualifications.some(item => item.id === qualification.id) ? current.qualifications.map(item => item.id === qualification.id ? qualification : item) : [...current.qualifications, qualification] }))} />}{dialog?.type === "reference" && <ReferenceModal allowSharing={entitlements.bio === true} onClose={() => setDialog(null)} onSave={reference => save(current => ({ ...current, references: [...current.references, reference] }))} />}{dialog?.type === "delete" && <DeleteProfileItemModal kind={dialog.kind} onClose={() => setDialog(null)} onDelete={async () => { const reference = dialog.kind === "Reference" ? profile.references.find(item => item.id === dialog.id) : undefined; const saved = await save(current => ({ ...current, experiences: dialog.kind === "Experience" ? current.experiences.filter(item => item.id !== dialog.id) : current.experiences, qualifications: dialog.kind === "Qualification" ? current.qualifications.filter(item => item.id !== dialog.id) : current.qualifications, references: dialog.kind === "Reference" ? current.references.filter(item => item.id !== dialog.id) : current.references })); if (saved && reference?.documentUploadId) await accountApi(`platform/uploads/${reference.documentUploadId}`, { method: "DELETE", csrfToken: session.csrfToken }).catch(() => {}); }} />}{dialog?.type === "preview" && <ProfilePreviewModal profile={profile} onClose={() => setDialog(null)} />}{dialog?.type === "saved" && <SavedModal onClose={() => setDialog(null)} />}</main>;
}
