import path from "node:path";

import { Injectable } from "@nestjs/common";

import { SyntaxParseError } from "../../../syntax/syntax.constants";
import { SyntaxService } from "../../../syntax/syntax.service";
import { ROOT_PROJECT_NAME } from "../projects/projects.constants";
import { ProjectsService } from "../projects/projects.service";
import { SnapshotsService } from "../snapshots/snapshots.service";

import { NamesService } from "./modules/names/names.service";

import type { SyntaxTree } from "../../../syntax/syntax.types";
import type {
  FindItemsArguments,
  ItemSearch,
  ItemSearchState,
  TreeItem,
} from "./items.types";
import type { ResolvedCodometerChangeType } from "@codometer/input";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Finds the items one side of a branch holds where the branch changed something.
 */
@Injectable()
/* v8 ignore stop */
export class ItemsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly names: NamesService,
    private readonly projects: ProjectsService,
    private readonly snapshots: SnapshotsService,
    private readonly syntax: SyntaxService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every folder above a path, outermost first. */
  private ancestorsOf(filePath: string): string[] {
    const parts = filePath.split("/").slice(0, -1);

    return parts.map((_, index) => parts.slice(0, index + 1).join("/"));
  }

  /** The items the files of the tree declare, a closed folder's aside. */
  private findFileItems(
    state: ItemSearchState,
    closed: (filePath: string) => string | undefined,
  ): TreeItem[] {
    const items: TreeItem[] = [];

    for (const filePath of state.snapshot.paths) {
      const reaching = state.settings.types.filter(
        (type) =>
          type.files.length > 0 &&
          this.reaches(state, type, filePath) &&
          this.matchesAny(type.files, filePath) &&
          !this.matchesAny(type.exclude, filePath) &&
          this.isCounted(state.settings.ignore, type, filePath),
      );

      if (reaching.length > 0 && closed(filePath) === undefined) {
        items.push(...this.itemsOfFile(state, filePath, reaching));
      }
    }

    return items;
  }

  /** One item for each touched folder a `folders` type matches. */
  private findFolderItems(
    state: ItemSearchState,
    closed: (filePath: string) => string | undefined,
  ): TreeItem[] {
    const contents = new Map<string, string[]>();

    for (const filePath of state.snapshot.paths) {
      const folder = closed(filePath);

      if (folder !== undefined && state.touched.has(folder)) {
        const held = contents.get(folder) ?? [];
        held.push(filePath);
        contents.set(folder, held);
      }
    }

    return [...contents].flatMap(([folder, held]) =>
      state.settings.types
        .filter(
          (type) =>
            this.matchesAny(type.folders, folder) &&
            !this.matchesAny(type.exclude, folder) &&
            held.some((filePath) =>
              this.isCounted(state.settings.ignore, type, filePath),
            ),
        )
        .map((type) => ({
          extent: { kind: type.extent, path: folder },
          name: this.names.name({
            folder,
            match: undefined,
            path: folder,
            tree: undefined,
            type: type.name,
          }),
          path: folder,
          project: this.projectOf(state, `${folder}/`),
          span: undefined,
          type: type.label,
        })),
    );
  }

  /** Says which closed folder holds a path, the outermost one winning. */
  private folderCloser(
    types: ResolvedCodometerChangeType[],
  ): (filePath: string) => string | undefined {
    const closes = new Map<string, boolean>();
    const isClosed = (folder: string): boolean => {
      const known =
        closes.get(folder) ??
        types.some(
          (type) =>
            this.matchesAny(type.folders, folder) &&
            !this.matchesAny(type.exclude, folder),
        );
      closes.set(folder, known);

      return known;
    };

    return (filePath) =>
      this.ancestorsOf(filePath).find((folder) => isClosed(folder));
  }

  /** The items of one file, one for each declaration a selector hits. */
  private itemsOfFile(
    state: ItemSearchState,
    filePath: string,
    types: ResolvedCodometerChangeType[],
  ): TreeItem[] {
    const reading = types.filter((type) => this.needsTree(type));
    const tree =
      reading.length > 0 ? this.readTree(state, filePath, reading) : undefined;
    const folder = path.posix.dirname(filePath);
    const stem = path.posix.join(folder, path.posix.parse(filePath).name);
    const extents = { declaration: filePath, file: filePath, folder, stem };
    const project = this.projectOf(state, filePath);

    const items: TreeItem[] = [];

    for (const { extent, label, name, selector } of types) {
      const declared = tree && selector && this.syntax.query(tree, selector);
      const matches = selector === undefined ? [undefined] : declared || [];

      for (const match of matches) {
        items.push({
          extent: { kind: extent, path: extents[extent] },
          name: this.names.name({
            folder,
            match,
            path: filePath,
            tree,
            type: name,
          }),
          path: filePath,
          project,
          span:
            extent === "declaration" && match
              ? { end: match.end, start: match.start }
              : undefined,
          type: label,
        });
      }
    }

    return items;
  }

  /** The name of the project holding a path. */
  private projectOf(state: ItemSearchState, filePath: string): string {
    return (
      this.projects.locate(state.projects, filePath)?.name ?? ROOT_PROJECT_NAME
    );
  }

  /** Whether the extent a type would give a file holds a changed file. */
  private reaches(
    { changed, changedNames, touched }: ItemSearchState,
    { extent }: ResolvedCodometerChangeType,
    filePath: string,
  ): boolean {
    if (changed.has(filePath)) {
      return true;
    }

    const folder = path.posix.dirname(filePath);

    if (extent === "folder") {
      return touched.has(folder);
    }

    const { name } = path.posix.parse(filePath);

    return (
      extent === "stem" &&
      (changedNames.get(folder)?.some((each) => each.startsWith(name)) ?? false)
    );
  }

  /** A file's tree; a link is never followed, and a failure is kept. */
  private readTree(
    { failures, snapshot, unreadTypes }: ItemSearchState,
    filePath: string,
    types: ResolvedCodometerChangeType[],
  ): SyntaxTree | undefined {
    const found = this.snapshots.readEntry(snapshot.directory, filePath);

    if (!Buffer.isBuffer(found)) {
      return undefined;
    }

    try {
      return this.syntax.parse(filePath, found.toString("utf8"));
    } catch (error) {
      if (!(error instanceof SyntaxParseError)) {
        throw error;
      }

      failures.push({
        kind: "input",
        reason: error.message,
        subject: filePath,
      });
      for (const { label } of types) {
        unreadTypes.add(label);
      }

      return undefined;
    }
  }

  /** The changed paths, indexed by folder, and the tree's projects. */
  private startSearch(search: FindItemsArguments): ItemSearchState {
    const { changedPaths, settings, snapshot } = search;
    const changedNames = new Map<string, string[]>();

    for (const filePath of changedPaths) {
      const folder = path.posix.dirname(filePath);
      const names = changedNames.get(folder) ?? [];
      names.push(path.posix.basename(filePath));
      changedNames.set(folder, names);
    }

    return {
      ...search,
      changed: new Set(changedPaths),
      changedNames,
      failures: [],
      projects: this.projects.list(snapshot, settings.projects.marker),
      // `.` is the tree itself, which holds every changed file.
      touched: new Set(
        changedPaths.flatMap((each) => [".", ...this.ancestorsOf(each)]),
      ),
      unreadTypes: new Set(),
    };
  }

  // 🌎 Public Methods

  /**
   * The items a tree declares where something changed. Only the files that can matter are read.
   */
  find(search: FindItemsArguments): ItemSearch {
    const state = this.startSearch(search);
    const closed = this.folderCloser(search.settings.types);
    const items = [
      ...this.findFolderItems(state, closed),
      ...this.findFileItems(state, closed),
    ];

    return {
      failures: state.failures,
      items,
      unreadTypes: [...state.unreadTypes],
    };
  }

  /** Whether a file counts for a type's items: one on `ignore` only when the type counts those. */
  public isCounted(
    ignore: string[],
    { countsIgnored }: { countsIgnored: boolean },
    filePath: string,
  ): boolean {
    return countsIgnored || !this.matchesAny(ignore, filePath);
  }

  /** Whether any glob matches a path. `**` never enters a dot folder. */
  public matchesAny(globs: string[], filePath: string): boolean {
    return globs.some((glob) => path.matchesGlob(filePath, glob));
  }

  /** Whether finding or naming a type's items reads a file's tree. */
  needsTree({ name, selector }: ResolvedCodometerChangeType): boolean {
    return (
      selector !== undefined ||
      name.selectors.length > 0 ||
      name.prefix !== undefined
    );
  }
}
