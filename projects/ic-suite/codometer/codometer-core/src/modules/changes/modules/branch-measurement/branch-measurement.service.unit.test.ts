import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { SidesFailedError, SidesService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { BranchMeasurementService } from "./branch-measurement.service";

import type { PreparedProject } from "../project-metrics/project-metrics.types";
import type { SideProject } from "../side-measurement/side-measurement.types";
import type { Branch, RunArguments, SideResults } from "@codebase/processes";

const branch: Branch = {
  after: { directory: "/scratch/after", paths: [] },
  before: { directory: "/scratch/before", paths: [] },
  files: [],
  renames: new Map(),
  root: "/repository",
};

const ENDED = { status: 0, stderr: "", stdout: "", timedOut: false };

const report = { failures: [], targets: [] };

/** One side of a project. */
const side = (name: string): SideProject => ({
  commandDirectory: `/repository/${name}`,
  configurationPath: `/repository/${name}/codometer.config.json`,
  excludeFrom: [],
  workingDirectory: `/scratch/${name}`,
});

/** A project to measure, new unless it has a before side. */
const prepared = (
  name: string,
  { isNew = false }: { isNew?: boolean } = {},
): PreparedProject => ({
  sides: { after: side(name), before: isNew ? undefined : side(name) },
  skipped: [],
  target: {
    before: isNew ? undefined : name,
    configurationPath: `/repository/${name}/codometer.config.json`,
    name,
    root: name,
  },
});

/** Stands in for both children, each writing what `answer` says of its side. */
function fakeChildren(
  answer: (name: string, projects: SideProject[]) => string,
  ended: Partial<SideResults> = {},
): { commands: string[][]; run: (args: RunArguments) => Promise<SideResults> } {
  const commands: string[][] = [];

  return {
    commands,
    run: async (args) => {
      for (const name of ["before", "after"] as const) {
        const line = args.command(args.branch[name]);

        if (line !== undefined) {
          commands.push([...line]);
          const [requestPath = "", outputPath = ""] = line.slice(-2);
          const { projects } = JSON.parse(
            await readFile(requestPath, "utf8"),
          ) as { projects: SideProject[] };
          await writeFile(outputPath, answer(name, projects));
        }
      }

      return { after: ENDED, before: ENDED, ...ended };
    },
  };
}

/** Every project measured. */
const reports = (_: string, projects: SideProject[]): string =>
  JSON.stringify({ outcomes: projects.map(() => ({ report })) });

/** The service over a fake of both children. */
async function build(
  run: (args: RunArguments) => Promise<SideResults>,
): Promise<{
  instance: BranchMeasurementService;
  sides: SidesService;
}> {
  const { instance, module } = await buildTestingModule(
    BranchMeasurementService,
    { mocks: [SidesService] },
  );
  const sides = module.get(SidesService);
  vi.mocked(sides.run).mockImplementation(run);

  return { instance, sides };
}

/** The temporary folder a child's command named. */
const folderOf = (commands: string[][]): string =>
  path.dirname(commands[0]?.at(-1) ?? "");

describe(BranchMeasurementService, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(BranchMeasurementService, {
      mocks: [SidesService],
    });

    expect(instance).toBeInstanceOf(BranchMeasurementService);
  });

  it("starts the side script for each side with this process's own flags, from where it runs", async () => {
    expect.hasAssertions();

    const children = fakeChildren(reports);
    const { instance, sides } = await build(children.run);

    await instance.measure({ branch, prepared: [prepared("alpha")] });

    expect(sides.run).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ directory: process.cwd() }) as RunArguments,
    );
    expect(children.commands).toHaveLength(2);
    expect(children.commands[0]?.slice(0, -2)).toStrictEqual([
      process.execPath,
      ...process.execArgv,
      path.resolve(import.meta.dirname, "../../../../side.ts"),
    ]);
    expect(existsSync(folderOf(children.commands))).toBe(false);
  });

  it("gives each project its own outcome, one side or both failing alone", async () => {
    expect.hasAssertions();

    const failing: Record<string, string[]> = {
      after: ["/scratch/broken", "/scratch/late"],
      before: ["/scratch/broken", "/scratch/early"],
    };
    const children = fakeChildren((name, projects) =>
      JSON.stringify({
        outcomes: projects.map(({ workingDirectory }) =>
          failing[name]?.includes(workingDirectory)
            ? { error: `no ${name}` }
            : { report },
        ),
      }),
    );
    const { instance } = await build(children.run);
    const unloaded = new Error("unloaded");

    const outcomes = await instance.measure({
      branch,
      prepared: [
        { ...prepared("unloaded"), sides: unloaded },
        prepared("broken"),
        prepared("fresh", { isNew: true }),
        prepared("late"),
        prepared("early"),
      ],
    });

    expect(outcomes.map(({ measured }) => measured)).toStrictEqual([
      { after: undefined, error: unloaded },
      { after: undefined, error: "no after" },
      { after: report, before: undefined },
      { after: undefined, error: "no after" },
      { after: report, error: "no before" },
    ]);
    expect(outcomes.map(({ target }) => target.name)).toStrictEqual([
      "unloaded",
      "broken",
      "fresh",
      "late",
      "early",
    ]);
  });

  it("starts nothing for a side with no project", async () => {
    expect.hasAssertions();

    const children = fakeChildren(reports);
    const { instance } = await build(children.run);

    await instance.measure({
      branch,
      prepared: [prepared("fresh", { isNew: true })],
    });

    expect(children.commands).toHaveLength(1);
  });

  it("starts no process at all with nothing to measure", async () => {
    expect.hasAssertions();

    const { instance, sides } = await build(fakeChildren(reports).run);

    await expect(
      instance.measure({
        branch,
        prepared: [{ ...prepared("unloaded"), sides: new Error("unloaded") }],
      }),
    ).resolves.toHaveLength(1);
    expect(sides.run).not.toHaveBeenCalled();
  });

  it("passes on what the children logged, the before side first", async () => {
    expect.hasAssertions();

    const written = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const { instance } = await build(
      fakeChildren(reports, {
        after: { ...ENDED, stderr: "after warned\n" },
        before: { ...ENDED, stderr: "before warned\n", stdout: "printed\n" },
      }).run,
    );

    await instance.measure({ branch, prepared: [prepared("alpha")] });

    expect(written.mock.calls.map(([text]) => text)).toStrictEqual([
      "printed\nbefore warned\n",
      "after warned\n",
    ]);
  });

  it.each([
    { what: "no JSON", written: "nope" },
    { what: "another shape", written: '{ "outcomes": [{ "report": 1 }] }' },
    { what: "too few outcomes", written: '{ "outcomes": [] }' },
  ])(
    "refuses an output file holding $what, leaving no temporary file",
    async ({ written }) => {
      expect.hasAssertions();

      const children = fakeChildren(() => written);
      const { instance } = await build(children.run);

      await expect(
        instance.measure({ branch, prepared: [prepared("alpha")] }),
      ).rejects.toThrow("side wrote no report that can be read");
      expect(existsSync(folderOf(children.commands))).toBe(false);
    },
  );

  it("removes its temporary folder when a side fails to run", async () => {
    expect.hasAssertions();

    const failure = new SidesFailedError([["before", { ...ENDED, status: 1 }]]);
    const children = fakeChildren(reports);
    const { instance } = await build(async (args) => {
      await children.run(args);

      throw failure;
    });

    await expect(
      instance.measure({ branch, prepared: [prepared("alpha")] }),
    ).rejects.toBe(failure);
    expect(existsSync(folderOf(children.commands))).toBe(false);
  });
});
