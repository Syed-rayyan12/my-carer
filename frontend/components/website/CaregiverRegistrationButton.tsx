"use client";

import { useState } from "react";
import CaregiverRegistrationModal from "./CaregiverRegistrationModal";

export default function CaregiverRegistrationButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="hero-button inline-flex min-h-11 items-center rounded-[5px] bg-[#ff2f68] px-5 font-nunito text-[14px] font-medium text-white transition-colors hover:bg-[#e92359]">
        Register Today
      </button>
      {open && <CaregiverRegistrationModal onClose={() => setOpen(false)} />}
    </>
  );
}
