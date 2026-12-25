import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  reportedRepository,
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

// Each report starts a process for each side, which loads its TypeScript from source.
describe("the bundle sizes of a change report", { timeout: 30_000 }, () => {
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

    expect(sizes.map(({ before, project }) => [project, before])).toStrictEqual(
      [["alpha", undefined]],
    );
  });

  it("reads an absolute baseline folder", async () => {
    expect.hasAssertions();

    const repository = await built();
    const { sizes } = await repository.report({
      baselineDirectory: path.join(repository.root, "baseline"),
    });

    expect(sizes).toHaveLength(2);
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
});
