import "@fontsource-variable/dm-sans";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "./style.css";
export const viewport = { themeColor: "#033BD7" };
export const metadata = {
  openGraph: {
    title: "SO BEAU | Premium Medical Apparel",
    type: "website",
    siteName: "SO BEAU",
  },
  title: "SO BEAU | Premium Medical Apparel",
  description:
    "Explore the Essential Scrub by SO BEAU. Medical scrubs for women and men in five distinctive colours.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
