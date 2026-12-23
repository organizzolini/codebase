import path from "node:path";

import { Injectable } from "@nestjs/common";

import { prefixOf } from "./ownership.utilities";

import type { ChangeItem } from "../../../items/items.types";

/**
 * Says which items of one side a file belongs to.
 */
@Injectable()
export class OwnershipService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How many folders deep a folder is; the tree itself is none. */
  private depthOf(folder: string): number {
    return folder === "." ? 0 : folder.split("/").length;
  }

  /** The nearest folder items; a folder's declaring file is its own alone. */
  private folderOwners(
    items: ChangeItem[],
    filePath: string,
    unreadableFolders: string[],
  ): ChangeItem[] {
    const above = items.filter(
      ({ extent }) =>
        extent.kind === "folder" && this.holdsPath(extent.path, filePath),
    );
    const declared = above.filter((item) => item.path === filePath);

    if (declared.length > 0) {
      return declared;
    }

    const deepest = Math.max(
      ...above.map(({ extent }) => this.depthOf(extent.path)),
    );
    const hidden = unreadableFolders.some(
      (folder) =>
        this.holdsPath(folder, filePath) && this.depthOf(folder) > deepest,
    );

    return hidden
      ? []
      : above.filter(({ extent }) => this.depthOf(extent.path) === deepest);
  }

  /** Whether a folder holds a path, at any depth. */
  private holdsPath(folder: string, filePath: string): boolean {
    return filePath.startsWith(prefixOf(folder));
  }

  /** The stem items with the longest stem the file's name starts with. */
  private stemOwners(items: ChangeItem[], filePath: string): ChangeItem[] {
    const folder = path.posix.dirname(filePath);
    const name = path.posix.basename(filePath);
    const reaching = items.filter(
      ({ extent }) =>
        extent.kind === "stem" &&
        path.posix.dirname(extent.path) === folder &&
        name.startsWith(path.posix.basename(extent.path)),
    );
    const longest = Math.max(
      ...reaching.map(({ extent }) => extent.path.length),
    );

    return reaching.filter(({ extent }) => extent.path.length === longest);
  }

  // 🌎 Public Methods

  /**
   * The items a file belongs to: its `file` items, else its `stem` items, else the nearest `folder` items.
   *
   * An unreadable folder is one whose own item cannot be read; no folder above it takes its files.
   */
  ownersOf(
    items: ChangeItem[],
    filePath: string,
    unreadableFolders: string[] = [],
  ): ChangeItem[] {
    const own = items.filter(
      ({ extent }) => extent.kind === "file" && extent.path === filePath,
    );

    if (own.length > 0) {
      return own;
    }

    const stems = this.stemOwners(items, filePath);

    return stems.length > 0
      ? stems
      : this.folderOwners(items, filePath, unreadableFolders);
  }

  /** Whether a file sits inside an item's extent; a declaration has none. */
  sitsInside(item: ChangeItem, filePath: string, items: ChangeItem[]): boolean {
    const { kind, path: extentPath } = item.extent;

    if (kind === "folder") {
      return this.holdsPath(extentPath, filePath);
    }

    if (kind === "stem") {
      return this.stemOwners(items, filePath).includes(item);
    }

    return kind === "file" && extentPath === filePath;
  }
}
