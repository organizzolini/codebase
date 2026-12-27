import { FileFilterService, TracedProjectsService } from "@callidescope/core";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { WorkspaceProjectService } from "@codebase/processes";
import { createFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { InferredProjectsService } from "./inferred-projects.service";

import type { CallidescopePluginOptions } from "../../../options/options.types";
import type { InferredProject } from "../../plugin.types";
import type { TracedProjects, WorkspaceProject } from "@callidescope/core";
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
    traced?: string[];
    tsconfigs: string[];
    workspace?: string;
  }): InferredProject[] {
    workspaceProjectService.find.mockReturnValue(args.workspace);
    workspaceProjectService.findProjects.mockReturnValue(args.projects);
    tracedProjectsService.select.mockReturnValue(
      createMock<TracedProjects>({
        startingProjects: (args.traced ?? []).map((root) =>
          createMock<WorkspaceProject>({ root }),
        ),
      }),
    );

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
    const project = { holdsProgram: true, isWorkspace: false };

    expect(
      read({
        projects: ["packages/alpha", "excluded/beta", "packages/empty"],
        tsconfigs: ["packages/alpha", "excluded/beta"],
      }),
    ).toStrictEqual([
      { ...project, isCovered: true, root: "packages/alpha" },
      { ...project, isCovered: false, root: "excluded/beta" },
    ]);
    expect(tracedProjectsService.select).not.toHaveBeenCalled();
  });

  it.each([
    {
      expected: { holdsProgram: true, isCovered: true },
      shape: "a run traces",
      traced: [""],
      tsconfigs: ["."],
    },
    {
      expected: { holdsProgram: false, isCovered: false },
      shape: "above the projects a run traces",
      traced: ["packages/alpha"],
      tsconfigs: ["."],
    },
    {
      // Its check then fails, as the command does.
      expected: { holdsProgram: false, isCovered: true },
      shape: "of a workspace a run traces nothing of",
      traced: [],
      tsconfigs: [],
    },
    {
      expected: { holdsProgram: true, isCovered: true },
      isUnreadable: true,
      shape: "whose configuration cannot load",
      tsconfigs: ["."],
    },
  ])("judges a root $shape", ({ expected, shape: _shape, ...layout }) => {
    expect(read({ ...layout, projects: ["."], workspace: "." })).toStrictEqual([
      { ...expected, isWorkspace: true, root: "." },
    ]);
  });

  it("infers nothing onto a root that is not traced and holds no configuration", () => {
    expect(
      read({
        projects: ["."],
        traced: ["packages/alpha"],
        tsconfigs: ["."],
        workspace: "tools",
      }),
    ).toStrictEqual([]);
  });
});
