import { notFound, redirect } from "next/navigation";
import { fits, pieceName, styleFrom, product } from "../catalog";
import Store from "../store";

function collection(slug: string) {
  if (slug === "women") redirect("/#collections");
  return fits.find((f) => f.toLowerCase() === slug) ?? notFound();
}

export async function generateMetadata({ params, searchParams }: PageProps<"/[fit]">) {
  return { title: pieceName(styleFrom((await searchParams).style), collection((await params).fit)) + " | SO BEAU" };
}
export default async function Collection({
  params,
  searchParams,
}: PageProps<"/[fit]">) {
  const fit = collection((await params).fit);
  const { colour: requested, style: styleParam } = await searchParams;
  const style = styleFrom(styleParam);
  const colour = product.colours.find((c) => c.id === requested)?.id;
  return <Store key={fit + style + colour} style={style} collection={fit} colour={colour} />;
}
