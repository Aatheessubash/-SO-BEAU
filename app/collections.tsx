import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "./store-link";
import { fits } from "./catalog";

const interval = 5000;

export function Collections() {
  const viewport = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number; id: number } | null>(null);
  const swiped = useRef(false);
  const [index, setIndex] = useState(0);
  const [pageVisible, setPageVisible] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  const playing = visible && pageVisible && !dragging && !reduced;

  useEffect(() => {
    if (!viewport.current) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReduced(media.matches);
    const syncPage = () => {
      setPageVisible(!document.hidden);
      if (document.hidden) {
        gesture.current = null;
        setDragging(false);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    });
    syncPage();
    document.addEventListener("visibilitychange", syncPage);
    observer.observe(viewport.current);
    preference();
    media.addEventListener("change", preference);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPage);
      media.removeEventListener("change", preference);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => setIndex((current) => 1 - current),
      interval,
    );
    return () => clearTimeout(timer);
  }, [playing, index]);

  function endGesture(pointerId: number) {
    if (gesture.current?.id !== pointerId) return;
    gesture.current = null;
    setDragging(false);
  }

  return (
    <section
      id="collections"
      className="wrap"
      aria-labelledby="fitTitle"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const next = 1 - index;
          setIndex(next);
          viewport.current
            ?.querySelectorAll("a")
            [next]?.focus({ preventScroll: true });
        }
      }}
    >
      <div className="collectionIntro">
        <h2 id="fitTitle">
          Find Your <em>Fit</em>
        </h2>
        <p>Designed for every professional. Made for every day.</p>
      </div>
      <div
        className="fitViewport"
        data-dragging={dragging}
        ref={viewport}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          const link = (e.target as Element).closest("a");
          if (!link) return;
          link.setPointerCapture(e.pointerId);
          swiped.current = false;
          gesture.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          setDragging(true);
        }}
        onPointerUp={(e) => {
          const start = gesture.current;
          if (!start || start.id !== e.pointerId) return;
          endGesture(e.pointerId);
          const dx = Math.abs(e.clientX - start.x);
          const dy = Math.abs(e.clientY - start.y);
          swiped.current = dx > 10 || dy > 10;
          if (dx > 32 && dx > dy) setIndex((current) => 1 - current);
        }}
        onPointerCancel={(e) => endGesture(e.pointerId)}
        onLostPointerCapture={(e) => endGesture(e.pointerId)}
        onClickCapture={(e) => {
          if (swiped.current && e.detail > 0) {
            e.preventDefault();
            swiped.current = false;
          }
        }}
      >
        <div className="fitTrack" data-active={fits[index]}>
          {fits.map((fit, i) => (
            <div key={fit} className="fitSlide" data-leading={i === index}>
              <Link
                className="category"
                href={"/" + fit.toLowerCase()}
                aria-label={"Explore " + fit}
                draggable={false}
              >
                <div className="categoryFrame">
                  <Image
                    src={"/au/" + fit + "-ice.webp"}
                    width={885}
                    height={887}
                    unoptimized
                    draggable={false}
                    alt={fit + "’s scrubs"}
                  />
                </div>
                <span>
                  {fit}
                  <small>Explore collection</small>
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only" aria-live={playing ? "off" : "polite"}>
        {fits[index]} collection
      </span>
    </section>
  );
}
