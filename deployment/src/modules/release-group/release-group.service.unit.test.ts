import fs from "node:fs";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService, NxService } from "@codebase/processes";
import {
  buildProcessesTestingModule,
  nxCommandLine,
} from "@codebase/processes/testing";
import {
  createTemporaryDirectory,
  failed,
  succeeded,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands, TEMPORARY_ROOT } from "../../../testing/mocks";

import { ReleaseGroupService } from "./release-group.service";

import type { ProcessesFake, ScriptedCommand } from "../../../testing/mocks";
import type { ParallelOutcome } from "./release-group.types";

const SHOW = nxCommandLine(
  "show projects --projects projects/ic-suite/*/*,!codometer-examples --json",
);

/** A project graph naming each given project's directory. */
const graphOf = (roots: Record<string, string>): string =>
  JSON.stringify({
    graph: {
      nodes: Object.fromEntries(
        Object.entries(roots).map(([project, root]) => [
          project,
          { data: { root } },
        ]),
      ),
    },
  });

describe(ReleaseGroupService, () => {
  let reportLines: string[];
  let workspace: string;

  /** Builds the service over the scripted processes fake. */
  const createService = async (
    script: Record<string, ScriptedCommand>,
    graph = graphOf({ "codometer-cli": "projects/ic-suite/codometer/cli" }),
  ): Promise<{ fake: ProcessesFake; service: ReleaseGroupService }> => {
    const { fake, module } = await buildProcessesTestingModule(
      ReleaseGroupService,
      {
        providers: [{ provide: ConfigService, useValue: new ConfigService() }],
      },
    );

    scriptCommands(
      fake,
      { [nxCommandLine("graph *")]: succeeded(), ...script },
      {
        [nxCommandLine("graph *")]: (command): void => {
          fs.writeFileSync(
            String(command.at(-1)).replace("--file=", ""),
            graph,
          );
        },
      },
    );

    return { fake, service: await module.resolve(ReleaseGroupService) };
  };

  beforeEach(() => {
    reportLines = [];
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    vi.spyOn(console, "info").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
    writeFileTree(workspace, {
      "nx.json": JSON.stringify({
        release: { projects: ["projects/ic-suite/*/*", "!codometer-examples"] },
      }),
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ReleaseGroupService, {
      mocks: [ExecutionService, NxService],
      providers: [{ provide: ConfigService, useValue: new ConfigService() }],
    });

    expect(instance).toBeInstanceOf(ReleaseGroupService);
  });

  describe("readGroup", () => {
    it("lists each project with its directory, in two Nx calls", async () => {
      expect.hasAssertions();

      const { fake, service: subject } = await createService(
        { [SHOW]: succeeded('["codometer-cli","codometer-interface"]\n') },
        graphOf({
          "codometer-cli": "projects/ic-suite/codometer/cli",
          "codometer-interface": "projects/ic-suite/codometer/core",
        }),
      );

      expect(subject.readGroup()).toStrictEqual([
        { project: "codometer-cli", root: "projects/ic-suite/codometer/cli" },
        {
          project: "codometer-interface",
          root: "projects/ic-suite/codometer/core",
        },
      ]);
      expect(fake.commands).toHaveLength(2);
    });

    it("fails when Nx cannot write the graph", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [nxCommandLine("graph *")]: failed("graph failed"),
      });

      expect(() => subject.readGroup()).toThrow(
        "❌ Could not read the Nx release group: ❌ nx graph exited 1: graph failed",
      );
    });

    it("fails when Nx cannot list the group", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({ [SHOW]: failed() });

      expect(() => subject.readGroup()).toThrow(
        "❌ Could not read the Nx release group: ❌ nx show projects exited 1",
      );
    });

    it("fails when a project has no directory in the graph", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [SHOW]: succeeded('["codometer-cli","missing"]'),
      });

      expect(() => subject.readGroup()).toThrow(
        "❌ Could not read the Nx release group: no root for missing",
      );
    });

    it("fails rather than return an empty group", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [SHOW]: succeeded("[]"),
      });

      expect(() => subject.readGroup()).toThrow(
        "❌ Could not read the Nx release group: Nx listed no projects",
      );
    });
  });

  describe("readPublished", () => {
    it("leaves out a private member, such as an application", async () => {
      expect.hasAssertions();

      writeFileTree(workspace, {
        "projects/caelundas/api/package.json": '{"private":true}',
        "projects/ic-suite/codometer/cli/package.json": "{}",
      });

      const { service: subject } = await createService(
        { [SHOW]: succeeded('["codometer-cli","caelundas-api"]') },
        graphOf({
          "caelundas-api": "projects/caelundas/api",
          "codometer-cli": "projects/ic-suite/codometer/cli",
        }),
      );

      expect(subject.readPublished()).toStrictEqual([
        { project: "codometer-cli", root: "projects/ic-suite/codometer/cli" },
      ]);
    });
  });

  describe("manifests", () => {
    it("reads the name and version of a package", async () => {
      expect.hasAssertions();

      writeFileTree(workspace, {
        "projects/ic-suite/codometer/cli/package.json": JSON.stringify({
          name: "@codometer/cli",
          version: "1.2.3",
        }),
      });
      const { service: subject } = await createService({});

      expect(subject.specifier("projects/ic-suite/codometer/cli")).toBe(
        "@codometer/cli@1.2.3",
      );
    });
  });

  describe("npm", () => {
    it("asks npmjs.org by default", async () => {
      expect.hasAssertions();

      vi.stubEnv("NPM_REGISTRY", undefined);
      const { fake, service: subject } = await createService({
        "npm view a@1.0.0 version --registry https://registry.npmjs.org":
          succeeded("1.0.0\n"),
      });

      await expect(subject.isOnNpm("a@1.0.0")).resolves.toBe(true);
      expect(fake.commands).toHaveLength(1);
    });

    it("asks the configured registry, without its trailing slash", async () => {
      expect.hasAssertions();

      vi.stubEnv("NPM_REGISTRY", "http://localhost:4873/");
      const { service: subject } = await createService({
        "npm view a@1.0.0 version --registry http://localhost:4873":
          failed("E404"),
      });

      await expect(subject.isOnNpm("a@1.0.0")).resolves.toBe(false);
      expect(subject.npmRegistry()).toBe("http://localhost:4873");
    });
  });

  describe("runInParallel", () => {
    it("prints each call's lines whole, in item order", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({});
      const task = async (delay: number): Promise<ParallelOutcome> => {
        await new Promise((resolve) => {
          setTimeout(resolve, delay);
        });

        return {
          lines: [`${String(delay)}a`, `${String(delay)}b`],
          succeeded: true,
        };
      };

      await expect(subject.runInParallel([20, 0, 10], task)).resolves.toBe(
        true,
      );
      expect(reportLines).toStrictEqual([
        "20a",
        "20b",
        "0a",
        "0b",
        "10a",
        "10b",
      ]);
    });

    it("runs at most six calls at once", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({});
      let running = 0;
      let most = 0;
      const task = async (): Promise<ParallelOutcome> => {
        running += 1;
        most = Math.max(most, running);
        await new Promise((resolve) => {
          setTimeout(resolve, 1);
        });
        running -= 1;

        return { lines: [], succeeded: true };
      };

      await subject.runInParallel(Array.from({ length: 14 }, String), task);

      expect(most).toBe(6);
    });

    it("finishes every call and fails when any failed or threw", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({});
      const task = async (item: string): Promise<ParallelOutcome> => {
        await Promise.resolve();

        if (item === "throws") {
          throw new Error("💥 exploded");
        }

        return { lines: [item], succeeded: item !== "fails" };
      };

      await expect(
        subject.runInParallel(["first", "fails", "throws", "last"], task),
      ).resolves.toBe(false);
      expect(reportLines).toStrictEqual([
        "first",
        "fails",
        "💥 exploded",
        "last",
      ]);
    });
  });
});
