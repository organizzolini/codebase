import { existsSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ProjectFilesService } from "../../../project-files/project-files.service";
import { TYPESCRIPT_SOURCE } from "../../../typescript/typescript.constants";
import {
  PYTHON_FILE_NAME,
  PYTHON_MANIFEST_FILE_NAME,
  PYTHON_PROJECT_EXCLUDED_DIRECTORY_NAMES,
  PYTHON_PROJECT_TAG,
} from "../../python.constants";

import type {
  DetectionContext,
  TaggedProject,
} from "../../../project-files/project-files.types";
import type { PythonProject } from "../../python.types";

/**
 * Discovers the workspace's Python projects and lists each one's source files.
 *
 * A project is one by its `language:python` tag or its `pyproject.toml`; one that holds no
 * TypeScript is also one by any `.py` file of its own.
 */
@Injectable()
export class PythonProjectService {
  // 🏗 Dependency Injection

  constructor(private readonly projectFilesService: ProjectFilesService) {}

  // 🔐 Private Fields

  /** Whether each folder read so far holds Python. */
  private readonly detected = new Map<string, boolean>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a project declares itself a Python one, or has Python files and no TypeScript. */
  private holdsPython(project: PythonProject): boolean {
    const held =
      this.detected.get(project.absoluteRoot) ??
      (existsSync(path.join(project.absoluteRoot, PYTHON_MANIFEST_FILE_NAME)) ||
        (this.listFiles(project, PYTHON_FILE_NAME).length > 0 &&
          this.listFiles(project, TYPESCRIPT_SOURCE).length === 0));
    this.detected.set(project.absoluteRoot, held);

    return held;
  }

  /** A project's own files of one kind, absolute and sorted. */
  private listFiles(project: PythonProject, pattern: RegExp): string[] {
    return this.projectFilesService.listFiles({
      directory: project.absoluteRoot,
      excludedNames: PYTHON_PROJECT_EXCLUDED_DIRECTORY_NAMES,
      nestedRoots: project.nestedRoots,
      pattern,
    });
  }

  // 🌎 Public Methods

  /** Keeps the Python projects, in input order, and describes each one. */
  discoverProjects(
    projects: TaggedProject[],
    { projectDetection }: Pick<DetectionContext, "projectDetection">,
  ): PythonProject[] {
    return projects
      .filter(
        (project) =>
          project.tags.includes(PYTHON_PROJECT_TAG) ||
          (projectDetection === "contents" && this.holdsPython(project)),
      )
      .map(({ absoluteRoot, name, nestedRoots }) => ({
        absoluteRoot,
        name,
        nestedRoots,
      }));
  }

  /** Lists a project's own source files, absolute and sorted. */
  listSourceFileNames(project: PythonProject): string[] {
    return this.listFiles(project, PYTHON_FILE_NAME);
  }
}
