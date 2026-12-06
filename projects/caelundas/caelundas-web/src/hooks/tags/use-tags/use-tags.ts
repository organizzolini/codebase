import { useState } from "react";

import {
  findAncestors,
  getTagStates,
  listTagRelation,
  toggleTag,
  toTagTreeRows,
} from "../../../components/controls/filter-tag-editor/event-filter-tag-tree.utilities";

import { KEY_ACTIONS } from "./use-tags.constants";
import {
  findPickedBranches,
  focusSibling,
  toggleCovered,
  toggleListed,
  toOpened,
  withoutFolders,
} from "./use-tags.utilities";

import type { TagTreeRow } from "../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { NodeRelation } from "../../../components/controls/node-menu/node-menu.types";
import type { UseTagsProperties, UseTagsResult } from "./use-tags.types";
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
  // Every tag the field offers, in tree order, which a search narrows only in
  // what it lists: the tree's shape is read from the whole.
  const tree = field.options ?? options.items;
  const selected: readonly unknown[] = Array.isArray(value) ? value : [];
  const states = cascade ? getTagStates(tree, selected) : undefined;
  // A tag that is picked, or holds a pick, opens to show it.
  const [expanded, setExpanded] = useState(
    () =>
      new Set([
        ...findAncestors(tree, selected),
        ...(states ? findPickedBranches(tree, states) : []),
      ]),
  );

  // 🏗 Setup
  const searching = options.query !== "";
  // A search lists the tags that can be picked, never the folders over them.
  const rows = toTagTreeRows(searching ? withoutFolders(options.items) : tree, {
    expanded,
    selected,
    showAll: searching,
    ...(states ? { states } : {}),
  });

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

    handlePick(toggleCovered({ cascade, selected, tree }, tags));
  };
  const handleOpen = (id: string, open: boolean): void => {
    setExpanded((previous) => toOpened(previous, id, open));
  };
  const handleSearchKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ): void => {
    if (event.key === "Escape") {
      event.preventDefault();
      cancel();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      focusSibling(event.currentTarget, 0);
    }
  };
  const handleOptionKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    row: TagTreeRow,
  ): void => {
    const action = KEY_ACTIONS[event.key];

    // The right and left arrows open and close a tag, so on one with nothing
    // beneath it they are left alone.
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
