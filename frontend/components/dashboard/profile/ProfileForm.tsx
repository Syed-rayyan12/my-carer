"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthBoundary";
import { accountApi } from "@/components/auth/auth-client";
import { ProfileFormSkeleton } from "../loading/DashboardSkeleton";
import DashboardAvatar from "../loading/DashboardAvatar";

import ProfileProgress from "./ProfileProgress";

const emptyProfile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  location: "",
  address: "",
  postcode: "",
  about: "",
  conditions: "",
  careNeeds: "",
  emergencyName: "",
  relationship: "",
  emergencyPhone: "",
};

type ProfileValues = typeof emptyProfile;
type FieldName = keyof ProfileValues;
const requiredLabels = {
  firstName: "First Name",
  lastName: "Last Name",
  email: "Email Address",
  phone: "Phone Number",
  location: "Town / City",
  address: "Address",
  postcode: "Postcode",
  about: "About you",
};
const requiredFields = Object.keys(requiredLabels) as (keyof typeof requiredLabels)[];
const fieldId = (name: FieldName) => "profile-" + (name === "firstName" ? "first-name" : name);

type ProfileResponse = Record<string, unknown> & { profileComplete: boolean };

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="grid grid-cols-[27%_minmax(0,1fr)] gap-x-5 border-t border-[#e5e2dc] py-8 max-[800px]:grid-cols-1 max-[800px]:gap-y-5">
      <div>
        <h2 className="mb-1 font-nunito text-base font-bold text-[#202925]">
          {title}
        </h2>
        <p className="max-w-[250px] font-nunito text-[14px] leading-[1.5] text-[#5e6b65]">
          {description}
        </p>
      </div>
      <div className="grid grid-cols-2 items-start gap-x-5 gap-y-[18px] max-[550px]:grid-cols-1">
        {children}
      </div>
    </section>
  );
}

