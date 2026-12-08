"use client";

import { ChevronDown, ChevronUp, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

const slides = [
  { src: "/images/home-hero.png", alt: "Caregiver helping an older woman" },
  { src: "https://images.pexels.com/photos/29372727/pexels-photo-29372727.jpeg?auto=compress&cs=tinysrgb&w=1000", alt: "Caregiver helping an older woman move around at home" },
  { src: "https://images.pexels.com/photos/7551649/pexels-photo-7551649.jpeg?auto=compress&cs=tinysrgb&w=1000", alt: "Nurse explaining medication to an older man at home" },
  { src: "https://images.pexels.com/photos/7446763/pexels-photo-7446763.jpeg?auto=compress&cs=tinysrgb&w=1000", alt: "Care professional helping an older woman check her blood pressure" },
];

const controlClass = "grid size-11 place-items-center rounded-full border border-[#ffd0dd] bg-white text-[#ad2452] shadow-sm hover:bg-[#ffe4ec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ad2452]";

export default function TechnologyHeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (paused || hovered) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!reducedMotion.matches && !document.hidden) {
        setActive((index) => (index + 1) % slides.length);
      }
    }, 6000);
    return () => window.clearInterval(timer);
  }, [active, hovered, paused]);

  function move(direction: number) {
    setActive((index) => (index + direction + slides.length) % slides.length);
    setPaused(true);
  }

  return (
    <div
      className="relative z-[2] h-full w-full"
      role="region"
      aria-roledescription="carousel"
      aria-label="Care technology photos"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* The local image also provides a fallback while an external slide loads. */}
      <img src={slides[0].src} alt={active === 0 ? slides[0].alt : ""} className="block h-full w-full object-contain" />
      {slides.slice(1).map((slide, index) => (
        <img
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          aria-hidden={active !== index + 1}
          onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${active === index + 1 ? "opacity-100" : "opacity-0"}`}
          style={{ mask: "url('/images/home-hero.png') center / contain no-repeat" }}
        />
      ))}
      <div className="absolute top-1/2 left-full ml-2 flex -translate-y-1/2 flex-col gap-2">
        <button type="button" className={controlClass} aria-label="Previous photo" onClick={() => move(-1)}>
          <ChevronUp size={22} aria-hidden="true" />
        </button>
        <button type="button" className={controlClass} aria-label="Next photo" onClick={() => move(1)}>
          <ChevronDown size={22} aria-hidden="true" />
        </button>
        <button type="button" className={controlClass} aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      </div>
      <span className="sr-only" aria-live={paused ? "polite" : "off"}>Photo {active + 1} of {slides.length}. {slides[active].alt}</span>
    </div>
  );
}
