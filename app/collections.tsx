import { useState } from "react";
import { ArrowLeft, ArrowRight, SlidersHorizontal } from "lucide-react";
import Image from "next/image";
import Link from "./store-link";
import { styles, fits, featuredColour, pieceName, pieceUrl, type Style, photo, product, price, type Fit } from "./catalog";

function GarmentCard({ fit, style }: { fit: Fit; style: Style }) {
  const [colour, select] = useState(style === "Meredith" ? product.colours.find(c => c.id === "wine")! : featuredColour);
  const href = pieceUrl(style, fit, colour.id) + "#shop";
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
  return (
    <section id="collections" className="women-collection" aria-labelledby="collection-title">
      <div className="drop-heading"><h2 id="collection-title">Shop by category</h2></div>
      <div className="category-picker department-links">
        {(["Men", "Women"] as const).map(name => (
          <Link key={name} href={name === "Men" ? "/men" : "/women"}>
            <Image src={"/au/" + name + "-navy.webp"} alt="" width={430} height={724} unoptimized />
            <span>{name}<ArrowRight size={18} aria-hidden="true" /></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function DepartmentCollection({ department }: { department: "Men" | "Women" }) {
  const [category, setCategory] = useState<"All" | Fit | "Others">("All");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const pieces = styles.flatMap(style => fits
    .filter(fit => category === "All" || fit === category)
    .map(fit => ({ style, fit })));
  return (
    <section id="collections" className="women-collection" aria-labelledby="collection-title">
      <div className="drop-heading">
        <h1 id="collection-title">{department}’s collection</h1>
      </div>
      <Link href="/#collections" className="department-back"><ArrowLeft size={16} /> All collections</Link>
      {department === "Men" ? (
        <div className="department-preview">
          <Image src="/Men-campaign.webp" alt="Men’s navy scrubs" width={800} height={800} unoptimized />
          <p>There are currently no men’s items available to purchase.</p>
        </div>
      ) : <>
        <div className="category-heading">
          <span role="status">{category === "All" ? "All items" : category} · {pieces.length} products</span>
          <button className="filter-trigger" aria-expanded={filtersOpen} aria-controls="women-filters"
            onClick={() => setFiltersOpen(!filtersOpen)}>
            <SlidersHorizontal size={16} aria-hidden="true" /> Filter
          </button>
        </div>
        <div id="women-filters" className="women-filters" role="group" aria-label="Filter by category" hidden={!filtersOpen}>
          {(["All", ...fits, "Others"] as const).map(option => (
            <button key={option} aria-pressed={category === option} onClick={() => setCategory(option)}>
              {option}
            </button>
          ))}
        </div>
        {pieces.length ? (
          <div className="category-products">
            {pieces.map(({ style, fit }) => <GarmentCard key={style + fit} fit={fit} style={style} />)}
          </div>
        ) : (
          <div className="filter-empty">
            <p>No items in this category yet.</p>
            <button onClick={() => setCategory("All")}>Show all items</button>
          </div>
        )}
      </>}
    </section>
  );
}
