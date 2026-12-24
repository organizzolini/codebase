import {
  INPUT_SELECTOR,
  LINK_SELECTOR,
  QUERY_MENU_CUT_REASON,
  QUERY_MENU_KEY_SEPARATOR,
  QUERY_MENU_MATCH_LIMIT,
} from "./query-menu-tree.constants";

import type {
  Modifiers,
  QueryMenuDrawn,
  QueryMenuKeyAction,
  QueryMenuLimit,
  QueryMenuNestedRow,
  QueryMenuNode,
  QueryMenuRow,
} from "./query-menu-tree.types";

// 🌎 Public Functions

/** Whether a branch draws a box; one standing for its leaves needs multiple picks. */
export function hasBox(node: QueryMenuNode, multiple: boolean): boolean {
  if (node.input !== undefined) {
    return false;
  }

  return node.checkable === true || (multiple && node.checkable === "leaves");
}

/** Whether a click or key carries a modifier, so opens a link elsewhere. */
export function isModified(event: Readonly<Modifiers>): boolean {
  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
}

/** Whether a box stands for leaves that have not arrived. */
export function isUnloaded({ checkable, children }: QueryMenuNode): boolean {
  return checkable === "leaves" && children === undefined;
}

/** What the list says beneath itself: why rows are capped, and that a search was cut. */
export function joinReasons(
  reason: string | undefined,
  isCut: boolean,
): string {
  return [reason, isCut && QUERY_MENU_CUT_REASON].filter(Boolean).join(" ");
}

/** Every branch open from the start, with the key of where it sits. */
export function listDefaultOpen(
  items: readonly QueryMenuNode[],
): { key: string; node: QueryMenuNode }[] {
  const found: { key: string; node: QueryMenuNode }[] = [];
  const pending: { node: QueryMenuNode; prefix: string }[] = [];

  for (const node of items) {
    pending.push({ node, prefix: "" });
  }

  for (let next = pending.shift(); next !== undefined; next = pending.shift()) {
    const { node, prefix } = next;
    const key = `${prefix}${node.value}`;

    if (node.disabled === true) {
      continue;
    }

    if (
      node.defaultOpen === true &&
      (node.children !== undefined || node.lazy === true)
    ) {
      found.push({ key, node });
    }

    // Ahead of its siblings, so that rows keep the order they are drawn in.
    for (const [at, child] of (node.children ?? []).entries()) {
      pending.splice(at, 0, {
        node: child,
        prefix: `${key}${QUERY_MENU_KEY_SEPARATOR}`,
      });
    }
  }

  return found;
}

/**
 * The enabled options beneath that a box picking leaves stands for, none
 * solo; `counted` adds those and checkable branches.
 */
export function listLeaves(
  node: QueryMenuNode,
  counted = false,
): QueryMenuNode[] {
  const leaves: QueryMenuNode[] = [];
  const pending = [node];

  for (let next = pending.shift(); next !== undefined; next = pending.shift()) {
    // Nothing at or beneath a disabled node can be picked.
    if (next.disabled === true) {
      continue;
    }

    const isBranchNode = next.children !== undefined || next.lazy === true;

    if (
      next.input === undefined &&
      (counted || next.solo !== true) &&
      (!isBranchNode || (counted && next.checkable === true))
    ) {
      leaves.push(next);
    }

    pending.unshift(...(next.children ?? []));
  }

  return leaves;
}

/** The key of every branch with a picked value beneath it. */
export function listPickedBranches(
  items: readonly QueryMenuNode[],
  picked: readonly string[],
): string[] {
  const found = new Set<string>();
  const pending: { node: QueryMenuNode; path: readonly string[] }[] = [];

  for (const node of items) {
    pending.push({ node, path: [] });
  }

  // The loop also reaches what it appends.
  for (const { node, path } of pending) {
    if (picked.includes(node.value)) {
      for (const [at] of path.entries()) {
        found.add(path.slice(0, at + 1).join(QUERY_MENU_KEY_SEPARATOR));
      }
    }

    for (const child of node.children ?? []) {
      pending.push({ node: child, path: [...path, node.value] });
    }
  }

  return [...found];
}

/** What each ellipsis menu item takes from beneath a branch, distinct. */
export function listRelations(
  node: QueryMenuNode,
): Record<"children" | "descendants" | "leaves", string[]> {
  const nodes = listLeaves(node, true).filter(
    (found) => found !== node && found.solo !== true,
  );

  return {
    children: listValues(
      nodes.filter((found) => node.children?.includes(found)),
    ),
    descendants: listValues(nodes),
    leaves: listValues(listLeaves(node)),
  };
}

