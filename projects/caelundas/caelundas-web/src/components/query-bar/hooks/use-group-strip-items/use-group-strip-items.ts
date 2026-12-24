import {
  SECTION_FOLDER,
  TAG_NODE_DATA,
} from "./use-group-strip-items.constants";

import type { UseGroupStripItemsResult } from "./use-group-strip-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds and reads the rows of the Group, Sort, Select and Filter menus.
 */
export function useGroupStripItems(): UseGroupStripItemsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isOfferedRow, listFolderValues, nestBySection, settleFieldPicks };
}

// 🔏 Private Functions

/**
 * Whether a row can be ticked: any but a folder, which only opens its rows.
 */
function isOfferedRow(node: Readonly<CascaderNode>): boolean {
  return TAG_NODE_DATA.safeParse(node.data).data?.folder !== true;
}

/**
 * The values of the heading and section folders, which open at first.
 */
function listFolderValues(items: readonly CascaderNode[]): string[] {
  const values: string[] = [];
  const pending = items.toReversed();

  for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
    if (SECTION_FOLDER.test(node.value)) {
      values.push(node.value);
    }

    pending.push(...(node.children ?? []).toReversed());
  }

  return values;
}

/**
 * Rows under a folder that cannot be picked for each section, where their first row falls; rows with none stay beside.
 */
function nestBySection(
  entries: readonly Readonly<{
    node: CascaderNode;
    section?: null | string | undefined;
  }>[],
  prefix: string,
): CascaderNode[] {
  const rows: CascaderNode[] = [];
  const folders = new Map<string, CascaderNode[]>();

  for (const { node, section } of entries) {
    if (typeof section !== "string") {
      rows.push(node);
      continue;
    }

    let children = folders.get(section);

    if (children === undefined) {
      children = [];
      folders.set(section, children);
      rows.push({
        children,
        data: { folder: true },
        keywords: [section],
        label: section,
        value: `${prefix}${section}`,
      });
    }

    children.push(node);
  }

  return rows;
}

/**
 * A field's picks after a change: its one key when the field or every value is meant, else the values.
 */
function settleFieldPicks(
  next: readonly string[],
  previous: readonly string[],
  tagField: Readonly<{ all: readonly string[]; field: string }>,
): string[] {
  const { all, field } = tagField;
  const rest = next.filter((value) => value !== field);
  const values = new Set(all);
  const outside = rest.filter((value) => !values.has(value));
  // A value ticked while the field was narrows the field to it.
  const isWhole =
    next.includes(field) &&
    !(previous.includes(field) && outside.length < rest.length);
  const isEvery = all.length > 0 && all.every((value) => rest.includes(value));

  return isWhole || isEvery ? [...outside, field] : rest;
}
