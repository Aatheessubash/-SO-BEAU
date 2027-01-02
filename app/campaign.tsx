"use client";

import { useEffect, useRef, useState } from "react";
import Link from "./store-link";
import { pieceUrl } from "./catalog";

const slides = [
  { title: "NEW DROP", line: "SO YOU. SO BEAU.", action: "Shop the drop", href: "#collections" },
  { title: "AVERY", line: "A V-NECK IN FOREST GREEN.", action: "Shop the Avery Top", href: pieceUrl("Avery", "Tops", "forest") },
  { title: "MEREDITH", line: "MAKE MINE WINE.", action: "Shop the Meredith Pant", href: pieceUrl("Meredith", "Pants", "wine") },
];

export function Campaign() {
  const [index, setIndex] = useState(0);
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (motion.matches || document.hidden || hero.current?.matches(":focus-within")) return;
      setIndex(current => (current + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);
  const slide = slides[index];
  return (
    <section id="home" ref={hero} data-campaign={index} aria-label="Featured collections" aria-roledescription="carousel">
      <div className="drop-copy">
        <div key={slide.title} className="campaign-message">
          <h1>{slide.title}</h1>
          <p>{slide.line}</p>
          <Link className="drop-button" href={slide.href}>{slide.action}</Link>
        </div>
        <div className="campaign-dots" role="group" aria-label="Select a campaign">
          {slides.map((item, i) => (
            <button key={item.title} aria-label={"Show " + item.title} aria-pressed={index === i}
              onClick={() => setIndex(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
