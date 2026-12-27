import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import type {
  BuildImportGraphArguments,
  FileImportGraph,
  ListFilesArguments,
  ProjectFolder,
} from "./project-files.types";

/**
 * Lists the files of a project, and joins their imports into a graph, whatever their language.
 */
@Injectable()
export class ProjectFilesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The imports between a project's own files, each once and sorted. */
  private findEdges({
    findTargets,
    ownedFileNames,
    project,
    sourceFileNames,
  }: BuildImportGraphArguments): FileImportGraph["edges"] {
    const edges = new Map<string, FileImportGraph["edges"][number]>();

    for (const sourceFileName of sourceFileNames) {
      for (const targetFileName of findTargets(sourceFileName)) {
        if (targetFileName === undefined) continue;
        if (!ownedFileNames.has(targetFileName)) continue;
        if (targetFileName === sourceFileName) continue;

        const source = this.toProjectPath(project, sourceFileName);
        const target = this.toProjectPath(project, targetFileName);
        edges.set(`${source}->${target}`, { source, target });
      }
    }

    // Sorted, so a rendered diagram never churns.
    return [...edges.values()].toSorted(
      (first, second) =>
        first.source.localeCompare(second.source) ||
        first.target.localeCompare(second.target),
    );
  }

  /** Whether a folder is the project's own, and not one of those excluded. */
  private isEntered(
    folder: string,
    { excludedNames, nestedRoots }: ListFilesArguments,
  ): boolean {
    return (
      excludedNames?.has(path.basename(folder)) !== true &&
      nestedRoots?.includes(folder) !== true
    );
  }

  /** A file as told from its project's folder, with forward slashes. */
  private toProjectPath(project: ProjectFolder, fileName: string): string {
    return path
      .relative(project.absoluteRoot, fileName)
      .split(path.sep)
      .join("/");
  }

  // 🌎 Public Methods

  /** The imports between a project's own files, each once, told from its folder. */
  buildImportGraph(args: BuildImportGraphArguments): FileImportGraph {
    const { project, sourceFileNames } = args;
    const edges = this.findEdges(args);
    const connected = new Set<string>();

    for (const edge of edges) connected.add(edge.source).add(edge.target);

    const fileNames = sourceFileNames
      .map((fileName) => this.toProjectPath(project, fileName))
      .toSorted((first, second) => first.localeCompare(second));

    return {
      edges,
      fileNames,
      isolatedFileNames: fileNames.filter(
        (fileName) => !connected.has(fileName),
      ),
      projectName: project.name,
    };
  }

  /** The files beneath a folder, absolute and sorted; none where it is missing. */
  listFiles(args: ListFilesArguments): string[] {
    const files: string[] = [];
    const folders = existsSync(args.directory) ? [args.directory] : [];

    // Grows as it is read: each folder adds those beneath it.
    for (const folder of folders) {
      for (const entry of readdirSync(folder, { withFileTypes: true })) {
        const target = path.join(folder, entry.name);

        if (entry.isDirectory()) {
          if (this.isEntered(target, args)) folders.push(target);
        } else if (args.pattern.test(entry.name)) {
          files.push(target);
        }
      }
    }

    return files.toSorted((first, second) => first.localeCompare(second));
  }
}
