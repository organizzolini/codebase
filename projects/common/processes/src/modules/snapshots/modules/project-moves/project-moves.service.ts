import { readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  folderOfManifest,
  likenessOf,
  MANIFEST_NAMES,
  manifestSchema,
} from "./project-moves.constants";

import type { Branch, Snapshot } from "../../snapshots.types";
import type {
  FileMove,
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

  /** The nearest project above a file, of projects listed shallowest first. */
  private findHolder(
    file: string | undefined,
    projects: readonly PlacedProject[],
  ): PlacedProject | undefined {
    return projects.findLast(
      ({ root }) => file?.startsWith(root === "." ? "" : `${root}/`) === true,
    );
  }

  /** The project each file was in, and the one it is in now, a kept file staying. */
  private listFileMoves(
    { before, files }: Branch,
    was: readonly PlacedProject[],
    is: readonly PlacedProject[],
  ): FileMove[] {
    const changed = new Map(files.map((file) => [file.before, file.after]));

    return before.paths.map((file) => ({
      from: this.findHolder(file, was),
      to: this.findHolder(changed.has(file) ? changed.get(file) : file, is),
    }));
  }

  /** A side's projects, shallowest first. */
  private listProjects(
    { directory, paths }: Snapshot,
    projectOf: (file: string) => string | undefined,
  ): PlacedProject[] {
    return [...new Set(paths.flatMap((file) => projectOf(file) ?? []))]
      .toSorted(
        (first, second) => first.split("/").length - second.split("/").length,
      )
      .map((root) => ({
        name: this.readName(path.join(directory, root)),
        root,
      }));
  }

  /** Writes a path of the repository from one of its folders. */
  private pathsFrom(
    { root }: Branch,
    workingDirectory: string,
  ): (location: string) => string {
    const folder = path.relative(root, workingDirectory).replaceAll("\\", "/");

    return (location) => path.posix.relative(folder, location) || ".";
  }

  // 🌎 Public Methods

  /**
   * The folder a project had before the branch, given its folder now. None when another project left that folder and nothing moved in.
   */
  findFolderBefore(
    folder: string,
    moves: ReadonlyMap<string, string>,
  ): string | undefined {
    for (const [before, after] of moves) {
      if (after === folder) return before;
    }

    return moves.has(folder) ? undefined : folder;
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
   * Each project's folder before the branch, to its folder now: its name stayed, or over half its files went there. Deleted ones are absent.
   */
  pairProjects({
    branch,
    projectOf = folderOfManifest,
    workingDirectory,
  }: PairProjectsArguments): Map<string, string> {
    const was = this.listProjects(branch.before, projectOf);
    const is = this.listProjects(branch.after, projectOf);
    const fileMoves = this.listFileMoves(branch, was, is);
    const relative = this.pathsFrom(branch, workingDirectory);
    const matches = was
      .flatMap((from) => {
        const own = fileMoves.filter((move) => move.from === from);

        return is.map((to) => {
          const moved = own.filter((move) => move.to === to).length;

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
    const pairs = new Map<string, string>();
    const taken = new Set<PlacedProject>();

    for (const { from, to } of matches) {
      if (!taken.has(from) && !taken.has(to)) {
        pairs.set(relative(from.root), relative(to.root));
        taken.add(from).add(to);
      }
    }

    return pairs;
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
