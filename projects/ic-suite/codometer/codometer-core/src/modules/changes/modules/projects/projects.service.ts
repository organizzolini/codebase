import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ProjectMovesService } from "@codebase/processes";

import type {
  FilePaths,
  HoldsFileArguments,
  ListProjectsArguments,
  PairAllArguments,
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

  /** Every project of either side. */
  private listSides({
    branch,
    marker,
    rootName,
  }: PairAllArguments): PairArguments["sides"] {
    return {
      after: this.list(branch.after, { marker, rootName }),
      before: this.list(branch.before, { marker, rootName }),
    };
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
    const search = { marker, rootName: this.nameRoot(branch) };
    const listed = {
      after: this.list(after, search),
      before: this.list(before, search),
    };
    // A project the branch deleted is on the before side alone.
    const isHere = listed.after.some((project) => project.root === root);
    const sides = {
      after: isHere ? listed.after : [...listed.after, { name: root, root }],
      before: listed.before,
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

  /** The folders of the projects holding a changed file, now or before; the root holds what no project does. */
  findTouched(args: PairAllArguments): Set<string> {
    const { branch } = args;
    const sides = this.listSides(args);
    const pairs = this.pair({ ...args, sides });
    const touched = new Set<string>();

    for (const { after, before } of branch.files) {
      if (after !== undefined) {
        touched.add(this.locate(sides.after, after)?.root ?? ".");
      }

      if (before !== undefined) {
        const holder = this.locate(sides.before, before)?.root ?? ".";

        touched.add(
          pairs.find((pair) => pair.before === holder)?.after.root ?? ".",
        );
      }
    }

    return touched;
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

  /** Pairs every project of the after side with its folder before. */
  pairAll(args: PairAllArguments): ProjectPair[] {
    return this.pair({ ...args, sides: this.listSides(args) });
  }
}
