import { existsSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ProjectFilesService } from "../../../project-files/project-files.service";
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
 * A project is one by its `language:python` tag, its `pyproject.toml`, or any `.py` file of its own.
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

  /** Whether a project declares itself a Python one, or has a Python file. */
  private holdsPython(project: PythonProject): boolean {
    const held =
      this.detected.get(project.absoluteRoot) ??
      (existsSync(path.join(project.absoluteRoot, PYTHON_MANIFEST_FILE_NAME)) ||
        this.listSourceFileNames(project).length > 0);
    this.detected.set(project.absoluteRoot, held);

    return held;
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
    return this.projectFilesService.listFiles({
      directory: project.absoluteRoot,
      excludedNames: PYTHON_PROJECT_EXCLUDED_DIRECTORY_NAMES,
      nestedRoots: project.nestedRoots,
      pattern: PYTHON_FILE_NAME,
    });
  }
}
