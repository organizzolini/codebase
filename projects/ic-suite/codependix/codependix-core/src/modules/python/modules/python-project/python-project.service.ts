import { Injectable } from "@nestjs/common";

import { ProjectFilesService } from "../../../project-files/project-files.service";
import {
  PYTHON_FILE_EXTENSION,
  PYTHON_PROJECT_EXCLUDED_DIRECTORY_NAMES,
  PYTHON_PROJECT_TAG,
} from "../../python.constants";

import type { ProjectFolder } from "../../../project-files/project-files.types";
import type { PythonProject } from "../../python.types";

/**
 * Discovers the workspace's Python projects and lists each one's source files.
 *
 * Discovery reads each project's `language:python` tag, as NestjsProjectService reads `framework:nestjs`, not a marker file, since `pyproject.toml` is optional.
 */
@Injectable()
export class PythonProjectService {
  // 🏗 Dependency Injection

  constructor(private readonly projectFilesService: ProjectFilesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Keeps the Nx projects tagged `language:python`, in input order, and describes each one.
   */
  discoverProjects(
    projects: (ProjectFolder & { tags: string[] })[],
  ): PythonProject[] {
    return projects
      .filter((project) => this.isPythonProject(project))
      .map(({ absoluteRoot, name, nestedRoots }) => ({
        absoluteRoot,
        name,
        nestedRoots,
      }));
  }

  /** Reports whether a project's Nx tags mark it as a Python project. */
  isPythonProject(project: { tags: string[] }): boolean {
    return project.tags.includes(PYTHON_PROJECT_TAG);
  }

  /** Lists a project's own source files, absolute and sorted. */
  listSourceFileNames(project: PythonProject): string[] {
    return this.projectFilesService.listFiles({
      directory: project.absoluteRoot,
      excludedNames: PYTHON_PROJECT_EXCLUDED_DIRECTORY_NAMES,
      nestedRoots: project.nestedRoots,
      suffix: PYTHON_FILE_EXTENSION,
    });
  }
}
