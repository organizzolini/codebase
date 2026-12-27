import type { QuerySortLevel, QueryState } from "../../../../query-bar.types";
import type {
  AttributeIndex,
  AttributeLevel,
} from "../../attribute-menu.types";
import { useAttributePicks } from "../use-attribute-picks/use-attribute-picks";
import { useAttributeIndex } from "../../components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useGrouping } from "../../../arrangement-strips/components/group-strip/hooks/use-grouping/use-grouping";
import type { UseAttributePicksResult } from "../use-attribute-picks/use-attribute-picks.types";
import type { UseAttributeIndexResult } from "../../components/attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { UseGroupingResult } from "../../../arrangement-strips/components/group-strip/hooks/use-grouping/use-grouping.types";
import { useCallback } from "react";
import type { UseLevelToggleResult } from "./use-level-toggle.types";

// 🧩 Hook

/**
 * DOC:use-level-toggle
 */
export function useLevelToggle(): UseLevelToggleResult {
  // 🪝 Hooks
  const { toLevels } = useAttributePicks();
  const { boxState } = useAttributeIndex();
  const { toGrouping } = useGrouping();

  // 🏗 Setup

  // 💪 Handlers
  const toggleLevel = useCallback(
    (
      index: AttributeIndex,
      query: QueryState,
      options2: { path: readonly string[]; strip: "group" | "sort" },
    ): QueryState =>
      toggleLevelUsing(boxState, toGrouping, toLevels, index, query, options2),
    [boxState, toGrouping, toLevels],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toggleLevel };
}

// 🔏 Private Functions

/**
 * Ticks or clears a box in Group or Sort. Gives the query itself when nothing
 * may change.
 */
function toggleLevelUsing(
  boxState: UseAttributeIndexResult["boxState"],
  toGrouping: UseGroupingResult["toGrouping"],
  toLevels: UseAttributePicksResult["toLevels"],
  index: AttributeIndex,
  query: QueryState,
  { path, strip }: { path: readonly string[]; strip: "group" | "sort" },
): QueryState {
  const slug = path.at(-1) ?? "";
  const covered = index.covered[strip].get(slug);
  const { isDisabled, levels, picked } = toLevelMembers(index, {
    levels: toLevels(query, strip),
    path,
    strip,
  });

  if (covered === undefined || isDisabled) return query;

  const isOn = boxState(covered, picked) === "on";
  // In Group, an attribute with sizes is picked as its first.
  const step = index.attributes.get(slug)?.groupingSteps?.[0];
  const added = strip === "group" && step ? step.slug : slug;
  const next = toRemainingLevels(levels, {
    added: isOn ? undefined : added,
    removed: toRemovable(index, covered, { isOn, slug, strip }),
  });

  if (next === undefined) return query;

  if (strip === "sort") {
    const sorting = next.length === 0 ? undefined : { levels: next };

    return { ...query, sorting };
  }

  const grouping = toGrouping({
    filters: [...(query.grouping?.filters ?? [])],
    levels: Array.from(next, ({ field }) => field),
  });

  return { ...query, grouping };
}

/** Each level's attributes, all that are picked, and a disabled path. */
function toLevelMembers(
  { attributes, covered, steps }: AttributeIndex,
  {
    levels,
    path,
    strip,
  }: {
    levels: readonly QuerySortLevel[];
    path: readonly string[];
    strip: "group" | "sort";
  },
): {
  isDisabled: boolean;
  levels: AttributeLevel[];
  picked: ReadonlySet<string>;
} {
  const found: AttributeLevel[] = [];
  const picked = new Set<string>();
  let isDisabled = false;

  for (const step of path) {
    isDisabled ||= attributes.get(step)?.isDisabled === true;
  }

  for (const level of levels) {
    const slug = steps.get(level.field) ?? level.field;
    const members: { field: string; slug: string }[] = [];

    for (const member of covered[strip].get(slug) ?? [slug]) {
      const step = attributes.get(member)?.groupingSteps?.[0];
      const field = strip === "group" && step ? step.slug : member;
      members.push({ field, slug: member });
      picked.add(member);
    }

    found.push({ level, members });
  }

  return { isDisabled, levels: found, picked };
}

/**
 * The levels without some attributes, splitting any root holding one.
 * An addition takes the first place emptied. Undefined when nothing changes.
 */
function toRemainingLevels(
  levels: readonly AttributeLevel[],
  {
    added,
    removed,
  }: { added: string | undefined; removed: ReadonlySet<string> },
): QuerySortLevel[] | undefined {
  const remaining = new Map<string, QuerySortLevel>();
  let at: number | undefined;

  for (const { level, members } of levels) {
    const rest: QuerySortLevel[] = [];

    for (const { field, slug } of members) {
      if (!removed.has(slug)) rest.push({ ...level, field });
    }

    const isSplit = rest.length < members.length;

    if (isSplit) at ??= remaining.size;

    for (const entry of isSplit ? rest : [level]) {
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
