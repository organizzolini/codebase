import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** A menu row and the folder it goes under. */
export interface SectionedNode {
  node: CascaderNode;
  section?: null | string | undefined;
}

/**
 * The leaves that build and read the rows of a menu.
 */
export interface UseGroupStripItemsResult {
  /**
   * Whether a row can be ticked.
   */
  isOfferedRow: (node: Readonly<CascaderNode>) => boolean;
  /**
   * The values of the heading and section folders.
   */
  listFolderValues: (items: readonly CascaderNode[]) => string[];
  /**
   * Rows gathered under a folder per section.
   */
  nestBySection: (
    entries: readonly Readonly<SectionedNode>[],
    prefix: string,
  ) => CascaderNode[];
  /**
   * A field's picks, as its one key when every value is meant.
   */
  settleFieldPicks: (
    next: readonly string[],
    previous: readonly string[],
    tagField: Readonly<{ all: readonly string[]; field: string }>,
  ) => string[];
}
