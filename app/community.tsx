import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import "./community.css";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { EmblaCarouselType } from "embla-carousel";

const columns = [[0, 7], [10, 4], [2], [8], [1], [5], [3], [6], [9, 11]];
const offsets = [11, 5, 11, 4, 0, 4, 11, 5, 11];
const stories = [
  { quote: "I keep a pen in my chest pocket. It's a little thing, but I miss it whenever I wear another top.", name: "Maya R.", piece: "Avery Top" },
  { quote: "I wear a different size in my top and pants. Being able to choose each one made all the difference.", name: "Jo L.", piece: "Meredith Pant" },
  { quote: "I bought the wine top to match my pants. Now my favourite combination is wine on top and navy underneath.", name: "Alex M.", piece: "Meredith Top" },
  { quote: "The pockets are perfect.", name: "Sam K.", piece: "Avery Pant" },
  { quote: "My new go-to set.", name: "Lou W.", piece: "Meredith Top" },
];

export function RailControls({ api, label }: { api?: EmblaCarouselType; label: string }) {
  const [position, setPosition] = useState(0);
  useEffect(() => {
    if (!api) return;
    const sync = () => setPosition(api.selectedScrollSnap());
    sync();
    api.on("select", sync).on("reInit", sync);
    return () => { api.off("select", sync).off("reInit", sync); };
  }, [api]);
  const move = (next: boolean) => {
    const jump = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (next) api?.scrollNext(jump);
    else api?.scrollPrev(jump);
  };
  return (
    <div className="rail-controls">
      <button aria-label={"Previous " + label} onClick={() => move(false)}><ArrowLeft /></button>
      <button aria-label={"Next " + label} onClick={() => move(true)}><ArrowRight /></button>
      <span className="sr-only" aria-live="polite">{label} {position + 1}</span>
    </div>
  );
}

export function CommunityReviews() {
  const [ref, api] = useEmblaCarousel({ loop: true, align: "center", duration: 40 });
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (paused || !api) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) api.scrollPrev();
    }, 5000);
    return () => clearInterval(timer);
  }, [api, paused]);

  return (
    <section id="community" className="stories-stage" aria-labelledby="stories-title">
      <div className="stories-sheet">
        <div className="portrait-window edge-fade" aria-hidden="true">
          <div className="portrait-belt">
            {[0, 1].map(copy => (
              <div className="portrait-group" key={copy}>
                {columns.map((ids, index) => (
                  <div key={index} style={{ "--drop": offsets[index] } as CSSProperties}>
                    {ids.map(id => <span key={id} style={{ backgroundPosition: (id % 6) * 20 + "% " + (id < 6 ? 0 : 100) + "%" }} />)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <h2 id="stories-title">Real people.<br />Real experiences.</h2>
        
        <div className="edge-fade quote-window" ref={ref}>
          <div className="story-quotes">
            {stories.map(story => (
              <figure key={story.name}>
                <span className="quotation" aria-hidden="true">&ldquo;</span>
                <blockquote>{story.quote}</blockquote>
                <figcaption><strong>{story.name}</strong><span>{story.piece}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
