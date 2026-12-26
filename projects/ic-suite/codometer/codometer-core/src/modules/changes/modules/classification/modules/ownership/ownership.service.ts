import path from "node:path";

import { Injectable } from "@nestjs/common";

import type { TreeItem } from "../../../items/items.types";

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
    items: TreeItem[],
    filePath: string,
    unreadableFolders: string[],
  ): TreeItem[] {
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
    return filePath.startsWith(this.pathPrefixOf(folder));
  }

  /** The stem items with the longest stem the file's name starts with. */
  private stemOwners(items: TreeItem[], filePath: string): TreeItem[] {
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
   * A file's `file` items, else `stem` items, else nearest `folder` items.
   * No folder above an unreadable one takes its files.
   */
  ownersOf(
    items: TreeItem[],
    filePath: string,
    unreadableFolders: string[] = [],
  ): TreeItem[] {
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

  /** What every path inside a folder starts with; the tree itself is `.`. */
  public pathPrefixOf(folder: string): string {
    return folder === "." ? "" : `${folder}/`;
  }

  /** Whether a file sits inside an item's extent; a declaration has none. */
  sitsInside(item: TreeItem, filePath: string, items: TreeItem[]): boolean {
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
