"use client";
import { useEffect, useRef, useState } from "react";
import Link from "./store-link";
import Image from "next/image";
import {
  ArrowRight,
  Search,
  Globe,
  Check,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
} from "lucide-react";
import { inView, motion, MotionConfig } from "framer-motion";
import {
  fits,
  countries, type Country,
  garmentNames,
  styles, pieceName, pieceUrl, type Style,
  featuredColour,
  photo,
  product,
  business,
  keyOf,
  total,
  readBag,
  type Fit,
  type Item,
} from "./catalog";
import { Shop, Summary } from "./shop";
import { ShopNavigation, StyleLinks } from "./shop-navigation";
import { Collections, DepartmentCollection } from "./collections";
import { Campaign } from "./campaign";
import { CommunityReviews } from "./community";
import { FooterSocials } from "./footer-socials";
import { Details } from "./forms";

const initial: Item = {
  fit: "Tops",
  style: "Avery",
  size: "M",
  qty: 1,
  colour: featuredColour.id,
};
const policies = {
  "Shipping & Returns": "Shipping rates, delivery times and return terms will be published when ordering opens.",
  "Privacy Policy":
    "Your shopping bag is saved in this browser. Remove items to clear it. This preview checks contact and shipping details on your device without submitting them to SO BEAU.",
  "Terms and Conditions":
    "This storefront is a preview. Images and prices are illustrative. Checkout does not create a purchase or collect payment.",
};
type Panel =
  | "Underscrubs"
  | "Select your location"
  | "How to measure"
  | "Sobeau Club"
  | "Menu"
  | "Search"
  | "Shopping bag"
  | "Checkout"
  | keyof typeof policies;
