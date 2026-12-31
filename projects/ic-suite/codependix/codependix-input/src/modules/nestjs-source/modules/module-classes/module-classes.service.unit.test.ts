import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NestjsSourceService } from "../../nestjs-source.service";

import { ModuleClassesService } from "./module-classes.service";

import type { ModuleSource } from "../../nestjs-source.types";

const First = class First {
  readonly name = "first";
};
const Second = class Second {
  readonly name = "second";
};
const ThirdModule = class ThirdModule {
  readonly name = "third";
};

/** What each file of the project exports. */
const EXPORTS: Record<string, Record<string, unknown>> = {
  "/web/src/first.ts": { First, Plain: Date, text: "First" },
  "/web/src/second.ts": { default: Second },
  "/web/src/third.module.ts": { Other: Date, ThirdModule },
};

describe(ModuleClassesService, () => {
  let service: ModuleClassesService;
  let nestjsSourceService: NestjsSourceService;

  const project = createMock<ModuleSource>({ absoluteRoot: "/web" });
  const importFile = async (
    fileName: string,
  ): Promise<Record<string, unknown>> => {
    await Promise.resolve();

    return EXPORTS[fileName] ?? {};
  };

  beforeEach(async () => {
    nestjsSourceService = createMock<NestjsSourceService>();
    ({ instance: service } = await buildTestingModule(ModuleClassesService, {
      providers: [
        { provide: NestjsSourceService, useValue: nestjsSourceService },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ModuleClassesService, {
      mocks: [NestjsSourceService],
    });

    expect(instance).toBeInstanceOf(ModuleClassesService);
  });

  it("lists each module class with its declaring file", async () => {
    vi.mocked(nestjsSourceService.listModuleFiles).mockReturnValue([
      {
        fileName: "/web/src/first.ts",
        isModuleFile: false,
        moduleNames: ["First"],
      },
      {
        fileName: "/web/src/second.ts",
        isModuleFile: false,
        moduleNames: ["Second"],
      },
      {
        fileName: "/web/src/third.module.ts",
        isModuleFile: true,
        moduleNames: [],
      },
    ]);

    await expect(
      service.listModuleClasses(project, importFile),
    ).resolves.toStrictEqual(
      new Map<unknown, string>([
        [First, "src/first.ts"],
        [Second, "src/second.ts"],
        [ThirdModule, "src/third.module.ts"],
      ]),
    );
  });

  it("loads the root module a project exports, refusing a missing one", async () => {
    await expect(
      service.loadRootModule("/web/src/first.ts", "First", importFile),
    ).resolves.toBe(First);
    await expect(
      service.loadRootModule("/web/src/first.ts", "Main", importFile),
    ).rejects.toThrow("Expected /web/src/first.ts to export a Main class");
  });
});
