import { notFound } from "next/navigation";
import { fits, product } from "../catalog";
import Store from "../store";

function collection(slug: string) {
  return fits.find((f) => f.toLowerCase() === slug) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/[fit]">) {
  return { title: collection((await params).fit) + "’s Scrubs | SO BEAU" };
}
export default async function Collection({
  params,
  searchParams,
}: PageProps<"/[fit]">) {
  const fit = collection((await params).fit);
  const requested = (await searchParams).colour;
  const colour = product.colours.find((c) => c.id === requested)?.id;
  return <Store key={fit + colour} collection={fit} colour={colour} />;
}