export default function Store({
  collection,
  department,
  style = "Avery",
  colour,
}: {
  collection?: Fit;
  department?: "Men" | "Women";
  style?: Style;
  colour?: string;
}) {
  const [country, setCountry] = useState<Country>("Australia");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("so-beau-country");
      setCountry(countries.find(option => option === saved) ?? "Australia");
    } catch {}
  }, []);
  function chooseCountry(option: Country) {
    setCountry(option);
    try { localStorage.setItem("so-beau-country", option); } catch {}
    dismissPanel();
  }
  const [bag, setBag] = useState<Item[]>([]);
  const [item, set] = useState({
    ...initial,
    style,
    fit: collection ?? initial.fit,
    colour: colour ?? initial.colour,
  });
  const [panel, open] = useState<Panel | null>(null);
  const [showOffer, setShowOffer] = useState(true);
  const [showContactFaqs, setShowContactFaqs] = useState(false);
  const [clubPreview, setClubPreview] = useState(false);
  const [direct, setDirect] = useState<Item | null>(null);

  const [active, activate] = useState(collection ? "shop" : "home");
  const bagButton = useRef<HTMLButtonElement>(null);
  const [flight, setFlight] = useState<{
    src: string;
    from: DOMRect;
    to: DOMRect;
  } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (panel !== "Menu") return;
    const desktop = matchMedia("(min-width: 960px)");
    function dismiss() {
      open(null);
    }
    desktop.addEventListener("change", dismiss);
    window.addEventListener("popstate", dismiss);
    return () => {
      desktop.removeEventListener("change", dismiss);
      window.removeEventListener("popstate", dismiss);
    };
  }, [panel]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = document.querySelectorAll(
      ".collectionIntro, .fitViewport, #about > *, #contact > div, #contact fieldset > *, footer, .addButton",
    );
    return inView(Array.from(targets), (element) => {
      element.classList.add("reveal");
    });
  }, [collection]);
  useEffect(() => {
    setBag(readBag());

    if (collection || department) return;
    const sections = Array.from(document.querySelectorAll("main section"));
    let bounds: { id: string; top: number }[] = [];
    let last = "";
    function track() {
      const line = scrollY + innerHeight * 0.36;
      const id = bounds.find((section) => section.top <= line)?.id ?? "home";
      if (id !== last) {
        last = id;
        activate(id);
      }
    }
    const measure = new ResizeObserver(() => {
      bounds = sections
        .map((el) => ({
          id: el.id,
          top: el.getBoundingClientRect().top + scrollY,
        }))
        .reverse();
      track();
    });
    sections.forEach((el) => measure.observe(el));
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    return () => {
      measure.disconnect();
      window.removeEventListener("scroll", track);
      window.removeEventListener("resize", track);
    };
  }, [collection, department]);

  // Save immediately. The flight is cosmetic and never controls navigation.
  useEffect(() => {
    if (!flight) return;
    if (panel) {
      setFlight(null);
      return;
    }
    const cancel = () => setFlight(null);
    const interrupt = (e: PointerEvent) => {
      if (!(e.target as Element)?.closest(".addButton")) cancel();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancel();
    };
    const timer = window.setTimeout(() => {
      setFlight(null);
      open((current) => current ?? "Shopping bag");
    }, 335);
    window.addEventListener("keydown", escape);
    window.addEventListener("popstate", cancel);
    window.addEventListener("pointerdown", interrupt);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("popstate", cancel);
      window.removeEventListener("pointerdown", interrupt);
    };
  }, [flight, panel]);
  useEffect(() => {
    const el = dialog.current!;
    if (panel) {
      if (!el.open) el.showModal();
      el.scrollTop = 0;

      el.querySelector<HTMLElement>(
        panel === "Search" ? "input" : "button",
      )?.focus();
    } else el.close();
  }, [panel]);
  function dismissPanel() {
    const el = dialog.current;
    if (!el?.open || el.hasAttribute("data-closing")) return;
    el.setAttribute("data-closing", "");
    // Keep the modal and its focus trap intact through the exit transition.
    Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(() => {
      el.removeAttribute("data-closing");
      open(null);
    });
  }
  function save(items: Item[]) {
    setBag(items);
    try {
      localStorage.setItem("so-beau", JSON.stringify(items));
    } catch {}
  }
  function buy(now: boolean, button: HTMLButtonElement) {
    if (flight) return;
    if (now) {
      setDirect(item);
      open("Checkout");
      return;
    }
    button.focus({ preventScroll: true });
    const match = bag.find((i) => keyOf(i) === keyOf(item));
    save(
      match
        ? bag.map((i) => (i === match ? { ...i, qty: i.qty + item.qty } : i))
        : [...bag, item],
    );
    if (
      !bagButton.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      open("Shopping bag");
      return;
    }
    setFlight({
      src: photo(item.fit, item.colour),
      from: button.getBoundingClientRect(),
      to: bagButton.current.getBoundingClientRect(),
    });
  }
  const links = ["Home", "Collections", ...fits, "About", "Contact"].map(
    (label) => {
      const fit = fits.find((f) => f === label);
      const id = label.toLowerCase();
      return (
        <Link
          key={label}
          href={fit ? "/" + id : "/#" + id}
          aria-current={
            fit
              ? collection === fit
                ? "page"
                : undefined
              : active === id
                ? "location"
                : undefined
          }
          onClick={(event) => {
            if (
              event.ctrlKey ||
              event.metaKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            if (panel === "Menu") dialog.current?.close();
            open(null);
            if (!fit && !collection && location.hash === "#" + id) {
              event.preventDefault();
              document.getElementById(id)?.scrollIntoView();
            }
          }}
        >
          {label}
        </Link>
      );
    },
  );
  const social = business.instagram && (
    <a href={business.instagram} target="_blank" rel="noopener noreferrer">
      Instagram <ArrowUpRight size={16} className="inline" />
    </a>
  );
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Skip to content
      </a>
      {showOffer && (
        <div className="offer-strip">
          <button onClick={() => open("Sobeau Club")}>Join Sobeau Club for 10% off your first order</button>
          <button aria-label="Dismiss offer" onClick={() => setShowOffer(false)}><X size={16} /></button>
        </div>
      )}
      <header>
        <Link className="logo" href="/#home" aria-label="SO BEAU home">
          <Image
            src="/so-beau-symbol.png"
            width={192}
            height={160}
            alt=""
            unoptimized
            loading="eager"
          />
          <Image
            src="/so-beau-name.png"
            width={600}
            height={73}
            alt="SO BEAU"
            unoptimized
            loading="eager"
          />
        </Link>
        <ShopNavigation />
        <div className="flex">
          <button
            className="icon header-search"
            aria-label="Search"
            onClick={() => {
              open("Search");
            }}
          >
            <Search /><span>Search</span>
          </button>
          <button className="country-trigger" aria-label={"Change location, " + country + " (AUD)"} aria-haspopup="dialog" onClick={() => open("Select your location")}>
            <Globe size={18} /><span>{country} (AUD)</span>
          </button>

          <button
            ref={bagButton}
            className="icon relative"
            data-catching={flight ? true : undefined}
            aria-label={"Shopping bag, " + total(bag) + " items"}
            onClick={() => open("Shopping bag")}
          >
            <ShoppingBag />
            {flight && <span className="bagBurst" aria-hidden="true" />}
            <motion.span
              key={total(bag)}
              initial={{ scale: 0.82 }}
              transition={{ type: "spring", stiffness: 460, damping: 20 }}
              animate={{ scale: 1 }}
              className="count"
            >
              {total(bag)}
            </motion.span>
          </button>
          <button
            className="icon hamburger"
            aria-label="Menu"
            aria-haspopup="dialog"
            aria-expanded={panel === "Menu"}
            aria-controls="store-drawer"
            onClick={() => open("Menu")}
          >
            <Menu />
          </button>
        </div>
      </header>
      {flight && (
        <motion.div
          aria-hidden="true"
          className="bagFlight"
          style={{ backgroundImage: 'url("' + flight.src + '")' }}
          initial={{
            x: flight.from.left + flight.from.width / 2,
            y: flight.from.top,
            scale: 0.55,
            opacity: 0,
          }}
          animate={{
            x: flight.to.left + flight.to.width / 2,
            y: flight.to.top + flight.to.height / 2,
            scale: [0.4, 1.12, 0.92, 0.12, 0.12],
            rotate: [-9, -7, 7, 0, 0],
            opacity: [0, 1, 1, 0, 0],
          }}
          transition={{
            duration: 0.32,
            times: [0, 0.18, 0.57, 0.81, 1],
            x: { duration: 0.27, ease: [0.55, 0, 0.8, 0.45] },
            y: { duration: 0.27, ease: [0.18, 0.48, 0.42, 1] },
          }}
        />
      )}
      <main
        id="main"
        tabIndex={-1}
        className={collection || department ? "collectionPage" : undefined}
      >
        {department && <DepartmentCollection department={department} />}
        {!collection && !department && (
          <>
            <Campaign />
            <Collections />
          </>
        )}
        {collection && (
          <div className="collectionTitle">
            <Link href="/women">
              <ArrowRight size={16} className="rotate-180" /> Women’s collection
            </Link>
            <h1>{pieceName(style, collection)}</h1>
          </div>
        )}
        {collection && (
          <Shop
            measure={() => open("How to measure")}
            item={item}
            set={set}
            adding={!!flight}
            buy={buy}
          />
        )}
        {!collection && !department && (
          <>
            <section id="about">
              <Image
                src="/ice-atelier.webp"
                alt="SO BEAU label and tonal stitching at the V-neck of a navy blue scrub"
                width={1050}
                height={1050}
                unoptimized
              />
              <div className="story">
                <h2>
                  Beyond the <em>Uniform.</em>
                </h2>
                <p>
                  A pen within reach. A neckline that sits clear of the throat.
                  Room to move from one patient to the next. At SO BEAU, those
                  small details shape the way we design every set.
                </p>
                {[
                  [
                    "Everyday Comfort",
                    "Short sleeves leave your forearms free, and the open V-neck sits away from your throat.",
                  ],
                  [
                    "Functional Design",
                    "A chest pocket keeps a pen close at hand. Side pockets give you room for the small things you carry between rounds.",
                  ],
                  [
                    "Timeless Style",
                    "A matching top and trousers, tonal stitching and a clean neckline keep the focus on the person wearing them.",
                  ],
                ].map(([label, copy]) => (
                  <details key={label}>
                    <summary>
                      {label}
                      <ChevronDown />
                    </summary>
                    <p>{copy}</p>
                  </details>
                ))}
              </div>
            </section>
            <section id="contact" className="wrap split">
              <div>
                <h2>
                  Let's <em>Connect.</em>
                </h2>
                <p>
                  Choosing a size, comparing colours or dressing a whole team?
                  Tell us what you need.
                </p>
                <address className="grid gap-3 not-italic">
                  {business.email && (
                    <a href={"mailto:" + business.email}>{business.email}</a>
                  )}
                  {business.phone && (
                    <a href={"tel:" + business.phone.replaceAll(" ", "")}>
                      {business.phone}
                    </a>
                  )}
                  {business.location}
                  {social}
                </address>
                <div className="quickHelp" id="faqs">
                  <button type="button" className="contact-faq-toggle" aria-expanded={showContactFaqs}
                    aria-controls="contact-questions" onClick={() => setShowContactFaqs(!showContactFaqs)}>
                    Frequently asked questions <ChevronDown size={16} />
                  </button>
                  <div id="contact-questions">
                  <details>
                    <summary>
                      Can I choose different sizes for my top and pants?
                      <ChevronDown />
                    </summary>
                    <p>
                      Yes. Tops and pants are sold separately. Choose a size and colour for each piece.
                    </p>
                  </details>
                  <details>
                    <summary>
                      How do I choose my size?
                      <ChevronDown />
                    </summary>
                    <p>
                      Measure your chest, waist and hips before choosing a fit.{" "}
                      <button
                        type="button"
                        className="underline"
                        onClick={() => open("How to measure")}
                      >
                        View measuring tips
                      </button>
                    </p>
                  </details>
                  <details>
                    <summary>
                      Can I mix colours in one bag?
                      <ChevronDown />
                    </summary>
                    <p>
                      Yes. Add one piece, select another colour, then add it to your
                      bag. Each combination has its own quantity control.
                    </p>
                  </details>
                  </div>
                </div>
              </div>
              <Details />
            </section>
          </>
        )}
      </main>
      <CommunityReviews />
      <section className="club-band" aria-labelledby="club-band-title">
        <div><h2 id="club-band-title">Join the Sobeau Club</h2><p>Get 10% off your first order.</p></div>
        <form onSubmit={event => { event.preventDefault(); setClubPreview(true); }}>
          <input type="email" required autoComplete="email" aria-label="Club email address" placeholder="Email address" />
          <button className="drop-button" type="submit">Subscribe</button>
          {clubPreview && <small role="status">Email signups and discount codes are coming soon.</small>}
        </form>
      </section>
      <footer className="site-footer">
        <div className="footer-brand">
          <Link href="/#home" aria-label="SO BEAU home">
            <Image src="/so-beau-symbol.png" width={54} height={45} alt="" unoptimized />
            <Image src="/so-beau-name.png" width={190} height={24} alt="SO BEAU" unoptimized />
          </Link>
          <p>SO YOU. SO BEAU.</p>
        </div>
        <div><strong>Shop</strong><Link href="/#collections">Shop All</Link><Link href="/tops">Scrub Tops</Link><Link href="/pants">Scrub Pants</Link><button onClick={() => open("Underscrubs")}>Underscrubs</button></div>
        <div><strong>Sobeau</strong><Link href="/#about">About</Link><Link href="/#contact">Team Orders</Link><Link href="/#community">Community</Link></div>
        <div><strong>Help</strong><Link href="/#contact">Contact</Link><button onClick={() => open("How to measure")}>Size Guide</button><button onClick={() => open("Shipping & Returns")}>Shipping &amp; Returns</button><Link href="/#faqs">FAQs</Link></div>
        <FooterSocials />
        <small><span>© {new Date().getFullYear()} Sobeau</span><span className="footer-legal"><button onClick={() => open("Privacy Policy")}>Privacy Policy</button><button onClick={() => open("Terms and Conditions")}>Terms of Service</button></span></small>
      </footer>
      <dialog
        ref={dialog}
        id="store-drawer"
        data-club={panel === "Sobeau Club" || undefined}
        data-menu={panel === "Menu" ? true : undefined}
        onTouchStart={(event) => {
          const finger = event.touches[0];
          swipe.current =
            panel === "Menu" && event.touches.length === 1
              ? { x: finger.clientX, y: finger.clientY }
              : null;
        }}
        onTouchEnd={(event) => {
          const start = swipe.current;
          swipe.current = null;
          if (!start || panel !== "Menu") return;
          const finger = event.changedTouches[0];
          const dx = finger.clientX - start.x;
          if (dx > 65 && dx > 2 * Math.abs(finger.clientY - start.y))
            dismissPanel();
        }}
        onTouchCancel={() => {
          swipe.current = null;
        }}
        aria-label={panel || undefined}
        onCancel={(event) => {
          event.preventDefault();
          dismissPanel();
        }}
        onClick={(e) => {
          if (
            e.target === dialog.current &&
            e.clientX < dialog.current!.getBoundingClientRect().left
          )
            dismissPanel();
        }}
      >
        <div className="drawerHeading">
          {panel === "Menu" ? (
            <Image
              src="/so-beau-name.png"
              alt="SO BEAU"
              width={120}
              height={15}
              unoptimized
            />
          ) : (
            <h2>{panel}</h2>
          )}
          <button className="icon" aria-label="Close" onClick={dismissPanel}>
            <X />
          </button>
        </div>
        {panel === "Underscrubs" && (
          <div><p>Underscrubs are currently unavailable.</p><Link className="underline" href="/#collections" onClick={dismissPanel}>Shop the women&apos;s collection</Link></div>
        )}
        {panel === "Select your location" && (
          <div className="location-picker">
            <h3>{country} (AUD)</h3>
            <p>Your selected location is {country}. Your order currency is Australian dollars (AUD).</p>
            <h4>Asia Pacific</h4>
            {countries.map(option => (
              <button key={option} aria-pressed={country === option} onClick={() => chooseCountry(option)}>
                <span>{option} (AUD)</span>{country === option && <Check size={18} />}
              </button>
            ))}
          </div>
        )}
        {panel === "Sobeau Club" && (
          <div className="club-copy">
            <h3>New scrubs?<br />Take 10% off.</h3>
            <p>Join the Sobeau Club for 10% off your first order.</p>
            <form onSubmit={(event) => { event.preventDefault(); setClubPreview(true); }}>
              <input type="email" required autoComplete="email" aria-label="Email address" placeholder="Email address" />
              <button className="drop-button" type="submit">Get my 10% off</button>
            </form>
            {clubPreview && <p role="status">This storefront is in preview. Email signups and discount codes are coming soon.</p>}
            <small>By joining, you agree to receive marketing emails from Sobeau. Unsubscribe anytime.</small>
            <button className="privacy-link" onClick={() => open("Privacy Policy")}>Privacy Policy</button>
          </div>
        )}
        {panel === "How to measure" && (
          <div className="measure">
            <p>
              Stand comfortably in light clothing. Keep the tape level and snug
              without pulling it tight.
            </p>
            <h3>Chest</h3>
            <p>
              Wrap the tape around the fullest part of your chest, just under
              the arms.
            </p>
            <h3>Waist</h3>
            <p>
              Measure around your natural waist, where your torso bends to the
              side.
            </p>
            <h3>Hips</h3>
            <p>
              With your feet together, measure around the widest part of your
              hips and seat.
            </p>
            <button className="cta w-full mt-8" onClick={dismissPanel}>
              Done
            </button>
          </div>
        )}
        {panel === "Menu" && (
          <>
            <nav aria-label="Mobile navigation">{links}<Link href="/#community" onClick={dismissPanel}>Community</Link></nav>
            <div className="mobile-styles"><StyleLinks onChoose={dismissPanel} /></div>
            <div className="menuTools">
              <button
                onClick={() => {
                  open("Search");
                }}
              >
                <Search size={19} />
                Search
              </button>
              <button onClick={() => open("Shopping bag")}>
                <ShoppingBag size={19} />
                Shopping bag ({total(bag)})
              </button>
            </div>
          </>
        )}
        {panel === "Search" && (
          <SearchPanel
            onChoose={(fit, style, id) => {
              open(null);
              if (collection === fit) set({ ...initial, fit, style, colour: id });
            }}
          />
        )}{" "}
        {panel === "Shopping bag" &&
          (bag.length ? (
            <>
              <Summary
                items={bag}
                change={(i, n) => {
                  if (!n)
                    dialog.current
                      ?.querySelector<HTMLButtonElement>(
                        ".drawerHeading button",
                      )
                      ?.focus({ preventScroll: true });
                  save(
                    bag
                      .map((row) => (row === i ? { ...row, qty: n } : row))
                      .filter((row) => row.qty),
                  );
                }}
              />
              <button
                className="cta w-full"
                onClick={() => {
                  setDirect(null);
                  open("Checkout");
                }}
              >
                Checkout <ArrowRight />
              </button>
              <button className="w-full mt-2 underline" onClick={dismissPanel}>
                Continue shopping
              </button>
            </>
          ) : (
            <>
              <div className="empty">
                <ShoppingBag size={38} />
                <p>Your shopping bag is empty.</p>
              </div>
              <Link className="cta" href="/#collections" onClick={dismissPanel}>
                Explore Collection
              </Link>
            </>
          ))}
        {panel === "Checkout" && (
          <>
            <h3>Order summary</h3>
            <Summary items={direct ? [direct] : bag} />
            <Details country={country} checkout />
            {!direct && (
              <button
                className="underline"
                onClick={() => open("Shopping bag")}
              >
                Back to bag
              </button>
            )}
          </>
        )}
        {panel && panel in policies && (
          <p>{policies[panel as keyof typeof policies]}</p>
        )}
      </dialog>
    </MotionConfig>
  );
}

