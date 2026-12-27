import { FileFilterService, TracedProjectsService } from "@callidescope/core";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { WorkspaceProjectService } from "@codebase/processes";
import { createFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { InferredProjectsService } from "./inferred-projects.service";

import type { CallidescopePluginOptions } from "../../../options/options.types";
import type { InferredProject } from "../../plugin.types";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";
import type { DeepMocked } from "@golevelup/ts-vitest";

const MOCKS = [
  FileFilterService,
  TracedProjectsService,
  WorkspaceProjectService,
];

const PATHS = {
  projectConfigurationPath: "callidescope.config.ts",
  projectTsconfigPath: "tsconfig.json",
};

describe(InferredProjectsService, () => {
  let service: InferredProjectsService;
  let tracedProjectsService: DeepMocked<TracedProjectsService>;
  let workspaceProjectService: DeepMocked<WorkspaceProjectService>;

  beforeEach(async () => {
    const built = await buildTestingModule(InferredProjectsService, {
      mocks: MOCKS,
    });
    service = built.instance;
    tracedProjectsService = built.mock(TracedProjectsService);
    workspaceProjectService = built.mock(WorkspaceProjectService);
    built.mock(FileFilterService).buildFileFilter.mockReturnValue({
      isExcluded: (file) => file.startsWith("excluded/"),
    });
  });

  /** What is inferred for projects Nx knows, `workspace` holding the configuration. */
  function read(args: {
    isUnreadable?: boolean;
    projects: string[];
    tracesRoot?: boolean;
    tsconfigs: string[];
    workspace?: string;
  }): InferredProject[] {
    workspaceProjectService.find.mockReturnValue(args.workspace);
    workspaceProjectService.findProjects.mockReturnValue(args.projects);
    tracedProjectsService.searchesFolder.mockImplementation(
      ({ folder }) => folder === "." || !folder.startsWith("."),
    );
    tracedProjectsService.tracesRoot.mockReturnValue(args.tracesRoot ?? false);

    return service.read({
      configuration:
        args.isUnreadable === true
          ? undefined
          : createMock<ResolvedCallidescopeConfiguration>(PATHS),
      pluginOptions: createMock<CallidescopePluginOptions>(PATHS),
      projectConfigurationFiles: ["package.json"],
      workspaceRoot: createFileTree(
        Object.fromEntries(
          args.tsconfigs.map((folder) => [`${folder}/tsconfig.json`, "{}"]),
        ),
      ),
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(InferredProjectsService, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(InferredProjectsService);
  });

  it("covers each project with a program that no exclusion names", () => {
    const project = {
      checksWorkspace: false,
      holdsProgram: true,
      isWorkspace: false,
    };

    expect(
      read({
        projects: [
          "packages/alpha",
          "excluded/beta",
          ".hidden",
          "packages/empty",
        ],
        tsconfigs: ["packages/alpha", "excluded/beta", ".hidden"],
      }),
    ).toStrictEqual([
      { ...project, isCovered: true, root: "packages/alpha" },
      { ...project, isCovered: false, root: "excluded/beta" },
      { ...project, isCovered: false, root: ".hidden" },
    ]);
    expect(tracedProjectsService.tracesRoot).not.toHaveBeenCalled();
  });

  it.each([
    {
      expected: { holdsProgram: true, isCovered: true },
      shape: "a run traces",
      tracesRoot: true,
      tsconfigs: ["."],
    },
    {
      expected: { holdsProgram: false, isCovered: false },
      shape: "above the projects a run traces",
      tsconfigs: [".", "packages/alpha"],
    },
    {
      // No other project's check would say what the command does.
      expected: {
        checksWorkspace: true,
        holdsProgram: false,
        isCovered: false,
      },
      shape: "above a program that is no project's",
      tsconfigs: [".", "packages/alpha/test"],
    },
    {
      expected: { holdsProgram: true, isCovered: true },
      isUnreadable: true,
      shape: "whose configuration cannot load",
      tsconfigs: ["."],
    },
    {
      expected: {
        checksWorkspace: true,
        holdsProgram: false,
        isCovered: false,
      },
      isUnreadable: true,
      shape: "without a program whose configuration cannot load",
      tsconfigs: ["packages/alpha"],
    },
  ])("judges a root $shape", ({ expected, shape: _shape, ...layout }) => {
    expect(
      read({
        ...layout,
        projects: [".", "packages/alpha"],
        workspace: ".",
      }).find((project) => project.root === "."),
    ).toStrictEqual({
      checksWorkspace: false,
      isWorkspace: true,
      root: ".",
      ...expected,
    });
  });

  it("has the project holding the configuration check the workspace, where no project is covered", () => {
    expect(
      read({
        projects: [".", "excluded/beta", "tools"],
        tsconfigs: [".", "excluded/beta"],
        workspace: "tools",
      }),
    ).toStrictEqual([
      {
        checksWorkspace: false,
        holdsProgram: true,
        isCovered: false,
        isWorkspace: false,
        root: "excluded/beta",
      },
      {
        checksWorkspace: true,
        holdsProgram: false,
        isCovered: false,
        isWorkspace: true,
        root: "tools",
      },
    ]);
  });
});
