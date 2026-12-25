import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export function Campaign() {
  return (
    <section id="home" aria-label="SO BEAU campaign">
      <div className="heroCopy">
        <div className="eyebrow">Premium Medical Apparel</div>
        <h1>
          Designed for Care.
          <br />
          Crafted for <em>Confidence.</em>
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
