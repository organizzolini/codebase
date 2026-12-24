import type { CatalogQuery } from "../../src/graphql/generated/operations";

/** Slug, name, parents and flags: D, F, G, S and O. */
const TAGS: readonly (readonly [string, string, string, string])[] = [
  ["primality", "Primality", "", "GS"],
  ["prime", "Prime", "primality", "F"],
  ["mersenne-prime", "Mersenne prime", "prime", "F"],
  ["composite", "Composite", "primality", "F"],
  ["perfection", "Perfection", "", "FGS"],
  ["exact-ratio", "Exact ratio", "perfection", "FGS"],
  ["multi-perfect", "Multi-perfect", "exact-ratio", "FGS"],
  ["perfect", "Perfect", "abundance in-a-loop multi-perfect", "F"],
  ["near-misses", "Near misses", "perfection", "FGS"],
  ["quasi-perfect", "Quasi perfect", "near-misses quasi-abundance", "DF"],
  ["aliquot", "Aliquot", "", ""],
  ["abundance", "Abundance", "aliquot", "GSO"],
  ["deficient", "Deficient", "abundance", "F"],
  ["abundant", "Abundant", "abundance", "FGS"],
  ["primitive-abundant", "Primitive abundant", "abundant", "F"],
  ["weird", "Weird", "abundant", "F"],
  ["aliquot-fate", "Fate", "aliquot", "GS"],
  ["in-a-loop", "In a loop", "aliquot-fate", "FGS"],
  ["sociable", "Sociable", "in-a-loop", "F"],
  ["quasi-aliquot", "Quasi aliquot", "", ""],
  ["quasi-abundance", "Quasi abundance", "quasi-aliquot", "GSO"],
  ["quasi-abundant", "Quasi abundant", "quasi-abundance", "F"],
];

/** The fixture's tags, and the attribute the API holds for each. */
export const TAG_GRAPH: Pick<CatalogQuery["catalog"], "attributes" | "tags"> = {
  attributes: TAGS.map(([slug, name]) => toAttribute(slug, name)),
  tags: TAGS.map(([slug, name, parents, flags]) => ({
    isDisabled: flags.includes("D"),
    isFilterable: flags.includes("F"),
    isGroupable: flags.includes("G"),
    isSelectable: flags.includes("S"),
    isSortable: flags.includes("O"),
    name,
    note: flags.includes("D") ? "No number is known to be one." : "",
    oeis: slug === "weird" ? ["A006037"] : [],
    parents: parents === "" ? [] : parents.split(" "),
    slug,
  })),
};

/** Whether a tag, or any below it, can be picked in a filter. */
function canPick(slug: string): boolean {
  return TAGS.some((tag) => {
    const [child, , parents, flags] = tag;

    return (
      (child === slug && flags.includes("F")) ||
      (parents.split(" ").includes(slug) && canPick(child))
    );
  });
}

/** A tag's attribute, its strips read from its flags as the API reads them. */
function toAttribute(
  slug: string,
  name: string,
): CatalogQuery["catalog"]["attributes"][number] {
  const flags = TAGS.find(([other]) => other === slug)?.[3] ?? "";
  const isBranch = TAGS.some((tag) => tag[2].split(" ").includes(slug));
  const strips: CatalogQuery["catalog"]["attributes"][number]["strips"] = [];

  if (isBranch && canPick(slug)) strips.push("FILTER");
  if (flags.includes("G")) strips.push("GROUP");
  if (flags.includes("S")) strips.push("SELECT");
  if (flags.includes("O")) strips.push("SORT");

  return {
    isDiscrete: isBranch,
    isNumeric: false,
    name,
    note: flags.includes("D") ? "No number is known to be one." : "",
    slug,
    strips,
  };
}
