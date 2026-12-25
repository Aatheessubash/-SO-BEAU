import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Ruler,
  ChevronDown,
} from "lucide-react";
import { product, photo, price, keyOf, total, type Item } from "./catalog";
export function Quantity({
  value,
  change,
}: {
  value: number;
  change: (n: number) => void;
}) {
  return (
    <div className="quantity">
      <button
        aria-label="Decrease quantity"
        disabled={value === 1}
        onClick={() => change(value - 1)}
      >
        <Minus />
      </button>
      {value}
      <button aria-label="Increase quantity" onClick={() => change(value + 1)}>
        <Plus />
      </button>
    </div>
  );
}
export function Shop({
  measure,
  item,
  set,
  buy,
}: {
  measure: () => void;
  item: Item;
  set: (i: Item) => void;
  buy: (now: boolean) => void;
}) {
  const { fit, colour, size, qty } = item;
  const [zoom, zoomTo] = useState(false);
  const index = product.colours.findIndex((c) => c.id === colour);
  function select(id: string) {
    zoomTo(false);
    set({ ...item, colour: id });
    const url = new URL(location.href);
    url.searchParams.set("colour", id);
    history.replaceState(null, "", url);
  }
  function step(delta: number) {
    const list = product.colours;
    select(list[(index + delta + list.length) % list.length].id);
  }
  return (
    <section id="shop" className="wrap split">
      <div className="gallery">
        <div className="portrait">
          <button
            type="button"
            className="zoom"
            aria-pressed={zoom}
            aria-label={zoom ? "Show full outfit" : "Zoom in on fabric"}
            onClick={() => zoomTo(!zoom)}
          >
            <Image
              key={colour}
              loading="eager"
              fill
              unoptimized
              src={photo(fit, colour)}
              alt={
                fit +
                " in " +
                product.colours.find((c) => c.id === colour)?.name +
                " scrubs"
              }
            />
            <span>{zoom ? <ZoomOut /> : <ZoomIn />}</span>
          </button>
        </div>
        <div className="proofs" aria-label="Compare colours">
          {product.colours.map((c) => (
            <button
              key={c.id}
              aria-label={"View " + c.name + " photo"}
              aria-pressed={c.id === colour}
              onClick={() => select(c.id)}
            >
              <Image
                src={photo(fit, c.id)}
                unoptimized
                width={94}
                height={114}
                alt=""
              />
            </button>
          ))}
        </div>
        <div className="galleryControls">
          <button aria-label="Previous colour" onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            {product.colours[index].name} &nbsp; / &nbsp; {index + 1} of{" "}
            {product.colours.length}
          </span>
          <button aria-label="Next colour" onClick={() => step(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="options">
        <div className="eyebrow">{fit} &middot; Scrub set</div>
        <h2>{product.name}</h2>
        <p>
          A short-sleeve V-neck top and matching trousers. Choose from five
          colours.
        </p>
        <div className="text-xl my-5">{price()}</div>
        Colour — {product.colours.find((c) => c.id === colour)?.name}
        <div className="flex gap-1 my-3">
          {product.colours.map((c) => (
            <button
              className="swatch"
              key={c.id}
              title={c.name}
              aria-label={c.name}
              aria-pressed={colour === c.id}
              onClick={() => select(c.id)}
            >
              <span style={{ background: c.hex }} />
            </button>
          ))}
        </div>
        <div className="sizeRow">
          <span>Size &mdash; {size}</span>
          <button onClick={measure}>
            <Ruler size={17} />
            How to measure
          </button>
        </div>
        <div className="sizes grid grid-cols-6 gap-1 mt-3 mb-6">
          {product.sizes.map((s) => (
            <button
              key={s}
              aria-pressed={size === s}
              onClick={() => set({ ...item, size: s })}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-3 mb-3">
          <Quantity value={qty} change={(n) => set({ ...item, qty: n })} />
          <button className="cta grow" onClick={() => buy(false)}>
            <ShoppingBag />
            Add to Cart
          </button>
        </div>
        <button className="cta outlineBtn w-full" onClick={() => buy(true)}>
          Buy Now
        </button>
        <details className="mt-6">
          <summary>
            Design details
            <ChevronDown />
          </summary>
          <p>
            A crossover neckline, single chest pocket and side pockets in the
            trousers. The top and trousers come in the same size.
          </p>
        </details>
        <details>
          <summary>
            Fit and sizing
            <ChevronDown />
          </summary>
          <p>
            Available in {product.sizes.join(", ")}. Check the fit at the
            shoulders and hips, allowing space to reach, sit and bend
            comfortably.
          </p>
        </details>
        <Link
          className="switchFit"
          href={"/" + (fit === "Women" ? "men" : "women") + "?colour=" + colour}
        >
          View the {fit === "Women" ? "men" : "women"}&rsquo;s fit{" "}
          <ChevronRight size={16} />
        </Link>
      </div>
    </section>
  );
}
export function Summary({
  items,
  change,
}: {
  items: Item[];
  change?: (i: Item, n: number) => void;
}) {
  return (
    <>
      {items.map((i) => (
        <div className="line flex gap-4" key={keyOf(i)}>
          <Image
            width={76}
            height={116}
            unoptimized
            className="object-cover object-top self-start"
            alt=""
            src={photo(i.fit, i.colour)}
          />
          <div className="grow">
            {product.name}
            <p>
              {i.fit} · {product.colours.find((c) => c.id === i.colour)?.name} ·{" "}
              {i.size}
            </p>
            <div className="flex justify-between items-center mt-2">
              {change ? (
                <Quantity value={i.qty} change={(n) => change(i, n)} />
              ) : (
                <span>Qty {i.qty}</span>
              )}
              {price(i.qty)}
            </div>
            {change && (
              <button
                className="flex items-center gap-2 text-sm"
                onClick={() => change(i, 0)}
              >
                <Trash2 size={15} /> Remove
              </button>
            )}
          </div>
        </div>
      ))}
      <div className="flex justify-between my-6 text-lg">
        Subtotal <span>{price(total(items))}</span>
      </div>
    </>
  );
}
