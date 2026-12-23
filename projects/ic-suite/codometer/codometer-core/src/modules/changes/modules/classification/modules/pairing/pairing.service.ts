import path from "node:path";

import { Injectable } from "@nestjs/common";

import type { ChangeItem } from "../../../items/items.types";
import type { ItemPair, PairArguments } from "./pairing.types";

/**
 * Says which item of one side is which item of the other.
 */
@Injectable()
export class PairingService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Where a file's rename says the folder holding it went. */
  private folderMovedTo(
    prefix: string,
    { after, before }: PairArguments["files"][number],
  ): string | undefined {
    if (!before?.startsWith(prefix)) {
      return undefined;
    }

    const rest = `/${before.slice(prefix.length)}`;

    return after?.endsWith(rest) ? after.slice(0, -rest.length) : undefined;
  }

  /** The folder most of a vanished folder's files were renamed into. */
  private folderRenamedTo(
    folder: string,
    { afterSnapshot, files }: PairArguments,
  ): string | undefined {
    const prefix = `${folder}/`;

    if (afterSnapshot.paths.some((each) => each.startsWith(prefix))) {
      return undefined;
    }

    const counts = new Map<string, number>();

    for (const file of files) {
      const found = this.folderMovedTo(prefix, file);

      if (found !== undefined) {
        counts.set(found, (counts.get(found) ?? 0) + 1);
      }
    }

    return [...counts].toSorted((left, right) => right[1] - left[1])[0]?.[0];
  }

  /** Items by the key each has, in order. */
  private groupBy(
    items: ChangeItem[] | Set<ChangeItem>,
    key: (item: ChangeItem) => string,
  ): Map<string, ChangeItem[]> {
    const groups = new Map<string, ChangeItem[]>();

    for (const item of items) {
      const group = groups.get(key(item)) ?? [];
      group.push(item);
      groups.set(key(item), group);
    }

    return groups;
  }

  /**
   * What an item goes by in any file. A file named after itself, such as a `package.json`, shares that name with unrelated files, so only git says where it moved.
   */
  private identityOf({ extent, name, path: at }: ChangeItem): string {
    return extent.kind === "file" && name === path.posix.basename(at)
      ? `${at}\0${name}`
      : name;
  }

  /**
   * Pairs the items left on both sides that share a key. With `lone`, only a key held once on each side.
   */
  private matchBy(
    left: { after: Set<ChangeItem>; before: Set<ChangeItem> },
    keys: {
      after: (item: ChangeItem) => string;
      before: (item: ChangeItem) => string;
    },
    lone: boolean,
  ): ItemPair[] {
    const after = this.groupBy(left.after, keys.after);
    const before = this.groupBy(left.before, keys.before);
    const pairs: ItemPair[] = [];

    for (const [key, old] of before) {
      const found = after.get(key) ?? [];

      if (lone && (old.length > 1 || found.length > 1)) {
        continue;
      }

      for (const [index, item] of old.entries()) {
        const match = found[index];

        if (match) {
          pairs.push({ after: match, before: item });
          left.before.delete(item);
          left.after.delete(match);
        }
      }
    }

    return pairs;
  }

  /** The pairs of one type, every unpaired item alone. */
  private pairOfType(
    before: ChangeItem[],
    after: ChangeItem[],
    translated: (item: ChangeItem) => string,
  ): ItemPair[] {
    const left = { after: new Set(after), before: new Set(before) };
    const at = { after: (item: ChangeItem) => item.path, before: translated };
    const identity = (item: ChangeItem): string => this.identityOf(item);
    const both = {
      after: (item: ChangeItem) => `${item.path}\0${item.name}`,
      before: (item: ChangeItem) => `${translated(item)}\0${item.name}`,
    };

    return [
      ...this.matchBy(left, both, false),
      // The only one left at a path was renamed.
      ...this.matchBy(left, at, true),
      // The only one left with a name moved to another file.
      ...this.matchBy(left, { after: identity, before: identity }, true),
      ...[...left.before].map((item) => ({ after: undefined, before: item })),
      ...[...left.after].map((item) => ({ after: item, before: undefined })),
    ];
  }

  // 🌎 Public Methods

  /**
   * Pairs items of one type: by path and name, then by path, then by name, with git's renames applied to the before paths.
   */
  pair(args: PairArguments): ItemPair[] {
    const renames = new Map(
      args.files.flatMap(({ after, before }) =>
        before && after ? [[before, after] as const] : [],
      ),
    );
    const translated = ({ extent, path: at }: ChangeItem): string =>
      // A `folders` item's path is its folder, which git never renames as one.
      (extent.path === at && extent.kind === "folder"
        ? this.folderRenamedTo(at, args)
        : renames.get(at)) ?? at;
    const after = this.groupBy(args.after, (item) => item.type);
    const before = this.groupBy(args.before, (item) => item.type);

    return [...new Set([...before.keys(), ...after.keys()])].flatMap((type) =>
      this.pairOfType(
        before.get(type) ?? [],
        after.get(type) ?? [],
        translated,
      ),
    );
  }
}
