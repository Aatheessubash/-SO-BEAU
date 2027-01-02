export const fits = ["Tops", "Pants"] as const;
export type Fit = (typeof fits)[number];
export const garmentNames = { Tops: "Women’s Scrub Top", Pants: "Women’s Scrub Pants" } as const;
export const styles = ["Avery", "Meredith"] as const;
export type Style = (typeof styles)[number];
export const styleFrom = (value: unknown): Style =>
  styles.find(style => style.toLowerCase() === value) ?? "Avery";
export const pieceName = (style: Style, fit: Fit) => style + (fit === "Tops" ? " Top" : " Pant");
export const pieceUrl = (style: Style, fit: Fit, colour: string) =>
  "/" + fit.toLowerCase() + "?style=" + style.toLowerCase() + "&colour=" + colour;
export const countries = ["Australia", "New Zealand"] as const;
export type Country = (typeof countries)[number];
export const product = {
  price: 41.03,
  currency: "AUD",
  sizes: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"],
  colours: [
    { name: "Forest Green", hex: "#214335", id: "forest" },
    { name: "Navy Blue", hex: "#202942", id: "navy" },
    { name: "Wine / Burgundy", hex: "#59182a", id: "wine" },
  ],
};
export const featuredColour = product.colours.find((c) => c.id === "navy")!;
export const business = {
  email: "",
  phone: "",
  location: "",
  instagram: "",
  tiktok: "",
  facebook: "",
};
export type Item = { fit: Fit; style: Style; colour: string; size: string; qty: number };
export const photo = (fit: Fit, id: string) =>
  "/au/" + (fit === "Tops" ? "Women" : "Pants") + "-" + id + ".webp";
export const keyOf = (i: Item) => [i.style, i.fit, i.colour, i.size].join("-");
export const total = (items: Item[]) =>
  items.reduce((sum, i) => sum + i.qty, 0);
export const price = (qty = 1) =>
  new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: product.currency,
    currencyDisplay: "code",
  }).format(product.price * qty);
export function readBag(): Item[] {
  try {
    const data = JSON.parse(localStorage.getItem("so-beau") || "[]");
    return data.filter(
      (i: Item) =>
        i &&
        (i.style === undefined || styles.includes(i.style)) &&
        fits.includes(i.fit) &&
        product.sizes.includes(i.size) &&
        product.colours.some((c) => c.id === i.colour) &&
        Number.isSafeInteger(i.qty) &&
        i.qty > 0,
    ).map((i: Item) => ({ ...i, style: i.style ?? "Avery" }));
  } catch {
    return [];
  }
}
