import type {
  QueryCatalogLimits,
  QueryState,
} from "../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeIndex,
  AttributeRowModel,
  AttributeStrip,
  AttributeView,
  BoxState,
} from "../../../../attribute-menu.types";
import type { KeyboardEvent, MouseEvent } from "react";
import { useQueryCatalog } from "../../../../../../hooks/use-query-catalog/use-query-catalog";
import { useAttributeIndex } from "../../../attribute-index/hooks/use-attribute-index/use-attribute-index";
import type { UseQueryCatalogResult } from "../../../../../../hooks/use-query-catalog/use-query-catalog.types";
import type { UseAttributeIndexResult } from "../../../attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import { useCallback } from "react";
import type { UseAttributeRowsResult } from "./use-attribute-rows.types";

// 🧩 Hook

/**
 * DOC:use-attribute-rows
 */
export function useAttributeRows(): UseAttributeRowsResult {
  // 🪝 Hooks
  const { toFilterLimitReason } = useQueryCatalog();
  const { boxState, expandLevels } = useAttributeIndex();

  // 🏗 Setup

  // 💪 Handlers
  const toOverReason = useCallback(
    (
      options: {
        index: AttributeIndex;
        maximum?: number | undefined;
        query: QueryState;
        /** The most attributes a sorting reaches, its roots expanded. */
        reach?: number | undefined;
        strip: AttributeStrip;
      },
      next: QueryState,
      options2: readonly [number, number],
    ): string | undefined =>
      toOverReasonUsing(
        expandLevels,
        toFilterLimitReason,
        options,
        next,
        options2,
      ),
    [expandLevels, toFilterLimitReason],
  );
  const toRows = useCallback(
    (
      view: AttributeView,
      nodes: readonly { path: readonly string[]; trail?: string }[],
      open: readonly string[],
    ): AttributeRowModel[] => toRowsUsing(boxState, view, nodes, open),
    [boxState],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toCaps, toOverReason, toReferences, toRowHandlers, toRows };
}

// 🔏 Private Functions

/** What a strip's ticks may not pass: its own maximum, and a sorting's reach. */
function toCaps(
  limits: QueryCatalogLimits | undefined,
  strip: AttributeStrip,
): { maximum: number | undefined; reach: number | undefined } {
  const maximum = {
    filter: limits?.filterNodes,
    group: limits?.groupingLevels,
    sort: limits?.sortingLevels,
  }[strip];
  const reached = strip === "sort" ? limits?.sortingAttributes : undefined;

  return { maximum, reach: reached ?? undefined };
}

/** Why a toggled query passes a limit by growing; clears never do. */
function toOverReasonUsing(
  expandLevels: UseAttributeIndexResult["expandLevels"],
  toFilterLimitReason: UseQueryCatalogResult["toFilterLimitReason"],
  {
    index,
    maximum = Infinity,
    query,
    reach,
    strip,
  }: {
    index: AttributeIndex;
    maximum?: number | undefined;
    query: QueryState;
    /** The most attributes a sorting reaches, its roots expanded. */
    reach?: number | undefined;
    strip: AttributeStrip;
  },
  next: QueryState,
  [nodes, held]: readonly [number, number],
): string | undefined {
  if (strip === "filter") {
    return nodes > maximum && nodes > held
      ? toFilterLimitReason(maximum)
      : undefined;
  }

  const attributes = [...index.attributes.values()];
  const name = strip === "group" ? "Grouping" : "Sorting";
  // A root in Group is as many levels in the results; in Sort it is one.
  let count = next.sorting?.levels.length ?? 0;
  let before = query.sorting?.levels.length ?? 0;

  if (strip === "group") {
    count = expandLevels(attributes, next.grouping?.levels ?? []).length;
    before = expandLevels(attributes, query.grouping?.levels ?? []).length;
  }

  if (count > maximum && count > before) {
    return `${name} limit reached: levels ${maximum}.`;
  }

  if (reach === undefined) return undefined;

  const after = expandLevels(
    attributes,
    (next.sorting?.levels ?? []).map(({ field }) => field),
    "sort",
  ).length;
  const current = expandLevels(
    attributes,
    (query.sorting?.levels ?? []).map(({ field }) => field),
    "sort",
  ).length;

  return after > reach && after > current
    ? `Sorting limit reached: attributes ${reach}.`
    : undefined;
}

/** An attribute's references, `link` first, each with what names it aloud. */
function toReferences({
  link,
  links = [],
  name,
}: Attribute): { href: string; label: string; spoken: string }[] {
  const references = link
    ? [{ href: link, label: "Learn more", spoken: `Learn more about ${name}` }]
    : [];

  for (const { href, label } of links) {
    references.push({ href, label, spoken: `${label}, ${name}` });
  }

  return references;
}

