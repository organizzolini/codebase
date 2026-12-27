import { Injectable } from "@nestjs/common";

import { PythonImportGraphService } from "./modules/python-import-graph/python-import-graph.service";
import { PythonProjectService } from "./modules/python-project/python-project.service";

import type {
  DetectionContext,
  TaggedProject,
} from "../project-files/project-files.types";
import type { PythonProject } from "./python.types";
import type { PythonImportGraph } from "@codependix/interface";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * The `python` module's public surface: discovers Python projects and builds and renders
 * their file-level import graphs. A facade over `PythonProjectService` and
 * `PythonImportGraphService`, since the conformetry NestJS template expects one service per module.
 */
@Injectable()
/* v8 ignore stop */
export class PythonService {
  // 🏗 Dependency Injection

  constructor(
    private readonly pythonImportGraphService: PythonImportGraphService,
    private readonly pythonProjectService: PythonProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Builds a Python project's internal file-level import Graph. */
  buildGraph(project: PythonProject): PythonImportGraph {
    return this.pythonImportGraphService.buildGraph(project);
  }

  /**
   * Filters an already-read list of Nx projects down to the Python ones,
   * and describes each one.
   */
  discoverProjects(
    projects: TaggedProject[],
    context: Pick<DetectionContext, "projectDetection">,
  ): PythonProject[] {
    return this.pythonProjectService.discoverProjects(projects, context);
  }
}
