import { beforeAll, describe, expect, it } from "vitest";

import { ProjectMovesService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProjectsService } from "./projects.service";

describe(ProjectsService, () => {
  let service: ProjectsService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ProjectsService, {
      mocks: [ProjectMovesService],
    });
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectsService, {
      mocks: [ProjectMovesService],
    });

    expect(instance).toBeInstanceOf(ProjectsService);
  });

  it("names each project after the folder holding the marker", () => {
    expect(
      service.list(
        {
          directory: "",
          paths: ["a.ts", "apps/shop/project.json", "project.json"],
        },
        { marker: "**/project.json", rootName: "whole" },
      ),
    ).toStrictEqual([
      { name: "shop", root: "apps/shop" },
      { name: "whole", root: "." },
    ]);
  });

  it("locates the nearest project above a path", () => {
    const projects = [
      { name: "whole", root: "." },
      { name: "shop", root: "apps/shop" },
      { name: "apps", root: "apps" },
    ];

    expect(service.locate(projects, "apps/shop/a.ts")?.name).toBe("shop");
    expect(service.locate(projects, "apps/shopping/a.ts")?.name).toBe("apps");
    expect(service.locate(projects, "a.ts")?.name).toBe("whole");
    expect(service.locate(projects.slice(1), "a.ts")).toBeUndefined();
  });
});
