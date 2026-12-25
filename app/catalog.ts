export const fits = ["Men", "Women"] as const;
export type Fit = (typeof fits)[number];
export const product = {
  name: "The Essential Scrub",
  price: 2499,
  currency: "INR",
  sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  colours: [
    { name: "Forest Green", hex: "#214335", id: "forest" },
    { name: "Black", hex: "#202020", id: "black" },
    { name: "Navy Blue", hex: "#202942", id: "navy" },
    { name: "Wine / Burgundy", hex: "#59182a", id: "wine" },
    { name: "Grey", hex: "#77777a", id: "grey" },
  ],
};
export const featuredColour = product.colours.find((c) => c.id === "navy")!;
export const business = {
  email: "",
  phone: "",
  location: "",
  instagram: "",
};
export type Item = { fit: Fit; colour: string; size: string; qty: number };
export const photo = (fit: Fit, id: string) =>
  "/au/" + fit + "-" + id + ".webp";
export const keyOf = (i: Item) => [i.fit, i.colour, i.size].join("-");
export const total = (items: Item[]) =>
  items.reduce((sum, i) => sum + i.qty, 0);
export const price = (qty = 1) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: product.currency,
    maximumFractionDigits: 0,
  }).format(product.price * qty);
export function readBag(): Item[] {
  try {
    const data = JSON.parse(localStorage.getItem("so-beau") || "[]");
    return data.filter(
      (i: Item) =>
        i &&
        fits.includes(i.fit) &&
        product.sizes.includes(i.size) &&
        product.colours.some((c) => c.id === i.colour) &&
        Number.isSafeInteger(i.qty) &&
        i.qty > 0,
    );
  } catch {
    return [];
  }
}