/** The rows to draw: open branches as a tree, or a search's first matches. */
export function listRows(
  items: readonly QueryMenuNode[],
  state: Readonly<{ open: readonly string[]; query: string }>,
): QueryMenuDrawn {
  const words = state.query.toLowerCase().split(/\s+/u).filter(Boolean);

  return words.length === 0
    ? { isCut: false, rows: listOpenRows(items, state.open) }
    : listMatches(items, words);
}

/** The distinct values of some nodes. */
export function listValues(nodes: readonly QueryMenuNode[]): string[] {
  const values = new Set<string>();

  for (const node of nodes) {
    values.add(node.value);
  }

  return [...values];
}

/** The rows as nested groups, each branch holding the rows drawn beneath it. */
export function nestRows(rows: readonly QueryMenuRow[]): QueryMenuNestedRow[] {
  const roots: QueryMenuNestedRow[] = [];
  const path: QueryMenuNestedRow[] = [];

  for (const row of rows) {
    const nested = { children: [], row };

    path.length = row.depth;
    (path[row.depth - 1]?.children ?? roots).push(nested);
    path[row.depth] = nested;
  }

  return roots;
}

/** Matches sharing a name, each noting the branch it is listed beneath. */
export function noteShared(
  items: readonly QueryMenuNode[],
  matches: readonly QueryMenuRow[],
): QueryMenuRow[] {
  const branches = new Map<QueryMenuNode, string>();
  const pending = [...items];

  // The loop also reaches what it appends.
  for (const node of pending) {
    for (const child of node.children ?? []) {
      branches.set(child, node.label);
      pending.push(child);
    }
  }

  const rows: QueryMenuRow[] = [];

  for (const row of matches) {
    const branch = branches.get(row.node);
    const isShared = matches.some(
      (other) => other !== row && other.node.label === row.node.label,
    );
    const note = [branch, row.node.note].filter(Boolean).join(": ");

    rows.push(
      isShared && branch !== undefined
        ? { ...row, node: { ...row.node, note } }
        : row,
    );
  }

  return rows;
}

/**
 * Focuses a row's input or follows its link, and says whether it had either.
 */
export function pressInputOrLink(
  element: Element,
  row: QueryMenuRow,
  event: Readonly<Modifiers>,
): boolean {
  if (row.node.input !== undefined) {
    focusInput(element.querySelector(INPUT_SELECTOR));

    return true;
  }

  // A branch's links are its rows', not its own.
  const link = row.isBranch ? null : element.querySelector(LINK_SELECTOR);

  if (link === null) {
    return false;
  }

  clickLink(link, event);

  return true;
}

/** What a key does on the row at an index, if anything: arrows move, Enter and Space press. */
export function readKey(
  key: string,
  rows: readonly QueryMenuRow[],
  index: number,
): QueryMenuKeyAction | undefined {
  const row = rows[index];

  if (row === undefined) {
    return undefined;
  }

  const target =
    toStep(key, rows, index) ?? toBranchMove(key, row, rows[index + 1]);

  if (target !== undefined) {
    return { key: target, kind: "move" };
  }

  if (key === " " && row.isBranch && hasBox(row.node, true)) {
    return { kind: "check" };
  }

  return isPress(key, row) ? { kind: "press" } : undefined;
}

/** The picks with values all added, or cleared when all were; nothing when none or capped. */
export function toggleAll(
  picked: readonly string[],
  values: readonly string[],
  limit?: QueryMenuLimit,
): string[] | undefined {
  if (values.length === 0) {
    return undefined;
  }

  const missing = values.filter((value) => !picked.includes(value));

  if (missing.length === 0) {
    return picked.filter((value) => !values.includes(value));
  }

  return limit?.blocks(missing) === true ? undefined : [...picked, ...missing];
}

/** The values with one added, or taken away when it is there. */
export function toggleValue(
  values: readonly string[],
  value: string,
): string[] {
  const next = new Set(values);

  if (!next.delete(value)) {
    next.add(value);
  }

  return [...next];
}

/** Whether all, some or none of some values are picked. */
export function toPickState(
  values: readonly string[],
  picked: readonly string[],
): "mixed" | boolean {
  let count = 0;

  for (const value of values) {
    count += picked.includes(value) ? 1 : 0;
  }

  if (count === 0) {
    return false;
  }

  return count === values.length || "mixed";
}

/** The id a row is drawn with, for the search box to point to. */
export function toRowId(prefix: string, key: string): string {
  return `${prefix}-${encodeURIComponent(key)}`;
}

// 🔏 Private Functions

