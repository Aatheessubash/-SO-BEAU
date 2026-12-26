import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export function Campaign() {
  return (
    <section id="home" aria-label="SO BEAU campaign">
      <div className="heroCopy">
        <div className="eyebrow">Premium Medical Apparel</div>

        <h1>
          <span className="headlineLine">
            <span>Designed</span> <span>for</span> <span>Care.</span>
          </span>{" "}
          <span className="headlineLine">
            <span>Crafted</span> <span>for</span>{" "}
            <em>
              Confidence.
              <svg
                aria-hidden="true"
                viewBox="0 0 240 14"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 12 Q101 -4 237 7 Q128 3 2 12Z"
                  fill="currentColor"
                />
              </svg>
            </em>
          </span>
        </h1>
        <p>
          Discover thoughtfully designed medical scrubs that bring together
          comfort, functionality, and understated elegance. Made for
          professionals who care for others.
        </p>
        <div className="actions">
          <a className="cta" href="#collections">
            Explore Collection <ArrowRight />
          </a>
          <a className="discover" href="#about">
            Discover SO BEAU <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      <div className="campaignPhoto">
        <Image
          src="/au/hero-physician.webp"
          alt="Smiling physician in navy blue scrubs with a stethoscope"
          fill
          unoptimized
          preload
        />
      </div>
    </section>
  );
}
