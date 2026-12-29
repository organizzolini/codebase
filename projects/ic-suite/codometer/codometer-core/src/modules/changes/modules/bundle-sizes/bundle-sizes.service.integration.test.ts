import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

import {
  PROCESSES,
  projectConfiguration,
  reportedRepository,
  topConfiguration,
  TWO_PROJECTS,
} from "../../../../../testing/change-report";

/** A built report of one bundle and one source count. */
const report = (bytes: number, breached: boolean): string =>
  JSON.stringify({
    failures: [],
    targets: [
      {
        empty: false,
        files: 1,
        metrics: [
          {
            limits: [{ breached, label: null, severity: "fail", value: 100 }],
            name: "compiled.size",
            unit: "bytes",
            value: bytes,
          },
          { limits: [], name: "codebase.files", unit: null, value: 9 },
        ],
        name: "compiled",
      },
    ],
  });

/** What makes a configuration weigh built output. */
const WEIGHED = {
  inputs: [{ analyses: ["size"], include: ["dist/**"], name: "bundle" }],
};

/** A repository whose projects were built, and whose branch changed nothing. */
const built = async (): ReturnType<typeof reportedRepository> => {
  const repository = await reportedRepository({
    ...TWO_PROJECTS,
    ".gitignore": "codometer-report.json\nbaseline/\n",
  });
  repository.write({
    "alpha/codometer-report.json": report(200, true),
    "baseline/alpha/codometer-report.json": report(50, false),
    "baseline/beta/codometer-report.json": report(50, false),
    "beta/codometer-report.json": report(60, false),
  });

  return repository;
};

