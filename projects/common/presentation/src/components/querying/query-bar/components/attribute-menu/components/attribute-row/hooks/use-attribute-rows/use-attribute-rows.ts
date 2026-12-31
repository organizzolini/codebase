import { VALUED_STRIPS } from "../../../../../../query-bar.constants";

import type {
  AttributeRowModel,
  AttributeView,
  BoxState,
} from "../../../../attribute-menu.types";
import type { UseAttributeRowsResult } from "./use-attribute-rows.types";
import type { KeyboardEvent, MouseEvent } from "react";

// 🧩 Hook

/**
 * Works out what each row of an attribute menu draws and does.
 */
export function useAttributeRows(): UseAttributeRowsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toRowHandlers, toRows };
}

// 🔏 Private Functions

/** How a box over some slugs is drawn, given what is picked. */
function boxState(
  covered: readonly string[] | undefined,
  picked: ReadonlySet<string>,
): BoxState {
  let count = 0;

  for (const slug of covered ?? []) count += picked.has(slug) ? 1 : 0;

  if (count === 0) return "off";

  return count === covered?.length ? "on" : "partial";
}

/** Rows with a heading on each value that starts a section. */
function headSections(rows: readonly AttributeRowModel[]): AttributeRowModel[] {
  // An attribute's section is its root, and a search's trail says a value's.
  const sections = rows.map(({ attribute, path, trail }) =>
    path.length > 2 && trail === undefined
      ? (attribute.section ?? undefined)
      : undefined,
  );

  return rows.map((row, at) =>
    sections[at] === undefined || sections[at] === sections[at - 1]
      ? row
      : { ...row, heading: sections[at] },
  );
}

/** Whether a row opens: roots, and attributes where values are listed; in Select, only over something. */
function isOpening(
  { index, strip }: AttributeView,
  path: readonly string[],
): boolean {
  if (path.length > (VALUED_STRIPS.has(strip) ? 2 : 1)) return false;

  let isHolding = strip !== "select";

  for (const { slug } of index.children.get(path.at(-1) ?? "") ?? []) {
    isHolding ||= index.offered.select.has(slug);
  }

  return isHolding;
}

/** How many are picked beneath, ranges and typed filters too, or that an input has one. */
function toBeneath(
  { either, index, picked, query, strip }: AttributeView,
  slug: string,
): AttributeRowModel["beneath"] {
  let count = 0;

  for (const held of index.covered[strip].get(slug) ?? []) {
    count += picked.has(held) ? 1 : 0;
  }

  let typed = 0;

  if (strip === "filter") {
    const inputs = new Set<string>(index.inputs.has(slug) ? [slug] : []);

    for (const child of index.children.get(slug) ?? []) {
      if (index.inputs.has(child.slug)) inputs.add(child.slug);
    }

    for (const rule of query.filtering?.rules ?? []) {
      if (rule.either !== either) continue;

      // One naming a picked value is counted by its values above.
      const [first = ""] = rule.values;
      typed += inputs.has(rule.field) && !picked.has(first) ? 1 : 0;

      if (inputs.has(index.ranged.get(rule.field) ?? "")) {
        count += rule.values.length;
      }
    }
  }

  if (count + typed === 0) return undefined;

  return index.inputs.has(slug) && count === 0 ? "Set" : count + typed;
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
function toRows(
  view: AttributeView,
  nodes: readonly { path: readonly string[]; trail?: string }[],
  open: readonly string[],
): AttributeRowModel[] {
  const rows: AttributeRowModel[] = [];

  for (const { path, trail } of nodes) {
    const slug = path.at(-1) ?? "";
    const attribute = view.index.attributes.get(slug);

    if (attribute === undefined) continue;

    let isDisabled = false;

    for (const step of path) {
      isDisabled ||= view.index.attributes.get(step)?.isDisabled === true;
    }

    const opens = !isDisabled && isOpening(view, path);
    const waiting = toWaiting(view, slug);
    const isShown = isDisabled || waiting !== undefined;
    const covered = view.index.covered[view.strip].get(slug);
    const state = boxState(covered, view.picked);
    const box = toBox(view, slug, { isDisabled, isShown, state });

    rows.push({
      attribute,
      beneath: opens
        ? (view.strip === "select" ? toSelected : toBeneath)(view, slug)
        : undefined,
      blocked:
        box === undefined || isDisabled
          ? undefined
          : (waiting ?? toStandingReason(view, slug)),
      box,
      isDisabled,
      isExpanded: opens ? open[path.length - 1] === slug : undefined,
      isOwnBox: covered?.[0] === slug || undefined,
      path,
      place: view.places.get(slug),
      trail,
    });
  }

  return headSections(rows);
}

/** How many are picked anywhere beneath a row of Select, whose attribute's box is its own. */
function toSelected(
  { index, picked }: Pick<AttributeView, "index" | "picked">,
  slug: string,
): number | undefined {
  const beneath = new Set([slug]);
  let count = 0;

  // The set grows as it is read, to whatever depth there is.
  for (const parent of beneath) {
    count += parent !== slug && picked.has(parent) ? 1 : 0;

    for (const child of index.children.get(parent) ?? []) {
      beneath.add(child.slug);
    }
  }

  return count === 0 ? undefined : count;
}

/** Why a box cannot be cleared: it stands for the default sort alone, or for all a page must have selected. */
function toStandingReason(
  { index, picked, strip }: AttributeView,
  slug: string,
): string | undefined {
  if (strip === "select" && index.isSelectingRequired) {
    const held = new Set(index.covered.select.get(slug));
    let isAll = picked.size > 0 && held.size === picked.size;

    for (const pick of picked) isAll &&= held.has(pick);

    return isAll ? "At least one must stay selected." : undefined;
  }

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
