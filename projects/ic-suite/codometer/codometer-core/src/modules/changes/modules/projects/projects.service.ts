import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ProjectMovesService } from "@codebase/processes";

import type {
  FilePaths,
  HoldsFileArguments,
  ListProjectsArguments,
  PairArguments,
  Project,
  ProjectPair,
} from "./projects.types";
import type { Branch, Moves, Snapshot } from "@codebase/processes";

/**
 * Finds the projects of a tree, and which one holds a file.
 */
@Injectable()
export class ProjectsService {
  // 🏗 Dependency Injection

  constructor(private readonly projectMoves: ProjectMovesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Each project's folder before the branch, to its folder now. */
  private listMoves(branch: Branch, marker: string): Moves {
    return this.projectMoves.pairProjects({
      branch,
      projectOf: (file) =>
        path.matchesGlob(file, marker) ? path.posix.dirname(file) : undefined,
      workingDirectory: branch.root,
    });
  }

  // 🌎 Public Methods

  /**
   * Says which changed files the project at `root` holds, by their paths now or before its move.
   */
  buildHoldsFile({
    branch,
    marker,
    root,
  }: HoldsFileArguments): (file: FilePaths) => boolean {
    const { after, before } = branch;
    const own = { name: root, root };
    const search = { marker, rootName: this.nameRoot(branch) };
    const listed = {
      after: this.list(after, search),
      before: this.list(before, search),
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
    const rootBefore = this.pair({ branch, marker, sides }).find(
      (each) => each.after.root === root,
    )?.before;

    return (file) =>
      (file.after !== undefined &&
        this.locate(sides.after, file.after)?.root === root) ||
      (file.before !== undefined &&
        rootBefore !== undefined &&
        this.locate(sides.before, file.before)?.root === rootBefore);
  }

  /** Where the project a folder names is now: a folder no project is in may name one that left it. */
  findFolderNow({ branch, marker, root }: HoldsFileArguments): string {
    const rootName = this.nameRoot(branch);
    const isProject = this.list(branch.after, { marker, rootName }).some(
      (project) => project.root === root,
    );

    return isProject
      ? root
      : (this.listMoves(branch, marker).get(root) ?? root);
  }

  /** A project for each folder holding a file the marker matches. */
  list(
    { paths }: Snapshot,
    { marker, rootName }: ListProjectsArguments,
  ): Project[] {
    const roots = paths
      .filter((each) => path.matchesGlob(each, marker))
      .map((each) => path.posix.dirname(each));

    return [...new Set(roots)].map((root) => ({
      name: root === "." ? rootName : path.posix.basename(root),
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

  /** The name of the project at the root, and of files in no other: its manifest's, else its folder's. */
  nameRoot({ after, root }: Branch): string {
    return this.projectMoves.readName(after.directory) ?? path.basename(root);
  }

  /** Pairs each project of the after side with its folder before, if it had one. */
  pair({ branch, marker, sides }: PairArguments): ProjectPair[] {
    const moves = this.listMoves(branch, marker);
    const held = new Set(sides.before.map(({ root }) => root));

    return sides.after.map((project) => {
      const before = this.projectMoves.findFolderBefore(project.root, moves);

      return {
        after: project,
        before: before !== undefined && held.has(before) ? before : undefined,
      };
    });
  }
}
