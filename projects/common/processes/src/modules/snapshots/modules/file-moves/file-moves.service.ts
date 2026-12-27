import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ProjectMovesService } from "../project-moves/project-moves.service";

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

  /** Where a file is if it kept its place in its project. */
  private followProject(
    file: string,
    projectMoves: ReadonlyMap<string, string>,
  ): string {
    let deepest = -1;
    let followed = file;

    for (const [from, to] of projectMoves) {
      const prefix = from === "." ? "" : `${from}/`;

      // The deepest project holding the file is its own.
      if (file.startsWith(prefix) && prefix.length > deepest) {
        deepest = prefix.length;
        followed = path.posix.join(to, file.slice(prefix.length));
      }
    }

    return followed;
  }

  // 🌎 Public Methods

  /** Each moved file's path before, to the one after. A file too rewritten for git to follow goes along with its project. */
  list({
    branch,
    projectMoves,
    workingDirectory,
  }: ListFileMovesArguments): Map<string, string> {
    const folder = path
      .relative(branch.root, workingDirectory)
      .replaceAll("\\", "/");
    const moves = this.projectMovesService.listRenames(
      branch,
      workingDirectory,
    );
    // Git lists a file edited in place as renamed to itself, which says
    // nothing of a project that left: another's file may be there now.
    const taken = new Set(
      [...moves]
        .filter(
          ([from, to]) =>
            from !== to || this.followProject(from, projectMoves) === from,
        )
        .map(([, to]) => to),
    );
    const present = new Set(
      branch.after.paths.map((file) => path.posix.relative(folder, file)),
    );

    for (const location of branch.before.paths) {
      const file = path.posix.relative(folder, location);
      const followed = this.followProject(file, projectMoves);

      if (
        followed !== file &&
        (moves.get(file) ?? file) === file &&
        present.has(followed) &&
        !taken.has(followed)
      ) {
        moves.set(file, followed);
      }
    }

    return moves;
  }
}
