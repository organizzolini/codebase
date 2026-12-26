import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ModuleGraphService } from "../../../module-graph/module-graph.service";
import { NestjsProjectService } from "../../../nestjs-project/nestjs-project.service";
import { PythonService } from "../../../python/python.service";
import { TypescriptService } from "../../../typescript/typescript.service";

import { createBuiltGraphs } from "./graph-reader.constants";
import { GraphReaderService } from "./graph-reader.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

const PROJECT = { absoluteRoot: "/app", name: "app", tsconfigPath: "t.json" };

describe(GraphReaderService, () => {
  let typescriptService: DeepMocked<TypescriptService>;
  let pythonService: DeepMocked<PythonService>;
  let nestjsProjectService: DeepMocked<NestjsProjectService>;
  let moduleGraphService: DeepMocked<ModuleGraphService>;
  let service: GraphReaderService;

  beforeEach(async () => {
    typescriptService = createMock<TypescriptService>();
    pythonService = createMock<PythonService>();
    nestjsProjectService = createMock<NestjsProjectService>();
    moduleGraphService = createMock<ModuleGraphService>();
    ({ instance: service } = await buildTestingModule(GraphReaderService, {
      providers: [
        { provide: TypescriptService, useValue: typescriptService },
        { provide: PythonService, useValue: pythonService },
        { provide: NestjsProjectService, useValue: nestjsProjectService },
        { provide: ModuleGraphService, useValue: moduleGraphService },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphReaderService, {
      mocks: [
        ModuleGraphService,
        NestjsProjectService,
        PythonService,
        TypescriptService,
      ],
    });

    expect(instance).toBeInstanceOf(GraphReaderService);
  });

  it("builds each TypeScript and Python graph once", () => {
    const graphs = createBuiltGraphs();

    const first = service.readTypescriptGraph(graphs, PROJECT);
    const python = service.readPythonGraph(graphs, PROJECT);

    expect(service.readTypescriptGraph(graphs, PROJECT)).toBe(first);
    expect(service.readPythonGraph(graphs, PROJECT)).toBe(python);
    expect(typescriptService.buildProgram).toHaveBeenCalledExactlyOnceWith(
      PROJECT,
    );
    expect(pythonService.buildGraph).toHaveBeenCalledExactlyOnceWith(PROJECT);
  });

  it("explores each container once, keeping its tree", async () => {
    const graphs = createBuiltGraphs();
    const project = { ...PROJECT, rootModuleExport: undefined };
    const tree = [{ imports: [], name: "AppModule" }];
    nestjsProjectService.exploreProject.mockResolvedValue(tree);

    const first = await service.readModuleGraph(graphs, {
      ...project,
      rootModuleFile: undefined,
    });

    await expect(
      service.readModuleGraph(graphs, {
        ...project,
        rootModuleFile: undefined,
      }),
    ).resolves.toBe(first);
    expect(first.tree).toBe(tree);
    expect(nestjsProjectService.exploreProject).toHaveBeenCalledExactlyOnceWith(
      {
        ...project,
        rootModuleFile: undefined,
      },
    );
  });

  it("builds again for another run", () => {
    service.readTypescriptGraph(createBuiltGraphs(), PROJECT);
    service.readTypescriptGraph(createBuiltGraphs(), PROJECT);

    expect(typescriptService.buildProgram).toHaveBeenCalledTimes(2);
  });
});
