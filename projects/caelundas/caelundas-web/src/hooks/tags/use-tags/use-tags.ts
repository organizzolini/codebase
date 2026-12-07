import { useState } from "react";

import { useEventFilterTagTree } from "../../controls/use-event-filter-tag-tree/use-event-filter-tag-tree";
import { useTagOption } from "../../controls/use-tag-option/use-tag-option";

import { KEY_ACTIONS } from "./use-tags.constants";

import type {
  TagCheckState,
  TagTreeRow,
} from "../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { NodeRelation } from "../../../components/controls/node-menu/node-menu.types";
import type { UseEventFilterTagTreeResult } from "../../controls/use-event-filter-tag-tree/use-event-filter-tag-tree.types";
import type { UseTagOptionResult } from "../../controls/use-tag-option/use-tag-option.types";
import type { UseTagsProperties, UseTagsResult } from "./use-tags.types";
import type { FilterOption } from "@codebase/presentation";
import type { KeyboardEvent } from "react";

// 🧩 Hook

/**
 * Holds what the tag picker needs from the builder's editor: the tags the rule holds, which are open, and the handlers that edit them.
 */
export function useTags(
  properties: Readonly<UseTagsProperties>,
): UseTagsResult {
  const {
    cancel,
    cascade = true,
    commit,
    field,
    onValueChange,
    options,
    value,
  } = properties;

  // 🪝 Hooks
  const {
    findAncestors,
    getTagStates,
    listTagRelation,
    toggleTag,
    toTagTreeRows,
  } = useEventFilterTagTree();
  const { readDepth, readFolder } = useTagOption();
  // The whole tree, in order: a search narrows only what is listed.
  const tree = field.options ?? options.items;
  const selected: readonly unknown[] = Array.isArray(value) ? value : [];
  const states = cascade ? getTagStates(tree, selected) : undefined;
  // A tag that is picked, or holds a pick, opens to show it.
  const [expanded, setExpanded] = useState(
    () =>
      new Set([
        ...findAncestors(tree, selected),
        ...(states ? findPickedBranches(tree, states, readDepth) : []),
      ]),
  );

  // 🏗 Setup
  const searching = options.query !== "";
  // A search lists the tags that can be picked, never the folders over them.
  const rows = toTagTreeRows(
    searching ? withoutFolders(options.items, readFolder) : tree,
    {
      expanded,
      selected,
      showAll: searching,
      ...(states ? { states } : {}),
    },
  );

  // 💪 Handlers
  const handlePick = (next: readonly unknown[]): void => {
    onValueChange(next);
    commit(next, { close: false });
  };
  const handleToggle = (id: string): void => {
    handlePick(
      cascade ? toggleTag(tree, selected, id) : toggleListed(selected, id),
    );
  };
  const handleRelation = (id: string, relation: NodeRelation): void => {
    const tags = listTagRelation(tree, id, relation);

    handlePick(
      toggleCovered({ cascade, getTagStates, selected, toggleTag, tree }, tags),
    );
  };
  const handleOpen = (id: string, open: boolean): void => {
    setExpanded((previous) => toOpened(previous, id, open));
  };
  const handleSearchKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ): void => {
    handleSearchKey(event, cancel);
  };
  const handleOptionKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    row: TagTreeRow,
  ): void => {
    const action = KEY_ACTIONS[event.key];

    // Right and left open and close a tag, so on a leaf they are left alone.
    if (
      action === undefined ||
      ((action === "open" || action === "close") && !row.hasChildren)
    ) {
      return;
    }

    event.preventDefault();

    const { value: id } = row.item;
    const actions = {
      close: () => {
        handleOpen(id, false);
      },
      down: () => {
        focusSibling(event.currentTarget, 1);
      },
      escape: cancel,
      open: () => {
        handleOpen(id, true);
      },
      toggle: () => {
        if (row.isFolder) {
          handleOpen(id, !row.isExpanded);
        } else {
          handleToggle(id);
        }
      },
      up: () => {
        focusSibling(event.currentTarget, -1);
      },
    };

    actions[action]();
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleOpen,
    handleOptionKeyDown,
    handleRelation,
    handleSearchKeyDown,
    handleToggle,
    rows,
  };
}

// 🔏 Private Functions

/**
 * The tags with tags beneath them that are picked or hold a pick, which a list opens to show.
 */
function findPickedBranches(
  tree: readonly FilterOption[],
  states: ReadonlyMap<string, TagCheckState>,
  readDepth: UseTagOptionResult["readDepth"],
): Set<string> {
  const open = new Set<string>();

  for (const [index, item] of tree.entries()) {
    const next = tree[index + 1];

    if (
      next !== undefined &&
      readDepth(next) > readDepth(item) &&
      states.get(item.value) !== "unchecked"
    ) {
      open.add(item.value);
    }
  }

  return open;
}

/**
 * Moves focus to the row a number of rows from an element, within its list; from the search box, 0 is the first row.
 */
function focusSibling(element: HTMLElement, step: number): void {
  const scope =
    element.closest("[data-testid='filter-tag-editor']") ??
    element.parentElement;
  const rows = [
    ...(scope?.querySelectorAll<HTMLElement>("[role='option']") ?? []),
  ];
  const index = rows.indexOf(element);

  rows[index === -1 ? 0 : index + step]?.focus();
}

/**
 * Cancels on Escape and moves into the tags on the down arrow, from the search box.
 */
function handleSearchKey(
  event: KeyboardEvent<HTMLInputElement>,
  cancel: () => void,
): void {
  if (event.key === "Escape") {
    event.preventDefault();
    cancel();
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    focusSibling(event.currentTarget, 0);
  }
}

/**
 * The picks after a menu item is pressed: its tags all cleared when all read as picked, even through a parent, else all added.
 */
function toggleCovered(
  picks: Readonly<{
    cascade: boolean;
    getTagStates: UseEventFilterTagTreeResult["getTagStates"];
    selected: readonly unknown[];
    toggleTag: UseEventFilterTagTreeResult["toggleTag"];
    tree: readonly FilterOption[];
  }>,
  tags: readonly string[],
): unknown[] {
  const { cascade, getTagStates, selected, toggleTag, tree } = picks;

  if (!cascade) {
    return tags.every((tag) => selected.includes(tag))
      ? selected.filter(
          (entry) => typeof entry !== "string" || !tags.includes(entry),
        )
      : [...new Set([...selected, ...tags])];
  }

  const states = getTagStates(tree, selected);
  const clear = tags.every((id) => states.get(id) === "checked");
  let next: unknown[] = [...selected];

  for (const id of tags) {
    if ((getTagStates(tree, next).get(id) === "checked") === clear) {
      next = toggleTag(tree, next, id);
    }
  }

  return next;
}

/**
 * The picks with one tag added, or removed when it is picked, ignoring the tags around it.
 */
function toggleListed(selected: readonly unknown[], id: string): unknown[] {
  return selected.includes(id)
    ? selected.filter((picked) => picked !== id)
    : [...selected, id];
}

/**
 * The open tags with one opened or closed.
 */
function toOpened(
  previous: ReadonlySet<string>,
  id: string,
  open: boolean,
): Set<string> {
  const next = new Set(previous);

  if (open) {
    next.add(id);
  } else {
    next.delete(id);
  }

  return next;
}

/**
 * The options that are tags to pick, leaving out the folders that only open.
 */
function withoutFolders(
  items: readonly FilterOption[],
  readFolder: UseTagOptionResult["readFolder"],
): FilterOption[] {
  const tags: FilterOption[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const item of items) {
    if (!readFolder(item)) {
      tags.push(item);
    }
  }

  return tags;
}
