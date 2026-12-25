import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ROOT_PROJECT_NAME } from "./projects.constants";

import type {
  FilePaths,
  HolderArguments,
  PairArguments,
  Project,
  ProjectPair,
} from "./projects.types";
import type { Snapshot } from "@codebase/processes";

/**
 * Finds the projects of a tree, and which one holds a file.
 */
@Injectable()
export class ProjectsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Whether the project at `root` holds a changed file: its path now against that folder, or
   * its path before against the folder the project had then.
   */
  holder({
    branch: { after, before, files },
    marker,
    root,
  }: HolderArguments): (file: FilePaths) => boolean {
    const own = { name: root, root };
    const listed = {
      after: this.list(after, marker),
      before: this.list(before, marker),
    };
    const roots = {
      after: new Set(listed.after.map((project) => project.root)),
      before: new Set(listed.before.map((project) => project.root)),
    };
    // A folder the marker matches on neither side is still the project asked for.
    const sides = {
      after: roots.after.has(root) ? listed.after : [...listed.after, own],
      before:
        roots.before.has(root) || roots.after.has(root)
          ? listed.before
          : [...listed.before, own],
    };
    const rootBefore = this.pair({ files, marker, sides }).find(
      (each) => each.after.root === root,
    )?.before;

    return (file) =>
      (file.after !== undefined &&
        this.locate(sides.after, file.after)?.root === root) ||
      (file.before !== undefined &&
        rootBefore !== undefined &&
        this.locate(sides.before, file.before)?.root === rootBefore);
  }

  /** A project for each folder holding a file the marker matches. */
  list({ paths }: Snapshot, marker: string): Project[] {
    const roots = paths
      .filter((each) => path.matchesGlob(each, marker))
      .map((each) => path.posix.dirname(each));

    return [...new Set(roots)].map((root) => ({
      name: root === "." ? ROOT_PROJECT_NAME : path.posix.basename(root),
      root,
    }));
  }

  /** The nearest project above a path. */
  locate(projects: Project[], filePath: string): Project | undefined {
    const above = projects.filter(
      ({ root }) => root === "." || filePath.startsWith(`${root}/`),
    );
    const depth = ({ root }: Project): number =>
      root === "." ? 0 : root.length;

    return above.toSorted((left, right) => depth(right) - depth(left))[0];
  }

  /** Pairs each project of the after side with its folder before: where its marker was renamed from, else the same one. */
  pair({ files, marker, sides }: PairArguments): ProjectPair[] {
    const renamedFrom = new Map<string, string>();

    for (const { after, before } of files) {
      if (
        after !== undefined &&
        before !== undefined &&
        path.matchesGlob(after, marker) &&
        path.matchesGlob(before, marker) &&
        path.posix.dirname(after) !== path.posix.dirname(before)
      ) {
        renamedFrom.set(path.posix.dirname(after), path.posix.dirname(before));
      }
    }

    const sources = new Set(renamedFrom.values());
    const stayed = new Set(
      sides.before.map(({ root }) => root).filter((root) => !sources.has(root)),
    );

    return sides.after.map((project) => ({
      after: project,
      before:
        renamedFrom.get(project.root) ??
        (stayed.has(project.root) ? project.root : undefined),
    }));
  }
}
