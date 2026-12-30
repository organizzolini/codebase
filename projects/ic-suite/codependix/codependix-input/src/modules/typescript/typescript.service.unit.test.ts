import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TypescriptImportGraphService } from "./modules/typescript-import-graph/typescript-import-graph.service";
import { TypescriptCompilerService } from "./modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service";
import { TypescriptLoaderService } from "./modules/typescript-loader/typescript-loader.service";
import { TypescriptProjectService } from "./modules/typescript-project/typescript-project.service";
import { TypescriptService } from "./typescript.service";

import type {
  TypescriptProject,
  TypescriptProjectProgram,
} from "./typescript.types";
import type { TypescriptImportGraph } from "@codependix/interface";

describe(TypescriptService, () => {
  let service: TypescriptService;
  let typescriptImportGraphService: TypescriptImportGraphService;
  let typescriptCompilerService: TypescriptCompilerService;
  let typescriptLoaderService: TypescriptLoaderService;
  let typescriptProjectService: TypescriptProjectService;

  beforeAll(async () => {
    typescriptImportGraphService = createMock<TypescriptImportGraphService>();
    typescriptCompilerService = createMock<TypescriptCompilerService>();
    typescriptLoaderService = createMock<TypescriptLoaderService>();
    typescriptProjectService = createMock<TypescriptProjectService>();

    ({ instance: service } = await buildTestingModule(TypescriptService, {
      providers: [
        {
          provide: TypescriptImportGraphService,
          useValue: typescriptImportGraphService,
        },
        {
          provide: TypescriptCompilerService,
          useValue: typescriptCompilerService,
        },
        {
          provide: TypescriptLoaderService,
          useValue: typescriptLoaderService,
        },
        {
          provide: TypescriptProjectService,
          useValue: typescriptProjectService,
        },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TypescriptService, {
      providers: [
        {
          provide: TypescriptImportGraphService,
          useValue: typescriptImportGraphService,
        },
        {
          provide: TypescriptCompilerService,
          useValue: typescriptCompilerService,
        },
        {
          provide: TypescriptLoaderService,
          useValue: typescriptLoaderService,
        },
        {
          provide: TypescriptProjectService,
          useValue: typescriptProjectService,
        },
      ],
    });

    expect(instance).toBeInstanceOf(TypescriptService);
  });

  it("delegates buildGraph to TypescriptImportGraphService", () => {
    const projectProgram = createMock<TypescriptProjectProgram>();
    const graph = createMock<TypescriptImportGraph>();

    vi.mocked(typescriptImportGraphService.buildGraph).mockReturnValue(graph);

    expect(service.buildGraph(projectProgram)).toBe(graph);
    expect(typescriptImportGraphService.buildGraph).toHaveBeenCalledWith(
      projectProgram,
    );
  });

  it("delegates buildProgram to TypescriptProjectService", () => {
    const project = createMock<TypescriptProject>();
    const projectProgram = createMock<TypescriptProjectProgram>();

    vi.mocked(typescriptProjectService.buildProgram).mockReturnValue(
      projectProgram,
    );

    expect(service.buildProgram(project)).toBe(projectProgram);
    expect(typescriptProjectService.buildProgram).toHaveBeenCalledWith(project);
  });

  it("delegates discoverProjects to TypescriptProjectService", () => {
    const projects = [{ absoluteRoot: "/workspace/example", name: "example" }];
    const discovered = [createMock<TypescriptProject>()];

    vi.mocked(typescriptProjectService.discoverProjects).mockReturnValue(
      discovered,
    );

    expect(
      service.discoverProjects(projects, "configuration/tsconfig.json"),
    ).toBe(discovered);
    expect(typescriptProjectService.discoverProjects).toHaveBeenCalledWith(
      projects,
      "configuration/tsconfig.json",
    );
  });

  it("delegates loadProject to TypescriptLoaderService", async () => {
    expect.hasAssertions();

    const project = createMock<TypescriptProject>();
    const action = vi.fn<() => Promise<string>>();
    vi.mocked(typescriptLoaderService.loadProject).mockResolvedValue("loaded");

    const onRejection = vi.fn<(reason: unknown) => void>();

    await expect(
      service.loadProject(project, action, onRejection),
    ).resolves.toBe("loaded");
    expect(typescriptLoaderService.loadProject).toHaveBeenCalledWith(
      project,
      action,
      onRejection,
    );
  });

  it("delegates readOptions and resolveImport to TypescriptCompilerService", () => {
    const options = { byFile: new Map<string, never>(), first: {} };
    const project = createMock<TypescriptProject>();
    vi.mocked(typescriptCompilerService.readOptions).mockReturnValue(options);
    vi.mocked(typescriptCompilerService.resolve).mockReturnValue("/a/b.ts");

    expect(service.readOptions(project)).toBe(options);
    expect(service.resolveImport("./b", "/a/a.ts", options)).toBe("/a/b.ts");
    expect(typescriptCompilerService.readOptions).toHaveBeenCalledWith(project);
    expect(typescriptCompilerService.resolve).toHaveBeenCalledWith(
      "./b",
      "/a/a.ts",
      options,
    );
  });
});