/** A row's click and keys: what ticks, what opens, the rest the caller's. */
function toRowHandlers({
  canTick,
  onKeyDown,
  onOpen,
  onTick,
}: {
  canTick: boolean;
  onKeyDown: ((event: KeyboardEvent<HTMLDivElement>) => void) | undefined;
  /** Given by a row that opens. */
  onOpen: ((byKey: boolean) => void) | undefined;
  onTick: () => void;
}): {
  handleClick: (event: MouseEvent<HTMLDivElement>) => void;
  handleKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
} {
  return {
    handleClick: (event) => {
      const { target } = event;

      // Links and the end slot, whose menus may be portals, act for themselves.
      if (
        !(target instanceof Element) ||
        !event.currentTarget.contains(target) ||
        target.closest('a, [data-slot="attribute-end"]') !== null
      ) {
        return;
      }

      const isBox = target.closest('[data-slot="attribute-box"]') !== null;

      if (!isBox && onOpen !== undefined) onOpen(false);
      else if (canTick) onTick();
    },
    handleKeyDown: (event) => {
      const { altKey, ctrlKey, currentTarget, key, metaKey, target } = event;

      // Keys on a link or the end slot are theirs.
      if (target !== currentTarget || altKey || ctrlKey || metaKey) return;

      if (key !== "Enter" && key !== " ") {
        onKeyDown?.(event);

        return;
      }

      event.preventDefault();

      if (key === "Enter" && onOpen !== undefined) onOpen(true);
      else if (canTick) onTick();
    },
  };
}

/** Each node's row: its box, what is picked, and why it cannot be. */
function toRowsUsing(
  boxState: UseAttributeIndexResult["boxState"],
  view: AttributeView,
  nodes: readonly { path: readonly string[]; trail?: string }[],
  open: readonly string[],
): AttributeRowModel[] {
  // Only Filter lists values, so elsewhere only a root opens.
  const depth = view.strip === "filter" ? 2 : 1;
  const rows: AttributeRowModel[] = [];

  for (const { path, trail } of nodes) {
    const slug = path.at(-1) ?? "";
    const attribute = view.index.attributes.get(slug);

    if (attribute === undefined) continue;

    let isDisabled = false;

    for (const step of path) {
      isDisabled ||= view.index.attributes.get(step)?.isDisabled === true;
    }

    const opens = path.length <= depth && !isDisabled;
    const waiting = toWaiting(view, slug);
    const isShown = isDisabled || waiting !== undefined;
    const state = boxState(
      view.index.covered[view.strip].get(slug),
      view.picked,
    );
    const box = toBox(view, slug, { isDisabled, isShown, state });

    rows.push({
      attribute,
      beneath: opens ? toBeneath(view, slug) : undefined,
      blocked:
        box === undefined || isDisabled
          ? undefined
          : (waiting ?? toStandingReason(view, slug)),
      box,
      isDisabled,
      isExpanded: opens ? open[path.length - 1] === slug : undefined,
      path,
      place: view.places.get(slug),
      trail,
    });
  }

  return rows;
}

/** How many are picked beneath, ranges too, or that an input has a value. */
function toBeneath(
  { either, index, picked, query, strip }: AttributeView,
  slug: string,
): string | undefined {
  let count = 0;

  for (const held of index.covered[strip].get(slug) ?? []) {
    count += picked.has(held) ? 1 : 0;
  }

  let ranges = 0;

  if (strip === "filter") {
    const inputs = new Set<string>(index.inputs.has(slug) ? [slug] : []);

    for (const child of index.children.get(slug) ?? []) {
      if (index.inputs.has(child.slug)) inputs.add(child.slug);
    }

    for (const rule of query.filtering?.rules ?? []) {
      if (rule.either !== either) continue;

      count += inputs.has(rule.field) ? 1 : 0;

      if (inputs.has(index.ranged.get(rule.field) ?? "")) {
        ranges += rule.values.length;
      }
    }
  }

  count += ranges;

  if (count === 0) return undefined;

  return index.inputs.has(slug) && ranges === 0 ? "Set" : `${count} picked`;
}

/** A node's box, dimmed where it is disabled or its values are not here. */
function toBox(
  { index, strip }: AttributeView,
  slug: string,
  {
    isDisabled,
    isShown,
    state,
  }: { isDisabled: boolean; isShown: boolean; state: BoxState },
): BoxState | undefined {
  // A value typed or picked as days has no box.
  if (strip === "filter" && index.inputs.has(slug)) return undefined;

  if (strip === "sort" && index.attributes.get(slug)?.isSortHeading) {
    return undefined;
  }

  if (index.covered[strip].has(slug) && !isDisabled) return state;

  return isShown ? "off" : undefined;
}

/** Why a box standing for the default sort alone cannot be cleared. */
function toStandingReason(
  { index, strip }: AttributeView,
  slug: string,
): string | undefined {
  if (strip !== "sort") return undefined;

  const [only = "", ...others] = index.covered.sort.get(slug) ?? [];

  return others.length === 0 && index.attributes.get(only)?.standing
    ? "The default sort can only be reversed."
    : undefined;
}

/** Why a node's values are not all here, if they are not. */
function toWaiting(
  { failed, index, loading, strip }: AttributeView,
  slug: string,
): string | undefined {
  if (strip !== "filter") return undefined;

  let isFailed = failed.has(slug);
  let isLoading = loading.has(slug);

  for (const child of index.children.get(slug) ?? []) {
    isFailed ||= failed.has(child.slug);
    isLoading ||= loading.has(child.slug);
  }

  if (isFailed) return "Values could not load.";

  return isLoading ? "Values are still loading." : undefined;
}
