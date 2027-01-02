import { useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { RailControls } from "./community";
import Image from "next/image";
import Link from "./store-link";
import { styles, fits, featuredColour, pieceName, pieceUrl, type Style, photo, product, price, type Fit } from "./catalog";

function GarmentCard({ fit, style }: { fit: Fit; style: Style }) {
  const [colour, select] = useState(style === "Meredith" ? product.colours.find(c => c.id === "wine")! : featuredColour);
  const href = pieceUrl(style, fit, colour.id);
  return (
    <article className="garment-card">
      <Link href={href} className="garment-photo" aria-label={pieceName(style, fit) + " in " + colour.name}>
        <Image src={photo(fit, colour.id)} width={430} height={724} unoptimized alt={pieceName(style, fit) + " in " + colour.name} />
      </Link>
      <div className="garment-caption">
        <h3><Link href={href}>{pieceName(style, fit)}</Link></h3>
        <span>{price()}</span>
      </div>
      <p>{colour.name}</p>
      <div className="garment-swatches" role="group" aria-label={"Choose colour for " + fit.toLowerCase()}>
        {product.colours.map(option => (
          <button className="swatch" key={option.id} aria-label={option.name} title={option.name}
            aria-pressed={option.id === colour.id} onClick={() => select(option)}>
            <span style={{background: option.hex}} />
          </button>
        ))}
      </div>
    </article>
  );
}

export function Collections() {
  const [ref, api] = useEmblaCarousel({ loop: true, align: "start", breakpoints: { "(min-width: 900px)": { active: false } } });
  return (
    <section id="collections" className="women-collection" aria-labelledby="collection-title">
      <div className="drop-heading">
        <h2 id="collection-title">The women’s collection</h2>
        <RailControls api={api} label="product" />
      </div>
      <div ref={ref} className="rail-window"><div className="garment-grid">
        {styles.flatMap(style => fits.map(fit => <GarmentCard key={style + fit} fit={fit} style={style} />))}
      </div></div>
    </section>
  );
}
