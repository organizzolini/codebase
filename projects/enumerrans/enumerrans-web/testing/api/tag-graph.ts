import type { AttributesQuery } from "../../src/graphql/generated/operations";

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
function toAttribute([
  slug,
  name,
  parents,
  flags,
]: (typeof TAGS)[number]): AttributesQuery["attributes"]["attributes"][number] {
  const isBranch = TAGS.some((tag) => tag[2].split(" ").includes(slug));
  const [parent = null, ...furtherParents] =
    parents === "" ? [] : parents.split(" ");
  const strips: AttributesQuery["attributes"]["attributes"][number]["strips"] =
    [];
  const isDisabled = flags.includes("D");

  if (isBranch && canPick(slug)) strips.push("FILTER");
  if (flags.includes("G")) strips.push("GROUP");
  if (flags.includes("S")) strips.push("SELECT");
  if (flags.includes("O")) strips.push("SORT");

  return {
    buckets: null,
    count: isDisabled ? 0 : 1234,
    furtherParents,
    isDisabled,
    isDiscrete: isBranch,
    isFilterable: flags.includes("F"),
    isNumeric: false,
    isTag: true,
    name,
    note: isDisabled ? "No number is known to be one." : "",
    oeis: slug === "weird" ? ["A006037"] : [],
    parent,
    slug,
    strips,
  };
}

/** The fixture's tags, as the attributes the API holds for them. */
export const TAG_ATTRIBUTES: AttributesQuery["attributes"]["attributes"] =
  TAGS.map((tag) => toAttribute(tag));