/** Clicks a row's link, carrying the key's modifiers, so it may open a tab. */
function clickLink(link: Element, event: Readonly<Modifiers>): void {
  const { altKey, ctrlKey, metaKey, shiftKey } = event;

  // The click reaches the row, which picks unless modified.
  link.dispatchEvent(
    new MouseEvent("click", {
      altKey,
      bubbles: true,
      cancelable: true,
      ctrlKey,
      metaKey,
      shiftKey,
    }),
  );
}

/** Focuses the picked control of a row's input, else its first. */
function focusInput(slot: Element | null): void {
  const control =
    slot?.querySelector<HTMLElement>('[aria-pressed="true"]') ??
    slot?.querySelector<HTMLElement>("button, input");

  control?.focus();
}

/** Whether a key presses the row: Enter or Space, or Right or Left on a branch that opens or closes. */
function isPress(key: string, row: QueryMenuRow): boolean {
  if (key === "Enter" || key === " ") {
    return true;
  }

  return (
    (key === "ArrowRight" && row.isBranch && !row.isExpanded) ||
    (key === "ArrowLeft" && row.isExpanded)
  );
}

/** A flat row per value matching the search, an enabled one if any, up to the limit. */
function listMatches(
  items: readonly QueryMenuNode[],
  words: readonly string[],
): QueryMenuDrawn {
  const matches = new Map<string, QueryMenuRow>();
  const pending: { isDisabled: boolean; node: QueryMenuNode }[] = [];

  for (const node of items) {
    pending.push({ isDisabled: false, node });
  }

  for (let next = pending.shift(); next !== undefined; next = pending.shift()) {
    const { node } = next;
    const isDisabled = next.isDisabled || node.disabled === true;

    // Every word must be in the label, the note or a keyword.
    const text = [node.label, node.note, ...(node.keywords ?? [])]
      .join(" ")
      .toLowerCase();
    let hasWords = true;

    for (const word of words) {
      hasWords &&= text.includes(word);
    }

    if (
      (node.checkable === true ||
        (node.children === undefined && node.lazy !== true)) &&
      hasWords &&
      (matches.get(node.value)?.isDisabled ?? true)
    ) {
      matches.set(node.value, {
        depth: 0,
        isBranch: false,
        isDisabled,
        isExpanded: false,
        key: node.value,
        node,
        parent: undefined,
      });
    }

    for (const [at, child] of (node.children ?? []).entries()) {
      pending.splice(at, 0, { isDisabled, node: child });
    }
  }

  return {
    isCut: matches.size > QUERY_MENU_MATCH_LIMIT,
    rows: [...matches.values()].slice(0, QUERY_MENU_MATCH_LIMIT),
  };
}

/** A row per node, followed by its children's while it is open. */
function listOpenRows(
  items: readonly QueryMenuNode[],
  open: readonly string[],
): QueryMenuRow[] {
  const rows: QueryMenuRow[] = [];
  const pending: Pick<QueryMenuRow, "depth" | "node" | "parent">[] = [];

  for (const node of items) {
    pending.push({ depth: 0, node, parent: undefined });
  }

  for (let next = pending.shift(); next !== undefined; next = pending.shift()) {
    const { depth, node, parent } = next;
    const isBranch = node.children !== undefined || node.lazy === true;
    const isDisabled = node.disabled === true;
    const key =
      parent === undefined
        ? node.value
        : `${parent}${QUERY_MENU_KEY_SEPARATOR}${node.value}`;
    const isExpanded = !isDisabled && isBranch && open.includes(key);

    rows.push({
      depth,
      isBranch,
      isDisabled,
      isExpanded,
      key,
      node,
      parent,
    });

    if (isExpanded) {
      for (const [at, child] of (node.children ?? []).entries()) {
        pending.splice(at, 0, { depth: depth + 1, node: child, parent: key });
      }
    }
  }

  return rows;
}

/** The row Right or Left moves to: into an open branch, or out to the parent of a closed row. */
function toBranchMove(
  key: string,
  row: QueryMenuRow,
  next: QueryMenuRow | undefined,
): string | undefined {
  if (key === "ArrowRight") {
    return next?.parent === row.key ? next.key : undefined;
  }

  return key === "ArrowLeft" && !row.isExpanded ? row.parent : undefined;
}

/** The row Down or Up moves to. */
function toStep(
  key: string,
  rows: readonly QueryMenuRow[],
  index: number,
): string | undefined {
  if (key === "ArrowDown") {
    return rows[index + 1]?.key;
  }

  return key === "ArrowUp" ? rows[index - 1]?.key : undefined;
}
