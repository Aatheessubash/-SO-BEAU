import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import Link from "./store-link";
import { fits, styles, pieceName, pieceUrl } from "./catalog";

export function StyleLinks({ onChoose }: { onChoose: () => void }) {
  return styles.map(style => (
    <div className="nav-style" key={style}>
      <strong>{style}</strong>
      {fits.map(fit => <Link key={fit} href={pieceUrl(style, fit, "navy")} onClick={onChoose}>{pieceName(style, fit)}</Link>)}
    </div>
  ));
}

export function ShopNavigation() {
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const pinned = useRef(false);
  function close() {
    pinned.current = false;
    setExpanded(false);
  }
  useEffect(() => {
    if (!expanded) return;
    const desktop = matchMedia("(min-width: 960px)");
    function outside(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest(".shop-navigation")) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    desktop.addEventListener("change", close);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", close);
      window.removeEventListener("popstate", close);
    };
  }, [expanded]);
  return (
    <nav aria-label="Main navigation" className="shop-navigation"
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
      <Link href="/#collections" onPointerEnter={close} onClick={close}>New Drop</Link>
      <div className="women-disclosure" onPointerLeave={() => { if (!pinned.current) close(); }}>
        <button ref={trigger} aria-expanded={expanded} aria-controls="women-navigation"
          onPointerEnter={event => { if (event.pointerType === "mouse") setExpanded(true); }}
          onClick={() => { if (pinned.current) close(); else { pinned.current = true; setExpanded(true); } }}>
          Women <ChevronDown size={14} />
        </button>
        <div id="women-navigation" className="women-panel" hidden={!expanded}>
          <div className="nav-feature"><Image src="/edition-navy.webp" alt="" fill unoptimized />
            <Link href="/#collections" onClick={close}>Shop the collection <ArrowUpRight size={18} /></Link>
          </div>
          <StyleLinks onChoose={close} />
          <div className="nav-style"><strong>Shop by piece</strong><Link href="/tops" onClick={close}>Scrub Tops</Link><Link href="/pants" onClick={close}>Scrub Pants</Link></div>
        </div>
      </div>
      <Link href="/#about" onPointerEnter={close} onClick={close}>About</Link>
      <Link href="/#community" onPointerEnter={close} onClick={close}>Community</Link>
    </nav>
  );
}
