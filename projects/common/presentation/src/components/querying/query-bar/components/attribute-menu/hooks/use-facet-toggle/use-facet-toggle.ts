import type {
  QuerySortFacet,
  QueryState,
} from "../../../../../query-link/components/query-language/query-language.types";
import type {
  AttributeFacet,
  AttributeIndex,
  FacetStrip,
} from "../../attribute-menu.types";
import type { UseAttributePicksResult } from "../use-attribute-picks/use-attribute-picks.types";
import type { UseFacetToggleResult } from "./use-facet-toggle.types";

// 🧩 Hook

/**
 * Ticks and clears facets of a grouping, selection or sort in the query.
 */
export function useFacetToggle(): UseFacetToggleResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toggleFacet };
}

// 🔏 Private Functions

/** Each facet's attributes, all that are picked, and a disabled path. */
function toFacetMembers(
  { attributes, covered, steps }: AttributeIndex,
  {
    facets,
    path,
    strip,
  }: {
    facets: readonly QuerySortFacet[];
    path: readonly string[];
    strip: "group" | "sort";
  },
): {
  facets: AttributeFacet[];
  isDisabled: boolean;
  picked: ReadonlySet<string>;
} {
  const found: AttributeFacet[] = [];
  const picked = new Set<string>();
  let isDisabled = false;

  for (const step of path) {
    isDisabled ||= attributes.get(step)?.isDisabled === true;
  }

  for (const facet of facets) {
    const slug = steps.get(facet.field) ?? facet.field;
    const members: { field: string; slug: string }[] = [];

    for (const member of covered[strip].get(slug) ?? [slug]) {
      const step = attributes.get(member)?.groupingSteps?.[0];
      const field = strip === "group" && step ? step.slug : member;
      members.push({ field, slug: member });
      picked.add(member);
    }

    found.push({ facet, members });
  }

  return { facets: found, isDisabled, picked };
}

/**
 * Ticks or clears a box in Group, Select or Sort. Gives the query itself when nothing
 * may change.
 */
function toggleFacet(
  index: AttributeIndex,
  query: QueryState,
  {
    path,
    strip,
    toFacets,
  }: {
    path: readonly string[];
    strip: FacetStrip;
    toFacets: UseAttributePicksResult["toFacets"];
  },
): QueryState {
  if (strip === "select") return toggleSelect(index, query, path);

  const slug = path.at(-1) ?? "";
  const covered = index.covered[strip].get(slug);
  const { facets, isDisabled, picked } = toFacetMembers(index, {
    facets: toFacets(query, strip),
    path,
    strip,
  });

  if (covered === undefined || isDisabled) return query;

  const isOn = covered.every((member) => picked.has(member));
  // In Group, an attribute with sizes is picked as its first.
  const step = index.attributes.get(slug)?.groupingSteps?.[0];
  const added = strip === "group" && step ? step.slug : slug;
  const next = toRemainingFacets(facets, {
    added: isOn ? undefined : added,
    removed: toRemovable(index, covered, { isOn, slug, strip }),
  });

  if (next === undefined) return query;

  if (strip === "sort") {
    const sorting = next.length === 0 ? undefined : { facets: next };

    return { ...query, sorting };
  }

  const grouped = Array.from(next, ({ field }) => field);
  const grouping = grouped.length === 0 ? undefined : { facets: grouped };

  return { ...query, grouping };
}

/**
 * Ticks or clears a box in Select, whose root writes out what it holds. The
 * last pick of a required selection stays.
 */
function toggleSelect(
  { attributes, covered, isSelectingRequired }: AttributeIndex,
  query: QueryState,
  path: readonly string[],
): QueryState {
  const targets = covered.select.get(path.at(-1) ?? "");
  const picked = new Set(query.selecting?.attributes);
  let isDisabled = targets === undefined;
  let isOn = true;

  for (const step of path) {
    isDisabled ||= attributes.get(step)?.isDisabled === true;
  }

  for (const slug of targets ?? []) isOn &&= picked.has(slug);

  for (const slug of targets ?? []) {
    if (isOn) picked.delete(slug);
    else picked.add(slug);
  }

  return isDisabled || (isSelectingRequired && picked.size === 0)
    ? query
    : { ...query, selecting: { attributes: [...picked] } };
}

/**
 * The facets without some attributes, splitting any root holding one.
 * An addition takes the first place emptied. Undefined when nothing changes.
 */
function toRemainingFacets(
  facets: readonly AttributeFacet[],
  {
    added,
    removed,
  }: { added: string | undefined; removed: ReadonlySet<string> },
): QuerySortFacet[] | undefined {
  const remaining = new Map<string, QuerySortFacet>();
  let at: number | undefined;

  for (const { facet, members } of facets) {
    const rest: QuerySortFacet[] = [];

    for (const { field, slug } of members) {
      if (!removed.has(slug)) rest.push({ ...facet, field });
    }

    const isSplit = rest.length < members.length;

    if (isSplit) at ??= remaining.size;

    for (const entry of isSplit ? rest : [facet]) {
      if (!remaining.has(entry.field)) remaining.set(entry.field, entry);
    }
  }

  const next = [...remaining.values()];

  if (added === undefined) return at === undefined ? undefined : next;

  next.splice(at ?? next.length, 0, { field: added, order: "ASCENDING" });

  return next;
}

/**
 * The attributes a change takes: never a required grouping, and for a sort added
 * those of its set and the standing default.
 */
function toRemovable(
  { attributes }: AttributeIndex,
  covered: readonly string[],
  {
    isOn,
    slug: picked,
    strip,
  }: { isOn: boolean; slug: string; strip: "group" | "sort" },
): ReadonlySet<string> {
  const removable = new Set<string>();

  for (const slug of covered) {
    const isKept =
      isOn &&
      strip === "group" &&
      attributes.get(slug)?.isGroupingRequired === true;

    if (!isKept) removable.add(slug);
  }

  if (isOn || strip === "group") return removable;

  for (const slug of attributes.get(picked)?.replaces ?? []) {
    removable.add(slug);
  }

  for (const { slug, standing } of attributes.values()) {
    if (standing) removable.add(slug);
  }

  return removable;
}
