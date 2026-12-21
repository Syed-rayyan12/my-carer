"use client";

import { useState } from "react";
import { SignupModal } from "./SignupModal";

export default function SignupButton() {
  const [open, setOpen] = useState(false);

  return <>
    <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="hero-button inline-flex min-h-11 items-center rounded-[5px] bg-[#ff2f68] px-5 font-nunito text-[14px] font-medium text-white transition-colors hover:bg-[#e92359]">
      Sign Up
    </button>
    {open && <SignupModal onClose={() => setOpen(false)} />}
  </>;
}
