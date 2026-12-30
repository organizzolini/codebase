import { readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  depthOf,
  folderOfManifest,
  likenessOf,
  MANIFEST_NAMES,
  manifestSchema,
} from "./project-moves.constants";

import type { Branch, Snapshot } from "../../snapshots.types";
import type {
  FileMove,
  Moves,
  PairProjectsArguments,
  PlacedProject,
} from "./project-moves.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Says where a branch moved each project and each file.
 */
@Injectable()
/* v8 ignore stop */
export class ProjectMovesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The folders of the projects each file was and is in, a kept file staying. */
  private listFileMoves(
    { before, files }: Branch,
    was: readonly PlacedProject[],
    is: readonly PlacedProject[],
  ): FileMove[] {
    const changed = new Map(files.map((file) => [file.before, file.after]));

    const foldersBefore = was.map(({ root }) => root);
    const foldersNow = is.map(({ root }) => root);

    return before.paths.map((file) => ({
      from: this.findHolder(file, foldersBefore),
      to: this.findHolder(
        changed.has(file) ? changed.get(file) : file,
        foldersNow,
      ),
    }));
  }

  /** A side's projects. */
  private listProjects(
    { directory, paths }: Snapshot,
    projectOf: (file: string) => string | undefined,
  ): PlacedProject[] {
    return [...new Set(paths.flatMap((file) => projectOf(file) ?? []))].map(
      (root) => ({
        name: this.readName(path.join(directory, root)),
        root,
      }),
    );
  }

  // 🌎 Public Methods

  /**
   * The folder a project had before the branch, given its folder now. None when another project, now gone, had it.
   */
  findFolderBefore(folder: string, moves: Moves): string | undefined {
    for (const [before, after] of moves) {
      if (after === folder) return before;
    }

    return moves.has(folder) ? undefined : folder;
  }

  /** The deepest of the folders a file is in: its own project's. */
  findHolder(
    file: string | undefined,
    folders: readonly (string | undefined)[],
  ): string | undefined {
    return folders
      .filter((folder) => folder !== undefined)
      .filter(
        (folder) =>
          file?.startsWith(folder === "." ? "" : `${folder}/`) === true,
      )
      .toSorted((first, second) => depthOf(first) - depthOf(second))
      .at(-1);
  }

  /** Git's renames, from the path before to the path after. */
  listRenames(branch: Branch, workingDirectory: string): Map<string, string> {
    const relative = this.pathsFrom(branch, workingDirectory);

    return new Map(
      [...branch.renames].map(([before, after]) => [
        relative(before),
        relative(after),
      ]),
    );
  }

  /**
   * Each project's folder before, to its folder now: where its name or most files went. A deleted one is absent, or undefined when replaced.
   */
  pairProjects({
    branch,
    projectOf = folderOfManifest,
    workingDirectory,
  }: PairProjectsArguments): Map<string, string | undefined> {
    const was = this.listProjects(branch.before, projectOf);
    const is = this.listProjects(branch.after, projectOf);
    const fileMoves = this.listFileMoves(branch, was, is);
    const relative = this.pathsFrom(branch, workingDirectory);
    const matches = was
      .flatMap((from) => {
        const own = fileMoves.filter((move) => move.from === from.root);

        return is.map((to) => {
          const moved = own.filter((move) => move.to === to.root).length;

          return {
            from,
            likeness: likenessOf(from, to, moved > own.length / 2),
            to,
          };
        });
      })
      .filter(({ likeness }) => likeness > 0)
      // Surest first, so no project takes the place of one that stayed.
      .toSorted((first, second) => second.likeness - first.likeness);
    const pairs = new Map<string, string | undefined>();
    const taken = new Set<PlacedProject>();

    for (const { from, to } of matches) {
      if (!taken.has(from) && !taken.has(to)) {
        pairs.set(relative(from.root), relative(to.root));
        taken.add(from).add(to);
      }
    }

    for (const from of was) {
      if (!taken.has(from) && is.some(({ root }) => root === from.root)) {
        pairs.set(relative(from.root), undefined);
      }
    }

    return pairs;
  }

  /** Writes a path of the repository from one of its folders. */
  pathsFrom(
    { root }: Branch,
    workingDirectory: string,
  ): (location: string) => string {
    const folder = path.relative(root, workingDirectory).replaceAll("\\", "/");

    return (location) => path.posix.relative(folder, location) || ".";
  }

  /** The name a folder's manifests give. A fixture's may not parse. */
  readName(folder: string): string | undefined {
    for (const manifest of MANIFEST_NAMES) {
      try {
        const content: unknown = JSON.parse(
          readFileSync(path.join(folder, manifest), "utf8"),
        );
        const parsed = manifestSchema.safeParse(content);

        if (parsed.success) return parsed.data.name;
      } catch {
        // No such manifest, or none that can be read: the next may name it.
      }
    }

    return undefined;
  }
}
