import { Injectable } from "@nestjs/common";

import { isCounted } from "../../../items/items.utilities";
import { ContentsService } from "../contents/contents.service";
import { LinesService } from "../lines/lines.service";
import { pathPrefixOf } from "../ownership/ownership.utilities";

import type { TreeItem } from "../../../items/items.types";
import type {
  ItemPair,
  MatchKeys,
  PairArguments,
  PairingState,
  Unpaired,
} from "./pairing.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Says which item of one side is which item of the other. A name alone does only for a declaration that stayed in its project; folder items go by their folders' files.
 */
@Injectable()
/* v8 ignore stop */
export class PairingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly contents: ContentsService,
    private readonly lines: LinesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether two items share at least half of their code. */
  private areAlike(
    { code }: PairingState,
    before: TreeItem,
    after: TreeItem,
  ): boolean {
    return this.lines.areAlike(
      code("before", before) ?? "",
      code("after", after) ?? "",
    );
  }

  /**
   * An item's own code: a declaration's, else its declaring file's without imports. A `folders` item has none.
   */
  private codeOf(
    { after, before }: PairArguments["branch"],
    side: "after" | "before",
    item: TreeItem,
  ): string | undefined {
    const { directory } = side === "after" ? after : before;
    const code =
      item.extent.kind === "declaration"
        ? this.contents.readDeclaration(directory, item)
        : this.contents.readCode({
            declarations: [],
            directory,
            imports: "drop",
            path: item.path,
          });

    // Nothing left says nothing about which item it was.
    return code === "" ? undefined : code;
  }

  /**
   * The after folder item more than half of a folder's counted files were renamed into, or half for its project's one of the same name. A split pairs neither.
   */
  private folderHolding(
    before: TreeItem,
    candidates: TreeItem[],
    state: PairingState,
  ): TreeItem | undefined {
    const prefix = pathPrefixOf(before.extent.path);
    const weighed = (filePath: string): boolean =>
      filePath.startsWith(prefix) && state.weighs(before, filePath);
    const { before: tree, files } = state.branch;
    const half = tree.paths.filter((each) => weighed(each)).length / 2;
    const moved = files.flatMap((file) =>
      file.after && file.before && weighed(file.before) ? [file.after] : [],
    );
    const holding = candidates.flatMap((item) => {
      const folder = pathPrefixOf(item.extent.path);
      const count = moved.filter((each) => each.startsWith(folder)).length;
      const sameName =
        item.name === before.name && item.project === before.project;
      const held = count > half || (sameName && count === half);

      return count > 0 && held ? [{ count, folder, item }] : [];
    });
    const most = Math.max(...holding.map(({ count }) => count));
    const best = holding
      .filter(({ count }) => count === most)
      .toSorted((one, other) => other.folder.length - one.folder.length);
    const deepest = best[0];

    // Folders inside one another share files; any others split them.
    return best.every(({ folder }) => deepest?.folder.startsWith(folder))
      ? deepest?.item
      : undefined;
  }

  /** Items by the key each has, in order; one without a key is left out. */
  private groupBy(
    items: Set<TreeItem>,
    key: MatchKeys["after"],
  ): Map<string, TreeItem[]> {
    const groups = new Map<string, TreeItem[]>();

    for (const item of items) {
      const found = key(item);

      if (found !== undefined) {
        const group = groups.get(found) ?? [];
        group.push(item);
        groups.set(found, group);
      }
    }

    return groups;
  }

  /** Pairs the items left on both sides that share a key. */
  private matchBy(left: Unpaired, keys: MatchKeys): ItemPair[] {
    const after = this.groupBy(left.after, keys.after);
    const before = this.groupBy(left.before, keys.before);
    const pairs: ItemPair[] = [];

    for (const [key, old] of before) {
      const found = after.get(key) ?? [];

      for (const [index, item] of old.entries()) {
        const match = found[index];
        const lone = old.length === 1 && found.length === 1;

        if (match && (!keys.accepts || (lone && keys.accepts(item, match)))) {
          pairs.push({ after: match, before: item });
          left.before.delete(item);
          left.after.delete(match);
        }
      }
    }

    return pairs;
  }

  /** Folder items whose files say where they went, among those accepted. */
  private matchContents(
    left: Unpaired,
    state: PairingState,
    accepts: (before: TreeItem, after: TreeItem) => boolean,
  ): ItemPair[] {
    const pairs: ItemPair[] = [];

    for (const before of left.before) {
      const candidates = [...left.after].filter((each) =>
        accepts(before, each),
      );
      const after = this.folderHolding(before, candidates, state);

      if (after) {
        pairs.push({ after, before });
        left.before.delete(before);
        left.after.delete(after);
      }
    }

    return pairs;
  }

  /** The stages of folder items. Evidence is the folder, not one file: across projects, only its files or staying put count. */
  private matchFolders(left: Unpaired, state: PairingState): ItemPair[] {
    const place = (item: TreeItem): string =>
      this.placeOf(item.path, item.name);
    const renamed = (item: TreeItem): string =>
      this.placeOf(item.project, state.translated(item));
    const named = (item: TreeItem): string =>
      this.placeOf(item.project, item.name);
    // A folder two items share is not evidence of where either one went.
    const shared = new Set([
      ...this.sharingFolders(left.before),
      ...this.sharingFolders(left.after),
    ]);

    return [
      ...this.matchBy(left, { after: place, before: place }),
      ...this.matchContents(
        left,
        state,
        (before, after) => before.name === after.name,
      ),
      ...this.matchBy(left, {
        accepts: () => true,
        after: (item) => this.placeOf(item.project, item.path),
        before: renamed,
      }),
      ...this.matchContents(
        left,
        state,
        (before, after) => !shared.has(before) && !shared.has(after),
      ),
      ...this.matchBy(left, {
        accepts: (before, after) => this.areAlike(state, before, after),
        after: named,
        before: named,
      }),
      ...this.matchBy(left, {
        accepts: () => true,
        after: (item) => item.path,
        before: (item) => item.path,
      }),
    ];
  }

  /** Stage 2: the same name and identical code, at any path. */
  private matchIdentical(left: Unpaired, state: PairingState): ItemPair[] {
    const key = (
      side: "after" | "before",
      item: TreeItem,
    ): string | undefined => {
      const code = state.code(side, item);

      return code === undefined ? undefined : `${item.name}\0${code}`;
    };

    return this.matchBy(left, {
      after: (item) => key("after", item),
      before: (item) => key("before", item),
    });
  }

  /** Stage 4: the only two of a name. A declaration in one project is itself; otherwise the two must be alike. */
  private matchName(left: Unpaired, state: PairingState): ItemPair[] {
    const named = (item: TreeItem): string =>
      this.placeOf(item.project, item.name);

    return [
      ...this.matchBy(left, {
        accepts: (before) => before.extent.kind === "declaration",
        after: named,
        before: named,
      }),
      ...this.matchBy(left, {
        accepts: (before, after) => this.areAlike(state, before, after),
        after: (item) => item.name,
        before: (item) => item.name,
      }),
    ];
  }

  /**
   * Stage 3: the only two left at a path. A declaration must be alike; anything else is the same file or folder.
   */
  private matchPath(left: Unpaired, state: PairingState): ItemPair[] {
    return this.matchBy(left, {
      accepts: (before, after) =>
        before.extent.kind !== "declaration" ||
        this.areAlike(state, before, after),
      after: (item) => item.path,
      before: state.translated,
    });
  }

  /** Stage 1: the same path and name, identical code first. */
  private matchPlace(left: Unpaired, state: PairingState): ItemPair[] {
    const after = (item: TreeItem): string =>
      this.placeOf(item.path, item.name);
    const before = (item: TreeItem): string =>
      this.placeOf(state.translated(item), item.name);

    return [
      ...this.matchBy(left, {
        after: (item) => `${after(item)}\0${state.code("after", item)}`,
        before: (item) => `${before(item)}\0${state.code("before", item)}`,
      }),
      ...this.matchBy(left, { after, before }),
    ];
  }

  /** The pairs of one type, every unpaired item alone. */
  private pairOfType(left: Unpaired, state: PairingState): ItemPair[] {
    const [sample] = [...left.before, ...left.after];
    const paired =
      sample?.extent.kind === "folder"
        ? this.matchFolders(left, state)
        : [
            ...this.matchPlace(left, state),
            ...this.matchIdentical(left, state),
            ...this.matchPath(left, state),
            ...this.matchName(left, state),
          ];

    return [
      ...paired,
      ...[...left.before].map((item) => ({ after: undefined, before: item })),
      ...[...left.after].map((item) => ({ after: item, before: undefined })),
    ];
  }

  /** A path and a name, as one key. */
  private placeOf(filePath: string, name: string): string {
    return `${filePath}\0${name}`;
  }

  /** The items whose folder holds another of them. */
  private sharingFolders(items: Set<TreeItem>): TreeItem[] {
    const folders = this.groupBy(items, ({ extent }) => extent.path);

    return [...folders.values()].filter(({ length }) => length > 1).flat();
  }

  /** What the stages share: git's renames applied, and each item's code once. */
  private start({ branch, settings }: PairArguments): PairingState {
    const codes = new Map<TreeItem, string | undefined>();

    return {
      branch,
      code: (side, item) => {
        if (!codes.has(item)) {
          codes.set(item, this.codeOf(branch, side, item));
        }

        return codes.get(item);
      },
      translated: ({ path }) => branch.renames.get(path) ?? path,
      weighs: ({ type }, filePath) =>
        settings.types.some(
          (each) =>
            each.label === type && isCounted(settings.ignore, each, filePath),
        ),
    };
  }

  // 🌎 Public Methods

  /**
   * Pairs items of one type: folder items by their folders, others by path and name, then identical code, path and name.
   */
  pair(args: PairArguments): ItemPair[] {
    const state = this.start(args);
    const types = new Set(
      [...args.before, ...args.after].map((item) => item.type),
    );

    return [...types].flatMap((type) =>
      this.pairOfType(
        {
          after: new Set(args.after.filter((item) => item.type === type)),
          before: new Set(args.before.filter((item) => item.type === type)),
        },
        state,
      ),
    );
  }
}
