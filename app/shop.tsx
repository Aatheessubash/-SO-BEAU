import { useState } from "react";
import Link from "./store-link";
import Image from "next/image";
import {
  Check,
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
import { styles, pieceName, pieceUrl, product, photo, price, keyOf, total, type Item } from "./catalog";

export function Thumbnail({
  fit,
  colour,
  width,
  height,
  className,
}: Pick<Item, "fit" | "colour"> & {
  width: number;
  height: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span
        aria-hidden="true"
        className={"colourFallback " + (className ?? "")}
        style={{
          width,
          height,
          backgroundColor: product.colours.find((c) => c.id === colour)?.hex,
        }}
      />
    );
  return (
    <Image
      src={photo(fit, colour)}
      unoptimized
      width={width}
      height={height}
      alt=""
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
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
      <span className="quantityValue" key={value}>
        {value}
      </span>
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
  adding,
  buy,
}: {
  measure: () => void;
  item: Item;
  set: (i: Item) => void;
  adding: boolean;
  buy: (now: boolean, button: HTMLButtonElement) => void;
}) {
  const { fit, style, colour, size, qty } = item;
  const [zoom, zoomTo] = useState(false);
  const [picture, setPicture] = useState<{
    colour: string;
    failed: boolean;
  } | null>(null);
  const pending = picture?.colour !== colour;
  const failed = !pending && picture?.failed;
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
            aria-busy={pending}
            disabled={failed}
            aria-pressed={zoom}
            aria-label={
              failed
                ? "Photo unavailable"
                : zoom
                  ? "Show full outfit"
                  : "Zoom in on fabric"
            }
            onClick={() => zoomTo(!zoom)}
          >
            {failed && (
              <strong role="status">
                Photo unavailable. Try another colour.
              </strong>
            )}
            <Image
              key={colour}
              hidden={!!failed}
              onError={({ currentTarget }) => {
                if (!currentTarget.isConnected) return;
                currentTarget.parentElement!.style.backgroundImage = "none";
                zoomTo(false);
                setPicture({ colour, failed: true });
              }}
              onLoad={({ currentTarget: image }) => {
                if (!image.isConnected) return;
                setPicture({ colour, failed: false });
                const frame = image.parentElement!;
                const src = image.currentSrc;
                const remember = () => {
                  if (image.isConnected && image.currentSrc === src)
                    frame.style.backgroundImage = 'url("' + src + '")';
                };
                if (
                  frame.style.backgroundImage &&
                  frame.style.backgroundImage !== "none" &&
                  !matchMedia("(prefers-reduced-motion: reduce)").matches
                ) {
                  image
                    .getAnimations()
                    .filter((a) => a.id === "colour-change")
                    .forEach((a) => a.cancel());
                  // Expand from the selected thumbnail while the previous photo stays underneath.
                  const origin = ((index + 0.5) / product.colours.length) * 100;
                  image.animate(
                    [
                      {
                        clipPath: "circle(0% at " + origin + "% 100%)",
                        scale: "1.11",
                      },
                      {
                        clipPath: "circle(145% at " + origin + "% 100%)",
                        scale: "1",
                      },
                    ],
                    {
                      id: "colour-change",
                      duration: 380,
                      easing: "cubic-bezier(.32,.05,.15,1)",
                    },
                  ).onfinish = remember;
                } else remember();
              }}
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
            {pending && (
              <strong className="photoLoading" role="status">
                Loading {product.colours[index].name}&hellip;
              </strong>
            )}
            {!failed && <span>{zoom ? <ZoomOut /> : <ZoomIn />}</span>}
          </button>
        </div>
        {fit === "Pants" && <small>Illustrative product image</small>}
        <div className="proofs" aria-label="Compare colours">
          {product.colours.map((c, i) => (
            <button
              key={c.id}
              style={{ animationDelay: 120 + i * 55 + "ms" }}
              aria-label={"View " + c.name + " photo"}
              aria-pressed={c.id === colour}
              onClick={() => select(c.id)}
            >
              <Thumbnail fit={fit} colour={c.id} width={94} height={114} />
            </button>
          ))}
          <span
            aria-hidden="true"
            className="photoSelection"
            style={{
              transform:
                "translateX(calc(" + index * 100 + "% + " + index * 8 + "px))",
            }}
          />
        </div>
        <div className="galleryControls">
          <button aria-label="Previous colour" onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            <span key={colour} className="photoCaption">
              {product.colours[index].name} &nbsp; / &nbsp; {index + 1} of{" "}
              {product.colours.length}
            </span>
          </span>
          <button aria-label="Next colour" onClick={() => step(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="options">
        <div className="eyebrow">Women &middot; {fit}</div>
        <h2>{pieceName(style, fit)}</h2>
        <nav className="style-choices" aria-label="Choose a style">
          {styles.map(option => <Link key={option} href={pieceUrl(option, fit, colour)} aria-current={option === style ? "page" : undefined}>{option}</Link>)}
        </nav>
        <p>
          {fit === "Tops" ? "Short sleeves, a crossover V-neck and a chest pocket." : "Wear your pants with the matching scrub top, or choose another colour."}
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
        <div className="sizes grid grid-cols-4 sm:grid-cols-7 gap-1 mt-3 mb-6">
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
          <button
            className="cta grow addButton"
            aria-label={adding ? "Added to cart" : "Add to Cart"}
            aria-disabled={adding}
            onClick={(event) => buy(false, event.currentTarget)}
          >
            <span role="status">
              {adding ? (
                <span className="added">
                  <Check /> Added
                </span>
              ) : (
                <span>
                  <ShoppingBag /> Add to Cart
                </span>
              )}
            </span>
          </button>
        </div>
        <button
          className="cta outlineBtn w-full"
          disabled={adding}
          onClick={(event) => buy(true, event.currentTarget)}
        >
          Buy Now
        </button>
        <details className="mt-6">
          <summary>
            Design details
            <ChevronDown />
          </summary>
          <p>
            Tops and pants are sold individually in three coordinating colours.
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
          href={pieceUrl(style, fit === "Tops" ? "Pants" : "Tops", colour)}
        >
          Shop matching {fit === "Tops" ? "pants" : "tops"}{" "}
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
          <Thumbnail
            fit={i.fit}
            colour={i.colour}
            width={76}
            height={116}
            className="object-cover object-top self-start"
          />
          <div className="grow">
            {pieceName(i.style, i.fit)}
            <p>
              {product.colours.find((c) => c.id === i.colour)?.name} ·{" "}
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
