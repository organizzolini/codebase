import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ProjectMovesService } from "@codebase/processes";

import { ROOT_PROJECT_NAME } from "./projects.constants";

import type {
  FilePaths,
  HoldsFileArguments,
  PairArguments,
  Project,
  ProjectPair,
} from "./projects.types";
import type { Branch, Snapshot } from "@codebase/processes";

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
  private listMoves(branch: Branch, marker: string): Map<string, string> {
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
    const isProject = this.list(branch.after, marker).some(
      (project) => project.root === root,
    );

    return isProject
      ? root
      : (this.listMoves(branch, marker).get(root) ?? root);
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

  /** Pairs each project of the after side with its folder before, if it had one. */
  pair({ branch, marker, sides }: PairArguments): ProjectPair[] {
    const moves = this.listMoves(branch, marker);
    const marked = new Set(
      this.list(branch.after, marker).map(({ root }) => root),
    );
    // A folder asked for that no marker makes a project now is where it was.
    const stayed = new Set(
      sides.before.map(({ root }) => root).filter((root) => !marked.has(root)),
    );

    return sides.after.map((project) => {
      const before = this.projectMoves.findFolderBefore(project.root, moves);
      const isPaired =
        before !== undefined && (moves.has(before) || stayed.has(before));

      return { after: project, before: isPaired ? before : undefined };
    });
  }
}