describe("the bundle sizes of a change report", PROCESSES, () => {
  it("sets each built report's bytes beside the baseline's", async () => {
    expect.hasAssertions();

    const repository = await built();
    const { metrics, sizes } = await repository.report({
      baselineDirectory: "baseline",
    });
    const values = sizes.map(({ after, before, project }) => [
      project,
      after?.targets[0]?.metrics.map(({ value }) => value),
      before?.targets[0]?.metrics.map(({ value }) => value),
    ]);

    expect(metrics).toStrictEqual([]);
    expect(values).toStrictEqual([
      ["alpha", [200], [50]],
      ["beta", [60], [50]],
    ]);
  });

  it("keeps only breached limits without a baseline", async () => {
    expect.hasAssertions();

    const repository = await built();
    const { sizes } = await repository.report();

    expect(
      sizes.map(({ before, isBaselineUnknown, project }) => [
        project,
        before,
        isBaselineUnknown,
      ]),
    ).toStrictEqual([["alpha", undefined, true]]);
  });

  it("reads an absolute baseline folder", async () => {
    expect.hasAssertions();

    const repository = await built();
    const { sizes } = await repository.report({
      baselineDirectory: path.join(repository.root, "baseline"),
    });

    expect(sizes).toHaveLength(2);
  });

  it("fails a touched project the baseline weighed and nobody built, and says nothing of an untouched one", async () => {
    expect.hasAssertions();

    const repository = await built();
    repository.remove("alpha/codometer-report.json");
    repository.remove("beta/codometer-report.json");
    repository.write({ "alpha/src/one.ts": "export const one = 2;\n" });
    const { failures, sizes } = await repository.report({
      baselineDirectory: "baseline",
    });

    expect(failures).toStrictEqual([
      {
        project: "alpha",
        reason:
          "is missing though the baseline has it, so the project's bundle sizes are not shown. Build and measure the project first.",
        subject: "alpha/codometer-report.json",
      },
    ]);
    expect(sizes).toStrictEqual([]);
  });

  it("names no project whose baseline report weighed nothing", async () => {
    expect.hasAssertions();

    const repository = await built();
    repository.remove("beta/codometer-report.json");
    repository.write({
      "baseline/beta/codometer-report.json": '{"failures":[],"targets":[]}',
      "beta/src/two.ts": "export const two = 3;\n",
    });
    const { failures } = await repository.report({
      baselineDirectory: "baseline",
    });

    expect(failures).toStrictEqual([]);
  });

  it("says a report it cannot read", async () => {
    expect.hasAssertions();

    const repository = await built();
    repository.write({ "beta/codometer-report.json": "{" });
    const { failures } = await repository.report();

    expect(failures).toMatchObject([
      { project: "beta", subject: "beta/codometer-report.json" },
    ]);
  });

  it("says a baseline report it cannot read, and reads the current one as if there were none", async () => {
    expect.hasAssertions();

    const repository = await built();
    repository.write({
      "alpha/codometer-report.json": report(200, true).replace(
        '"failures":[]',
        '"failures":[{"kind":"input","reason":"broken","subject":"codebase"}]',
      ),
      "baseline/alpha/codometer-report.json": "{",
    });
    const { failures, sizes } = await repository.report({
      baselineDirectory: "baseline",
    });
    const alpha = sizes.find(({ project }) => project === "alpha");

    expect(failures).toStrictEqual([
      {
        project: "alpha",
        reason:
          "the baseline report is not a codometer report, so sizes are not compared.",
        subject: "alpha/codometer-report.json",
      },
      { project: "alpha", reason: "broken", subject: "codebase" },
    ]);
    expect(alpha?.before).toBeUndefined();
    expect(
      alpha?.after?.targets[0]?.metrics.map(({ value }) => value),
    ).toStrictEqual([200]);
  });

  describe("under the name each project's configuration gives", () => {
    /** Only `alpha`, whose configuration writes `outputs`, built and with a baseline. */
    async function named(
      outputs: object[],
      reports: Record<string, string>,
      extra: object = {},
    ): ReturnType<typeof reportedRepository> {
      const repository = await reportedRepository({
        ".gitignore": "*report.json\nbaseline/\n",
        "alpha/codometer.config.json": projectConfiguration([], {
          outputs,
          ...extra,
        }),
        "alpha/project.json": "{}",
        "codometer.config.json": topConfiguration({
          outputs: [{ path: "root-report.json", type: "json" }],
        }),
        "package.json": '{"name":"shop"}',
      });
      repository.write(reports);

      return repository;
    }

    it("finds a renamed report, in the baseline too, and the root's by the top configuration", async () => {
      expect.hasAssertions();

      const repository = await named(
        [{ path: "sizes/report.json", type: "json" }],
        {
          "alpha/codometer-report.json": report(999, true),
          "alpha/sizes/report.json": report(200, true),
          "baseline/alpha/sizes/report.json": report(50, false),
          "root-report.json": report(300, true),
        },
      );
      const { failures, sizes } = await repository.report({
        baselineDirectory: "baseline",
      });

      expect(failures).toStrictEqual([]);
      expect(
        sizes.map(({ after, before, project }) => [
          project,
          after?.targets[0]?.metrics[0]?.value,
          before?.targets[0]?.metrics[0]?.value,
        ]),
      ).toStrictEqual([
        ["alpha", 200, 50],
        ["shop", 300, undefined],
      ]);
    });

    it("looks for no report where the configuration weighs nothing", async () => {
      expect.hasAssertions();

      const repository = await named([], {
        "alpha/codometer-report.json": report(200, true),
      });

      await expect(repository.report()).resolves.toMatchObject({
        failures: [],
        sizes: [],
      });
    });

    it("says a configuration that weighs output and writes no report", async () => {
      expect.hasAssertions();

      const repository = await named([], {}, WEIGHED);

      await expect(repository.report()).resolves.toMatchObject({
        failures: [
          {
            project: "alpha",
            reason:
              'weighs built output but writes no JSON report, so the project\'s bundle sizes are not shown. Add `{ type: "json", path }` to its `outputs`.',
            subject: "alpha/codometer.config.json",
          },
        ],
        sizes: [],
      });
    });

    it("compares a report kept outside the repository with no baseline", async () => {
      expect.hasAssertions();

      const outside = createTemporaryDirectory("codometer-report");
      writeFileTree(outside, { "a.json": report(200, true) });
      const repository = await named(
        [{ path: path.join(outside, "a.json"), type: "json" }],
        {},
      );
      const { sizes } = await repository.report({
        baselineDirectory: "baseline",
      });

      expect(sizes).toMatchObject([{ before: undefined, project: "alpha" }]);
    });

    it("says a configuration it cannot load, touched or not, naming no folder of this machine", async () => {
      expect.hasAssertions();

      const repository = await reportedRepository({
        ...TWO_PROJECTS,
        "alpha/codometer.config.json": "7",
      });
      const { failures } = await repository.report();

      expect(failures).toStrictEqual([
        {
          project: "alpha",
          reason:
            "could not be loaded, so the project's bundle sizes are not shown. `codometer measure` there says why.",
          subject: "alpha/codometer.config.json",
        },
      ]);

      repository.write({ "alpha/src/a.ts": "export const a = 1;\n" });
      const touched = await repository.report();

      // Measuring it says why, so nothing more is said.
      expect(touched.failures).toHaveLength(1);
      expect(touched.failures[0]?.reason).not.toContain("bundle sizes");
    });
  });
});