export default function ProfileForm() {
  const auth = useAuth();
  const [values, setValues] = useState<ProfileValues>(emptyProfile);
  const [status, setStatus] = useState("");
  const [saveError, setSaveError] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoStatus, setPhotoStatus] = useState("");

  useEffect(() => {
    let active = true;
    accountApi<{ data: ProfileResponse }>("care-seekers/me")
      .then(({ data }) => {
        if (!active) return;
        const restored = { ...emptyProfile };
        for (const field of Object.keys(emptyProfile) as FieldName[])
          restored[field] =
            typeof data[field] === "string" ? (data[field] as string) : "";
        setValues(restored);
        setPhoto(typeof data.photo === "string" ? data.photo : "");
      })
      .catch(() => {
        if (active) {
          setSaveError(true);
          setStatus("Unable to load your profile. Refresh to try again.");
        }
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  async function updatePhoto(file: File | null) {
    if (!auth || photoBusy) return;
    if (file && (!["image/jpeg", "image/png"].includes(file.type) || file.size > 4 * 1024 * 1024)) {
      setPhotoStatus("Choose a JPG or PNG image up to 4 MB.");
      return;
    }
    setPhotoBusy(true);
    setPhotoStatus("");
    try {
      const body = file ? {
        name: file.name,
        type: file.type,
        content: await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1]);
          reader.onerror = () => reject(new Error("Unable to read this image. Choose it again."));
          reader.readAsDataURL(file);
        }),
      } : undefined;
      const { data } = await accountApi<{ data: { photo: string } }>("care-seekers/me/photo", {
        method: file ? "POST" : "DELETE",
        csrfToken: auth.csrfToken,
        body,
      });
      setPhoto(data.photo);
      setPhotoStatus(file ? "Profile photo saved." : "Profile photo removed.");
    } catch (issue) {
      setPhotoStatus(issue instanceof Error ? issue.message : "Unable to update your profile photo.");
    } finally {
      setPhotoBusy(false);
    }
  }

  function update(field: FieldName, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    setStatus("");
  }

  const missing = requiredFields.filter(name => !values[name].trim());

  function field(
    name: FieldName,
    label: string,
    type = "text",
    autoComplete?: string,
  ) {
    const required = name in requiredLabels;
    const incomplete = required && !values[name].trim();
    return (
      <label
        className="flex min-w-0 flex-col gap-1.5 font-nunito text-[14px] font-semibold text-[#202925]"
        htmlFor={fieldId(name)}
      >
        {label}
        {required ? " *" : " (optional)"}
        {incomplete && <span className="text-xs text-amber-900">Needed for 100%</span>}
        <input
          id={fieldId(name)}
          name={name}
          type={type}
          required={required}
          data-missing={incomplete}
          maxLength={
            type === "tel"
              ? 64
              : name === "postcode"
                ? 12
                : name === "email"
                  ? 254
                  : name === "address"
                    ? 300
                    : name === "location"
                      ? 120
                      : 160
          }
          placeholder={
            type === "tel" ? "07700 900123 or +44 7700 900123" : undefined
          }
          inputMode={type === "tel" ? "tel" : undefined}
          autoComplete={autoComplete}
          value={values[name]}
          onChange={(event) => update(name, event.target.value)}
          max={
            name === "dateOfBirth"
              ? new Date().toISOString().slice(0, 10)
              : undefined
          }
          className="h-11 w-full rounded-lg border border-[#e5e2dc] bg-white scroll-mt-28 data-[missing=true]:border-amber-500 data-[missing=true]:bg-amber-50 px-3.5 font-nunito text-sm font-normal text-[#202925] outline-none transition-shadow focus:border-[#ff2f68] focus:ring-2 focus:ring-[#ff2f68]/10"
        />
      </label>
    );
  }

  if (!ready) return <ProfileFormSkeleton />;

  return (
    <>
    <ProfileProgress
      total={requiredFields.length}
      missing={missing.map(name => ({ id: fieldId(name), label: requiredLabels[name] }))}
    />
    <form
      className="rounded-[11px] border border-[#d9d9d9] bg-white px-3.5 pt-6 pb-[22px]"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        try {
          if (!auth) throw new Error("Sign in required");
          const current = await accountApi<{ data: Record<string, string> }>(
            "care-seekers/me",
          );
          const saved = await accountApi<{ data: ProfileResponse }>(
            "care-seekers/me",
            {
              method: "PATCH",
              csrfToken: auth.csrfToken,
              body: {
                ...values,
                shareCareDetails: true,
                language: current.data.language || "English (UK)",
              },
            },
          );
          if (!saved.data.profileComplete) {
            setSaveError(true);
            setStatus("Complete all required fields to open your dashboard.");
            return;
          }
          if (!auth.user.profileComplete) {
            window.location.replace("/care-seeker-dashboard");
            return;
          }
          setSaveError(false);
          setStatus("Your profile has been saved.");
        } catch (issue) {
          setSaveError(true);
          setStatus(
            issue instanceof Error
              ? issue.message
              : "Unable to save your profile. Check your details and try again.",
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      <FormSection title="Profile Photo" description="Your photo appears on your public care requests. Choose a JPG or PNG up to 4 MB.">
        <div className="col-span-full flex flex-wrap items-center gap-4">
          <DashboardAvatar src={photo} name="Your profile photo" initials={`${values.firstName[0] ?? ""}${values.lastName[0] ?? ""}` || "CS"} variant="blush" unoptimized />
          <div className="min-w-0">
            <input
              type="file"
              aria-label={photo ? "Replace profile photo" : "Upload profile photo"}
              accept="image/jpeg,image/png"
              disabled={photoBusy || busy}
              className="block max-w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#fff1f5] file:px-3 file:py-2 file:font-semibold file:text-[#ad2452]"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void updatePhoto(file);
              }}
            />
            {photo && <button type="button" disabled={photoBusy || busy} onClick={() => void updatePhoto(null)} className="mt-2 text-sm font-semibold text-[#ad2452]">Remove photo</button>}
            <p role="status" className="mt-1 text-sm text-[#5e6b65]">{photoBusy ? "Updating profile photo…" : photoStatus}</p>
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Personal Information"
        description="Your name appears on care requests you publish."
      >
        {field("firstName", "First Name", "text", "given-name")}
        {field("lastName", "Last Name", "text", "family-name")}
        {field("email", "Email Address", "email", "email")}
        {field("phone", "Phone Number", "tel", "tel")}
        {field("dateOfBirth", "Date of Birth", "date", "bday")}
      </FormSection>

      <FormSection
        title="Location"
        description="Helps us match you with caregivers nearby."
      >
        {field("location", "Town / City", "text", "address-level2")}
        {field("address", "Address", "text", "street-address")}
        {field("postcode", "Postcode", "text", "postal-code")}
      </FormSection>

      <FormSection
        title="About Me"
        description="Tell caregivers a little about yourself."
      >
        <div className="col-span-2 max-[550px]:col-span-1">
          <label
            className="mb-1.5 block font-nunito text-[14px] font-semibold text-[#202925]"
            htmlFor="profile-about"
          >
            About you *
            {!values.about.trim() && <span className="ml-2 text-xs text-amber-900">Needed for 100%</span>}
          </label>
          <textarea
            id="profile-about"
            name="about"
            data-missing={!values.about.trim()}
            required
            maxLength={2000}
            rows={4}
            value={values.about}
            onChange={(event) => update("about", event.target.value)}
            placeholder="I am looking for care support for my mother..."
            className="block min-h-28 w-full resize-y rounded-lg border border-[#e5e2dc] bg-white scroll-mt-28 data-[missing=true]:border-amber-500 data-[missing=true]:bg-amber-50 px-3.5 py-3 font-nunito text-sm text-[#202925] outline-none placeholder:text-[#9ca3af] focus:border-[#ff2f68] focus:ring-2 focus:ring-[#ff2f68]/10"
          />
          <p className="mt-2 font-nunito text-xs text-[#8d9692]">
            Shown on your care requirements.
          </p>
        </div>
      </FormSection>

      <FormSection
        title="Conditions and care requirements"
        description="Anyone can see these details on your open care requests after you save, even without signing in. Clear a field and save to remove it."
      >
        {(["conditions", "careNeeds"] as const).map(key => (
          <label key={key} className="font-nunito text-sm font-semibold text-[#202925]">
            {key === "conditions" ? "Health conditions" : "Support needed"}
            <textarea rows={5} maxLength={2000} name={key} value={values[key]}
              onChange={event => update(key, event.target.value)}
              placeholder={key === "conditions" ? "e.g. Arthritis" : "e.g. Help dressing or preparing meals"}
              className="mt-2 block w-full resize-y rounded-lg border border-[#e5e2dc] px-3.5 py-3 font-normal focus:border-[#ff2f68]" />
          </label>
        ))}
      </FormSection>

      <FormSection
        title="Emergency Contact"
        description="Who should we contact if something comes up?"
      >
        {field("emergencyName", "Name")}
        {field("relationship", "Relationship")}
        {field("emergencyPhone", "Phone Number", "tel")}
      </FormSection>

      {(values.conditions.trim() || values.careNeeds.trim()) && (
        <p className="mb-3 text-sm font-semibold">Saving publishes your health conditions and support needs on all your open care requests.</p>
      )}
      <div className="flex items-center justify-end gap-4 border-t border-[#e5e2dc] pt-6 max-[550px]:flex-col max-[550px]:items-end">
        <p
          className={`mr-auto flex items-center gap-2 font-nunito text-xs ${saveError ? "text-red-600" : "text-[#3c9c68]"}`}
          role="status"
        >
          {status && !saveError && (
            <CheckCircle2 size={16} className="shrink-0" />
          )}
          {status}
        </p>
        <button
          type="submit"
          disabled={busy || photoBusy}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-3 rounded-lg bg-[#ff2f68] px-5 py-3 font-nunito text-sm font-semibold text-white transition-colors hover:bg-[#e92359] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff2f68]"
        >
          {busy
            ? "Saving..."
            : auth?.user.profileComplete
              ? "Save Changes"
              : "Complete Profile"}
          <ArrowRight size={16} />
        </button>
      </div>
    </form>
    </>
  );
}
