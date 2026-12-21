"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { accountApi, AuthApiError } from "./auth-client";

const inputClass = "mt-2 h-12 w-full rounded-lg border border-[#d9d9d9] px-3 outline-none focus:ring-2 focus:ring-[#ff2f68]/40";
const buttonClass = "min-h-12 w-full rounded-lg bg-[#ff2f68] px-4 font-semibold text-white hover:bg-[#e92359] disabled:opacity-60";
const linkClass = "font-semibold text-[#b81748] hover:underline";

function RecoveryPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#fff7f9] px-4 py-10">
      <Link href="/" className="mb-6">
        <Image src="/logo.png" alt="My Carer home" width={128} height={80} className="h-20 w-32 object-contain" />
      </Link>
      <section className="w-full max-w-[467px] space-y-5 rounded-2xl border border-[#ffe0e9] bg-white p-6 shadow-[0_15px_60px_#1019290d] sm:p-8">
        <h1 className="font-commissioner text-3xl font-bold">{title}</h1>
        {children}
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <Link href="/signin" className={linkClass}>Back to sign in</Link>
          <Link href="/admin/signin" className={linkClass}>Admin sign in</Link>
        </div>
      </section>
    </main>
  );
}

export function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await accountApi<{ message: string }>("auth/forgot-password", {
        method: "POST",
        body: { email: data.get("email") },
      });
      setMessage(response.message);
    } catch (issue) {
      setError(issue instanceof AuthApiError ? issue.message : "Unable to request a reset link. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <RecoveryPage title="Forgot your password?">
      <p className="text-sm text-[#667085]">Enter the email address you use to sign in.</p>
      <form method="post" onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold">
          Email address
          <input name="email" type="email" autoComplete="email" required maxLength={254} className={inputClass} />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="text-sm text-[#414b5e]">{message} Check your spam folder, or wait one minute before requesting another link.</p>}
        <button disabled={busy} className={buttonClass}>
          {busy ? "Sending…" : message ? "Send another reset link" : "Send reset link"}
        </button>
      </form>
    </RecoveryPage>
  );
}

export function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    const linkToken = new URLSearchParams(window.location.hash.slice(1)).get("token");
    let active = true;
    async function verify() {
      try {
        if (!linkToken || !/^[a-f0-9]{64}$/.test(linkToken))
          throw new AuthApiError("This password reset link is invalid or has expired.", 400);
        await accountApi("auth/verify-password-reset", { method: "POST", body: { token: linkToken } });
        if (active) setToken(linkToken);
      } catch (issue) {
        if (active) setVerificationError(issue instanceof AuthApiError ? issue.message : "Unable to verify this link. Refresh the page to try again.");
      }
    }
    void verify();
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const newPassword = data.get("newPassword");
    const confirmPassword = data.get("confirmPassword");
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await accountApi("auth/reset-password", { method: "POST", body: { token, newPassword, confirmPassword } });
      window.history.replaceState(null, "", window.location.pathname);
      setToken("");
      setUpdated(true);
    } catch (issue) {
      setError(issue instanceof AuthApiError ? issue.message : "Unable to update your password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <RecoveryPage title={updated ? "Password updated" : "Reset your password"}>
      {updated ? (
        <p role="status" className="text-sm text-[#414b5e]">You can now sign in with your new password.</p>
      ) : verificationError ? (
        <>
          <p role="alert" className="text-sm text-red-700">{verificationError}</p>
          <Link href="/forgot-password" className={linkClass}>Request a new link</Link>
        </>
      ) : !token ? (
        <p role="status" className="text-sm text-[#667085]">Verifying your reset link…</p>
      ) : (
        <form method="post" onSubmit={submit} className="space-y-4">
          <p className="text-sm text-[#667085]">Use at least 12 characters.</p>
          <label className="block text-sm font-semibold">
            New password
            <input name="newPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={128} className={inputClass} />
          </label>
          <label className="block text-sm font-semibold">
            Confirm new password
            <input name="confirmPassword" type="password" autoComplete="new-password" required maxLength={128} className={inputClass} />
          </label>
          {error && (
            <div role="alert" className="space-y-2 text-sm">
              <p className="text-red-700">{error}</p>
              <Link href="/forgot-password" className={linkClass}>Request a new link</Link>
            </div>
          )}
          <button disabled={busy} className={buttonClass}>{busy ? "Updating…" : "Update password"}</button>
        </form>
      )}
    </RecoveryPage>
  );
}
