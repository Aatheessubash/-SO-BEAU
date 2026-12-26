import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "./store-link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { fits } from "./catalog";

const interval = 3500;

export function Collections() {
  const [mobile, setMobile] = useState(false);
  const [viewport, api] = useEmblaCarousel({
    loop: true,
    watchFocus: false,
    align: "start",
    duration: 16,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const wide = matchMedia("(min-width: 768px)");
    const sync = () => {
      setMobile(!wide.matches);
      setIndex(0);
      setHovered(false);
      setDragging(false);
      setVisible(false);
    };
    sync();
    wide.addEventListener("change", sync);
    return () => wide.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!mobile || !api) return;
    const root = api.rootNode();
    if (root.contains(document.activeElement)) {
      api
        .slideNodes()
        [index]?.querySelector("a")
        ?.focus({ preventScroll: true });
    }
  }, [api, index, mobile]);
  const playing =
    mobile && visible && !paused && !hovered && !dragging && !reduced;

  useEffect(() => {
    if (!api) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReduced(media.matches);
    const update = () => setIndex(api.selectedScrollSnap());
    const start = () => setDragging(true);
    const end = () => setDragging(false);
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.intersectionRatio >= 0.35);
      },
      { threshold: 0.35 },
    );
    observer.observe(api.rootNode());
    preference();
    update();
    media.addEventListener("change", preference);
    api
      .on("select", update)
      .on("reInit", update)
      .on("pointerDown", start)
      .on("pointerUp", end);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", preference);
      api
        .off("select", update)
        .off("reInit", update)
        .off("pointerDown", start)
        .off("pointerUp", end);
    };
  }, [api]);

  useEffect(() => {
    if (!api || !playing) return;
    const timer = setTimeout(() => api.scrollNext(), interval);
    return () => clearTimeout(timer);
  }, [api, playing, index]);

  return (
    <section
      id="collections"
      className="wrap"
      aria-labelledby="fitTitle"
      aria-roledescription={mobile ? "carousel" : undefined}
      onKeyDown={(e) => {
        if (!mobile) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          setPaused(true);
          if (e.key === "ArrowLeft") api?.scrollPrev();
          else api?.scrollNext();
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
        ref={mobile ? viewport : undefined}
        onMouseEnter={() => {
          if (matchMedia("(hover: hover)").matches) setHovered(true);
        }}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => mobile && setPaused(true)}
      >
        <div className="fitTrack">
          {fits.map((fit, i) => {
            const inactive = mobile && i !== index;
            return (
              <div
                key={fit}
                className="fitSlide"
                aria-hidden={inactive}
                data-leading={i === index}
              >
                <Link
                  className="category"
                  href={"/" + fit.toLowerCase()}
                  aria-label={"Explore " + fit}
                  tabIndex={inactive ? -1 : 0}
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
                    <small>
                      Explore {fit} <ArrowUpRight />
                    </small>
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
      {mobile && (
        <div className="fitControls">
          {!reduced && (
            <button
              aria-label={paused ? "Play carousel" : "Pause carousel"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          <div className="fitProgress" aria-hidden="true">
            <i
              style={{
                transform: "translateX(" + index * 100 + "%)",
              }}
            />
          </div>
          <span className="sr-only" aria-live={playing ? "off" : "polite"}>
            {fits[index]} collection
          </span>
          <button
            aria-label="Previous collection"
            onClick={() => api?.scrollPrev()}
          >
            <ArrowLeft size={20} />
          </button>
          <button
            aria-label="Next collection"
            onClick={() => api?.scrollNext()}
          >
            <ArrowRight size={20} />
          </button>
        </div>
      )}
    </section>
  );
}
