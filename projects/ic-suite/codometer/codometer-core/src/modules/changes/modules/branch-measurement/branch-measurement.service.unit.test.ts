import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { SidesService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { sideRequestSchema } from "../side-measurement/side-measurement.constants";

import { BranchMeasurementService } from "./branch-measurement.service";

import type { PreparedProject } from "../project-metrics/project-metrics.types";
import type { SideProject } from "../side-measurement/side-measurement.types";
import type {
  Branch,
  ExchangeArguments,
  ExchangeResults,
  Side,
} from "@codebase/processes";

const branch: Branch = {
  after: { directory: "/scratch/after", paths: [] },
  before: { directory: "/scratch/before", paths: [] },
  files: [],
  renames: new Map(),
  root: "/repository",
};

const report = { failures: [], targets: [] };

type Answer = (name: Side, projects: SideProject[]) => unknown;

type Results = ExchangeResults<unknown>;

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

/** Stands in for both children, each answering what `answer` says of its side. */
function fakeChildren(answer: Answer): {
  exchange: (args: ExchangeArguments<unknown>) => Promise<Results>;
  requests: Partial<Record<Side, unknown>>;
} {
  const requests: Partial<Record<Side, unknown>> = {};

  return {
    exchange: async ({ branch: asked, outputSchema, requestFor }) => {
      await Promise.resolve();
      const ask = (name: Side): unknown => {
        const body = requestFor(asked[name], name);

        if (body === undefined) {
          return;
        }

        requests[name] = body;
        const schema =
          typeof outputSchema === "function"
            ? outputSchema(asked[name], name)
            : outputSchema;

        return schema.parse(
          answer(name, sideRequestSchema.parse(body).projects),
        );
      };

      return { after: ask("after"), before: ask("before") };
    },
    requests,
  };
}

/** Every project measured. */
const reports: Answer = (_, projects) => ({
  outcomes: projects.map(() => ({ report })),
});

/** The service over a fake of both children. */
async function build(
  exchange: (args: ExchangeArguments<unknown>) => Promise<Results>,
): Promise<{
  instance: BranchMeasurementService;
  sides: SidesService;
}> {
  const { instance, module } = await buildTestingModule(
    BranchMeasurementService,
    {
      mocks: [SidesService],
    },
  );
  const sides = module.get(SidesService);
  vi.mocked(sides.exchange).mockImplementation(exchange);

  return { instance, sides };
}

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

  it("asks the side script of each side for its projects", async () => {
    expect.hasAssertions();

    const children = fakeChildren(reports);
    const { instance, sides } = await build(children.exchange);

    await instance.measure({ branch, prepared: [prepared("alpha")] });

    expect(sides.exchange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        branch,
        prefix: "codometer-sides-",
        script: path.resolve(import.meta.dirname, "../../../../side.ts"),
      }) as ExchangeArguments<unknown>,
    );
    expect(children.requests).toStrictEqual({
      after: { projects: [side("alpha")] },
      before: { projects: [side("alpha")] },
    });
  });

  it("gives each project its own outcome, one side or both failing alone", async () => {
    expect.hasAssertions();

    const failing: Record<string, string[]> = {
      after: ["/scratch/broken", "/scratch/late"],
      before: ["/scratch/broken", "/scratch/early"],
    };
    const children = fakeChildren((name, projects) => ({
      outcomes: projects.map(({ workingDirectory }) =>
        failing[name]?.includes(workingDirectory)
          ? { error: `no ${name}` }
          : { report },
      ),
    }));
    const { instance } = await build(children.exchange);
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

  it("asks nothing of a side with no project", async () => {
    expect.hasAssertions();

    const children = fakeChildren(reports);
    const { instance } = await build(children.exchange);

    await instance.measure({
      branch,
      prepared: [prepared("fresh", { isNew: true })],
    });

    expect(Object.keys(children.requests)).toStrictEqual(["after"]);
  });

  it("asks nothing of either side with nothing to measure", async () => {
    expect.hasAssertions();

    const children = fakeChildren(reports);
    const { instance } = await build(children.exchange);

    await expect(
      instance.measure({
        branch,
        prepared: [{ ...prepared("unloaded"), sides: new Error("unloaded") }],
      }),
    ).resolves.toHaveLength(1);
    expect(children.requests).toStrictEqual({});
  });

  it("refuses a side that answers for too few projects", async () => {
    expect.hasAssertions();

    const { instance } = await build(
      fakeChildren(() => ({ outcomes: [] })).exchange,
    );

    await expect(
      instance.measure({ branch, prepared: [prepared("alpha")] }),
    ).rejects.toThrow("outcomes");
  });
});
