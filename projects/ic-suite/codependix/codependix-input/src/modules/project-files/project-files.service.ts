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

  /** A file as told from its project's folder, with forward slashes. */
  private toProjectPath(project: ProjectFolder, fileName: string): string {
    return path
      .relative(project.absoluteRoot, fileName)
      .split(path.sep)
      .join("/");
  }

  /** Every file beneath a folder that the arguments ask for, unsorted. */
  private walk(args: ListFilesArguments): string[] {
    return readdirSync(args.directory, { withFileTypes: true }).flatMap(
      (entry) => {
        const target = path.join(args.directory, entry.name);

        if (!entry.isDirectory()) {
          return entry.name.endsWith(args.suffix) ? [target] : [];
        }

        return args.excludedNames?.has(entry.name) === true ||
          args.nestedRoots?.includes(target) === true
          ? []
          : this.walk({ ...args, directory: target });
      },
    );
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
    if (!existsSync(args.directory)) return [];

    return this.walk(args).toSorted((first, second) =>
      first.localeCompare(second),
    );
  }
}
