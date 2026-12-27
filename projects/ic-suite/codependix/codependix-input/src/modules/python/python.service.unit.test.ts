import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PythonImportGraphService } from "./modules/python-import-graph/python-import-graph.service";
import { PythonProjectService } from "./modules/python-project/python-project.service";
import { PythonService } from "./python.service";

import type { PythonProject } from "./python.types";
import type { PythonImportGraph } from "@codependix/interface";

describe(PythonService, () => {
  let service: PythonService;
  let pythonImportGraphService: PythonImportGraphService;
  let pythonProjectService: PythonProjectService;

  beforeAll(async () => {
    pythonImportGraphService = createMock<PythonImportGraphService>();
    pythonProjectService = createMock<PythonProjectService>();

    ({ instance: service } = await buildTestingModule(PythonService, {
      providers: [
        {
          provide: PythonImportGraphService,
          useValue: pythonImportGraphService,
        },
        { provide: PythonProjectService, useValue: pythonProjectService },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PythonService, {
      providers: [
        {
          provide: PythonImportGraphService,
          useValue: pythonImportGraphService,
        },
        { provide: PythonProjectService, useValue: pythonProjectService },
      ],
    });

    expect(instance).toBeInstanceOf(PythonService);
  });

  it("delegates buildGraph to PythonImportGraphService", () => {
    const project = createMock<PythonProject>();
    const graph = createMock<PythonImportGraph>();

    vi.mocked(pythonImportGraphService.buildGraph).mockReturnValue(graph);

    expect(service.buildGraph(project)).toBe(graph);
    expect(pythonImportGraphService.buildGraph).toHaveBeenCalledWith(project);
  });

  it("delegates discoverProjects to PythonProjectService", () => {
    const projects = [
      {
        absoluteRoot: "/workspace/affirmancy",
        name: "affirmancy",
        tags: ["language:python"],
      },
    ];
    const discovered = [createMock<PythonProject>()];

    vi.mocked(pythonProjectService.discoverProjects).mockReturnValue(
      discovered,
    );

    const context = { projectDetection: "tags" } as const;

    expect(service.discoverProjects(projects, context)).toBe(discovered);
    expect(pythonProjectService.discoverProjects).toHaveBeenCalledWith(
      projects,
      context,
    );
  });
});
