import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ProjectMovesService } from "../project-moves/project-moves.service";

import type { Moves } from "../project-moves/project-moves.types";
import type { ListFileMovesArguments } from "./file-moves.types";

/**
 * Says where a branch moved each file: where git saw it renamed, else along with its project.
 */
@Injectable()
export class FileMovesService {
  // 🏗 Dependency Injection

  constructor(private readonly projectMovesService: ProjectMovesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Where a file is if it went along with its project, or stayed with none. */
  private followProject(file: string, projectMoves: Moves): string | undefined {
    const holder = this.projectMovesService.findHolder(file, [
      ...projectMoves.keys(),
    ]);

    if (holder === undefined) return file;

    const folder = projectMoves.get(holder);

    return folder && path.posix.join(folder, path.posix.relative(holder, file));
  }

  /**
   * The places git renamed files to. One edited in place claims its own, unless its project came from another folder.
   */
  private listTaken(
    renames: ReadonlyMap<string, string>,
    projectMoves: Moves,
  ): Set<string> {
    const { projectMovesService } = this;

    return new Set(
      [...renames].flatMap(([from, to]) => {
        const holder =
          projectMovesService.findHolder(to, [...projectMoves.values()]) ?? ".";
        const before = projectMovesService.findFolderBefore(
          holder,
          projectMoves,
        );

        return from !== to || before === holder ? [to] : [];
      }),
    );
  }

  // 🌎 Public Methods

  /**
   * Each moved file's path before, to the one after. One git did not follow goes with its project, nowhere when that was replaced.
   */
  list({
    branch,
    projectMoves,
    workingDirectory,
  }: ListFileMovesArguments): Map<string, string | undefined> {
    const relative = this.projectMovesService.pathsFrom(
      branch,
      workingDirectory,
    );
    const renames = this.projectMovesService.listRenames(
      branch,
      workingDirectory,
    );
    const moves = new Map<string, string | undefined>(renames);
    const present = new Set(
      branch.after.paths.map((location) => relative(location)),
    );
    const taken = this.listTaken(renames, projectMoves);

    for (const file of branch.before.paths.map((each) => relative(each))) {
      const isRenamed = (renames.get(file) ?? file) !== file;
      const followed = this.followProject(file, projectMoves);

      if (
        !isRenamed &&
        (followed === undefined ||
          (followed !== file && present.has(followed) && !taken.has(followed)))
      ) {
        moves.set(file, followed);
      }
    }

    return moves;
  }
}
