import "./style.css";

export const viewport = { themeColor: "#112640" };
export const metadata = {
  openGraph: {
    title: "SO BEAU | Premium Medical Apparel",
    type: "website",
    siteName: "SO BEAU",
  },
  title: "SO BEAU | Premium Medical Apparel",
  description:
    "Shop women’s scrub tops and pants in three coordinating colours. Choose each piece in your own size.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