function SearchPanel({
  onChoose,
}: {
  onChoose: (fit: Fit, style: Style, id: string) => void;
}) {
  const [query, search] = useState("");
  const words = query.toLowerCase().replace(/['’]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
  const matches = (word: string, terms: string) =>
    terms.toLowerCase().split(/[^a-z0-9]+/).some(term => term.startsWith(word));
  const suggestions = styles.flatMap(style => fits.flatMap(fit => {
    const name = pieceName(style, fit);
    const terms = [name, fit, garmentNames[fit], "women womens scrubs"].join(" ");
    const colourWords = words.filter(word => !matches(word, terms));
    if (!colourWords.length) return [{ label: name, fit, style, id: featuredColour.id }];
    return product.colours.filter(colour => colourWords.every(word => matches(word, colour.name)))
      .map(colour => ({ label: colour.name + " " + name, fit, style, id: colour.id }));
  }));
  return (
    <>
      <input
        type="search"
        aria-label="Search collection"
        placeholder="Search tops, pants or colours"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <p className="keyword-heading">Suggested keywords</p>
      <span className="sr-only" role="status">
        {suggestions.length} {suggestions.length === 1 ? "suggestion" : "suggestions"}
      </span>
      <ul className="keyword-list">
        {suggestions.map(({ label, fit, style, id }) => (
          <li key={label}>
            <Link href={pieceUrl(style, fit, id) + "#shop"} onClick={() => onChoose(fit, style, id)}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
      {!suggestions.length && <p>No matching keywords.</p>}
    </>
  );
}
