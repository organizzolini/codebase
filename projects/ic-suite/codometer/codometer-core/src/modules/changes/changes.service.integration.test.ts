import { existsSync, readFileSync, realpathSync, symlinkSync } from "node:fs";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import {
  projectConfiguration,
  projectOf,
  reportedRepository,
  topConfiguration,
  TWO_PROJECTS,
  valueOf,
} from "../../../testing/change-report";

import { MissingChangesError } from "./changes.constants";

const NOT_CHECKED_OUT =
  "is in what was compared but not in the checkout, so the project was not measured. Check out the commit `--head` names, or without it add this file to the sparse checkout.";

const EDITED = "// one two three four five\nexport const one = 11;\n";

// Each report starts a process for each side, which loads its TypeScript from source.
describe("the change report of a real branch", { timeout: 30_000 }, () => {
  it("measures only the touched project, on both sides", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({
      "alpha/src/one.ts": `${EDITED}export const more = 2;\n`,
    });
    const { metrics } = await repository.report();
    const [alpha] = metrics;

    expect(metrics.map(({ project }) => project)).toStrictEqual(["alpha"]);
    expect(valueOf(alpha?.before, "typescript.files")).toBe(1);
    expect(valueOf(alpha?.before, "linesOfCode")).toBeLessThan(
      valueOf(alpha?.after, "linesOfCode") ?? 0,
    );
  });

  it("reports a comment budget the branch left breached", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({ "alpha/src/one.ts": EDITED });
    const { metrics } = await repository.report();
    const breaches = metrics[0]?.after?.targets
      .flatMap((target) => target.metrics)
      .filter((metric) => metric.limits.some((limit) => limit.breached));

    expect(breaches?.map((metric) => metric.path)).toStrictEqual([
      "custom.typescript budget",
    ]);
    expect(breaches?.[0]?.instances?.map(({ file }) => file)).toStrictEqual([
      "src/one.ts",
    ]);
  });

  it("measures both sides with the working tree's counters, so editing them changes no metric", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({
      "alpha/codometer.config.json": projectConfiguration([
        { label: "Sources", patterns: ["src/*.ts"] },
      ]),
    });
    const { metrics } = await repository.report();
    const [alpha] = metrics;

    expect(valueOf(alpha?.before, "custom.Sources")).toBe(1);
    expect(valueOf(alpha?.before, "custom.Sources")).toBe(
      valueOf(alpha?.after, "custom.Sources"),
    );
  });

  it("reads ignore files from the after side for both", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/.ignored": "",
      "alpha/codometer.config.json": projectConfiguration([], {
        excludeFrom: [".ignored"],
      }),
    });
    repository.write({ "alpha/.ignored": "src/\n" });
    const { metrics } = await repository.report();
    const [alpha] = metrics;

    expect(valueOf(alpha?.before, "typescript.files")).toBe(0);
    expect(valueOf(alpha?.after, "typescript.files")).toBe(0);
  });

  it("measures the root once for files in no project, or in one with no configuration", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "fresh/project.json": "{}",
    });
    repository.write({
      "fresh/a.module.ts": "export const a = 1;\n",
      "loose.module.ts": "export const loose = 1;\n",
    });
    const { metrics } = await repository.report();

    expect(metrics.map(({ project }) => project)).toStrictEqual(["codebase"]);
    expect(valueOf(metrics[0]?.before, "custom.Root Modules")).toBe(0);
    expect(valueOf(metrics[0]?.after, "custom.Root Modules")).toBe(2);
  });

  it("gives a new project no before, a deleted one no metrics, and a moved one its old self", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.move("alpha", "delta");
    repository.remove("beta");
    repository.write({
      "fresh/codometer.config.json": projectConfiguration(),
      "fresh/project.json": '{ "name": "fresh" }',
    });
    const { metrics } = await repository.report();

    expect(metrics.map(({ project }) => project)).toStrictEqual([
      "delta",
      "fresh",
    ]);
    expect(valueOf(projectOf(metrics, "delta")?.before, "linesOfCode")).toBe(
      valueOf(projectOf(metrics, "delta")?.after, "linesOfCode"),
    );
    expect(projectOf(metrics, "fresh")?.before).toBeUndefined();
  });

  it("measures a project a file was moved out of", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.move("alpha/src/one.ts", "beta/src/one.ts");
    const { metrics } = await repository.report();

    expect(metrics.map(({ project }) => project)).toStrictEqual([
      "alpha",
      "beta",
    ]);
  });

  it("runs Python in the real project folder and keeps its paths relative", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({ "alpha/tool.py": "# one two three four\nVALUE = 2\n" });
    const { metrics } = await repository.report();
    const [alpha] = metrics;
    const python = alpha?.after?.targets
      .flatMap((target) => target.metrics)
      .find((metric) => metric.path === "custom.python budget");
    const folder = path.join(realpathSync(repository.root), "alpha");

    expect(python?.instances?.map(({ file }) => file)).toStrictEqual([
      "tool.py",
    ]);
    expect(valueOf(alpha?.before, "python.files")).toBe(1);
    expect(readFileSync(path.join(repository.root, "python.log"), "utf8")).toBe(
      `${folder}\n${folder}\n`,
    );
  });

  it("names the project that fails to load, and measures the rest", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({
      "alpha/src/one.ts": EDITED,
      "beta/codometer.config.json": "{",
      "beta/src/two.ts": "export const two = 22;\n",
    });
    const { failures, metrics } = await repository.report();

    expect(metrics.map(({ project }) => project)).toStrictEqual(["alpha"]);
    expect(failures).toMatchObject([
      { project: "beta", subject: "beta/codometer.config.json" },
    ]);
  });

  it.each([
    { thrown: (text: string): unknown => new Error(text), what: "an error" },
    { thrown: (text: string): unknown => text, what: "a sentence" },
  ])(
    "names the project that fails to measure without naming a temporary folder, then removes them after $what",
    async ({ thrown }) => {
      expect.hasAssertions();

      const repository = await reportedRepository();
      repository.measureInThisProcess();
      const real = repository.measurement.measure.bind(repository.measurement);
      const measured: string[] = [];
      vi.spyOn(repository.measurement, "measure").mockImplementation((args) => {
        measured.push(args.workingDirectory);

        if (args.workingDirectory.endsWith("alpha")) {
          const reason: unknown = thrown(
            `cannot read ${args.workingDirectory}/src/one.ts`,
          );

          throw reason;
        }

        return real(args);
      });
      repository.write({
        "alpha/src/one.ts": EDITED,
        "beta/src/two.ts": "export const two = 22;\n",
      });
      const { failures, metrics } = await repository.report();

      expect(metrics.map(({ project }) => project)).toStrictEqual(["beta"]);
      expect(failures).toStrictEqual([
        {
          project: "alpha",
          reason: "cannot read src/one.ts",
          subject: "alpha/codometer.config.json",
        },
      ]);
      expect(
        measured.filter((directory) => existsSync(directory)),
      ).toStrictEqual([]);
    },
  );

  it.each([new Error("no destination"), "no destination"])(
    "keeps the other projects when preparing one throws %o",
    async (thrown: unknown) => {
      expect.hasAssertions();

      const repository = await reportedRepository();
      repository.measureInThisProcess();
      const real = repository.destinations.resolveDestinations.bind(
        repository.destinations,
      );
      vi.spyOn(
        repository.destinations,
        "resolveDestinations",
      ).mockImplementation((args) => {
        if (args.workingDirectory.endsWith("alpha")) {
          throw thrown;
        }

        return real(args);
      });
      repository.write({
        "alpha/src/one.ts": EDITED,
        "beta/src/two.ts": "export const two = 22;\n",
      });
      const { failures, metrics } = await repository.report();

      expect(metrics.map(({ project }) => project)).toStrictEqual(["beta"]);
      expect(failures).toStrictEqual([
        {
          project: "alpha",
          reason: "no destination",
          subject: "alpha/codometer.config.json",
        },
      ]);
    },
  );

  it("says which ignore file it did not follow", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/codometer.config.json": projectConfiguration([], {
        excludeFrom: [".linked-ignore"],
      }),
      "alpha/rules": "src\n",
    });
    symlinkSync("rules", path.join(repository.root, "alpha/.linked-ignore"));
    const { failures, metrics } = await repository.report();

    expect(metrics.map(({ project }) => project)).toStrictEqual(["alpha"]);
    expect(failures).toStrictEqual([
      {
        project: "alpha",
        reason:
          "is a symbolic link, so it was not followed and nothing it lists was left out.",
        subject: ".linked-ignore",
      },
    ]);
  });

  it("says an unreadable file the branch fixed was so before it", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "beta/src/bad.entities.ts": "class {{{\n",
    });
    repository.write({ "beta/src/bad.entities.ts": "export class Fixed {}\n" });
    const { failures } = await repository.report();

    expect(failures).toStrictEqual([
      {
        project: "beta",
        reason: expect.stringMatching(/^Before the branch: /) as string,
        subject: "beta/src/bad.entities.ts",
      },
    ]);
  });

  it("lists a measurement failure both sides have once, and marks one only the before side has", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.measureInThisProcess();
    const real = repository.measurement.measure.bind(repository.measurement);
    vi.spyOn(repository.measurement, "measure").mockImplementation((args) => {
      const measurement = real(args);
      const isBefore = args.workingDirectory.includes(
        `${path.sep}before${path.sep}`,
      );
      const failed = (subject: string, reason: string): void => {
        measurement.failures.push({ kind: "input", reason, subject });
      };

      // A kept problem can be worded differently on each side.
      failed("kept", isBefore ? "broken on line 1" : "broken on line 2");

      if (isBefore) {
        failed("fixed", "broken");
      }

      return measurement;
    });
    repository.write({ "beta/src/two.ts": "export const two = 22;\n" });
    const { failures } = await repository.report();

    expect(failures).toStrictEqual([
      { project: "beta", reason: "broken on line 2", subject: "kept" },
      {
        project: "beta",
        reason: "Before the branch: broken",
        subject: "fixed",
      },
    ]);
  });

  it("fails only the project whose ignore file cannot be looked at", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      // Too long to be a file name, which is not the same as not found.
      "alpha/codometer.config.json": projectConfiguration([], {
        excludeFrom: ["a".repeat(300)],
      }),
    });
    repository.write({
      "alpha/src/one.ts": EDITED,
      "beta/src/two.ts": "export const two = 22;\n",
    });
    const { failures, metrics } = await repository.report();

    expect(metrics.map(({ project }) => project)).toStrictEqual(["beta"]);
    expect(failures).toStrictEqual([
      {
        project: "alpha",
        reason: expect.stringContaining("ENAMETOOLONG") as string,
        subject: "alpha/codometer.config.json",
      },
    ]);
  });

  it("says when only the side before the branch could not be measured", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.measureInThisProcess();
    const real = repository.measurement.measure.bind(repository.measurement);
    vi.spyOn(repository.measurement, "measure").mockImplementation((args) => {
      if (args.workingDirectory.includes(`${path.sep}before${path.sep}`)) {
        throw new Error("cannot read it");
      }

      return real(args);
    });
    repository.write({ "beta/src/two.ts": "export const two = 22;\n" });
    const { failures, metrics } = await repository.report();

    expect(failures).toStrictEqual([
      {
        project: "beta",
        reason: "Before the branch: cannot read it",
        subject: "beta/codometer.config.json",
      },
    ]);
    expect(metrics.map(({ project }) => project)).toStrictEqual(["beta"]);
    expect(metrics[0]?.before).toBeUndefined();
    expect(valueOf(metrics[0]?.after, "typescript.files")).toBe(1);
  });

  it("measures both sides with a configuration the branch added", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "fresh/project.json": "{}",
      "fresh/src/added.ts": "export const added = 3;\n",
    });
    repository.write({
      "fresh/codometer.config.json": projectConfiguration(),
    });
    const { metrics } = await repository.report();

    expect(metrics.map(({ project }) => project)).toStrictEqual(["fresh"]);
    expect(valueOf(metrics[0]?.before, "typescript.files")).toBe(1);
    expect(valueOf(metrics[0]?.after, "typescript.files")).toBe(1);
  });

  it("leaves a project whose configuration the branch removed to the root", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.remove("alpha/codometer.config.json");
    const { failures, metrics } = await repository.report();

    expect(failures).toStrictEqual([]);
    expect(metrics.map(({ project }) => project)).toStrictEqual(["codebase"]);
  });

  it("puts an unreadable file under the project holding it", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({ "beta/src/bad.entities.ts": "class {{{\n" });
    const { failures } = await repository.report();

    expect(failures).toMatchObject([
      { project: "beta", subject: "beta/src/bad.entities.ts" },
    ]);
  });

  it("reports nothing for a commit compared with itself", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();

    await expect(
      repository.report({ base: "HEAD", head: "HEAD" }),
    ).resolves.toStrictEqual({
      failures: [],
      items: [],
      metrics: [],
      sizes: [],
      unlisted: [],
      unreadTypes: [],
    });
  });

  it("measures a snapshot as it measures a checkout of its commit", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({ "alpha/src/one.ts": EDITED });
    repository.git("commit", "--all", "--message", "edit");
    const { metrics } = await repository.report({ head: "HEAD" });
    repository.measureInThisProcess();
    const checkout = path.join(repository.root, "alpha");
    const measured = repository.reports.build(
      repository.measurement.measure({
        commandDirectory: checkout,
        configuration: await repository.configurations.loadConfiguration({
          configurationPath: path.join(checkout, "codometer.config.json"),
        }),
        outputPaths: ["codometer-report.json"],
        workingDirectory: checkout,
      }),
    );

    expect(metrics[0]?.after).toStrictEqual(measured);
  });

  it("measures the same with a configuration that holds a function, which each side loads itself", async () => {
    expect.hasAssertions();

    const statistics = `custom: [{ label: "Sources", patterns: ["src/*.ts"] }, { label: "Exports", symbols: { kinds: ["variable"], modifiers: ["export"] } }]`;
    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/codometer.config.mjs": `export default { format: "markdown", ${statistics}, outputs: [{ type: "markdown", write: () => {} }] };\n`,
      "codometer.config.json": topConfiguration({
        changes: {
          projects: {
            configuration: "codometer.config.mjs",
            marker: "**/project.json",
          },
          types: [],
        },
      }),
    });
    repository.write({ "alpha/src/one.ts": EDITED });
    const { failures, metrics } = await repository.report();
    const [alpha] = metrics;

    expect(failures).toStrictEqual([]);
    expect(valueOf(alpha?.after, "custom.Sources")).toBe(1);
    expect(valueOf(alpha?.after, "custom.Exports")).toBe(1);
    expect(valueOf(alpha?.before, "custom.Exports")).toBe(1);
  });

  it("reports the failure alone when only the after side cannot be measured", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.measureInThisProcess();
    const real = repository.measurement.measure.bind(repository.measurement);
    vi.spyOn(repository.measurement, "measure").mockImplementation((args) => {
      if (args.workingDirectory.includes(`${path.sep}after${path.sep}`)) {
        throw new Error("cannot read it");
      }

      return real(args);
    });
    repository.write({ "beta/src/two.ts": "export const two = 22;\n" });
    const { failures, metrics } = await repository.report();

    expect(failures).toStrictEqual([
      {
        project: "beta",
        reason: "cannot read it",
        subject: "beta/codometer.config.json",
      },
    ]);
    expect(metrics).toStrictEqual([]);
  });

  it("refuses a configuration that declares no changes", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      "codometer.config.json": JSON.stringify({ format: "markdown" }),
    });

    await expect(repository.report()).rejects.toThrow(MissingChangesError);
  });

  it("hands back the change types beside the report", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "codometer.config.json": topConfiguration(),
    });

    await expect(repository.compare()).resolves.toMatchObject({
      types: [{ label: "module" }, { label: "entity" }],
    });
  });

  it("lists what was changed, and leaves uncommitted work out of a named head", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "codometer.config.json": topConfiguration(),
    });
    repository.write({ "alpha/new.module.ts": "export const a = 1;\n" });

    await expect(repository.report({ head: "HEAD" })).resolves.toStrictEqual({
      failures: [],
      items: [],
      metrics: [],
      sizes: [],
      unlisted: [],
      unreadTypes: [],
    });
    await expect(repository.report()).resolves.toMatchObject({
      items: [{ change: "created", project: "alpha", type: "module" }],
    });
  });

  it("fails a project whose configuration only the compared commit holds", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({
      "delta/codometer.config.json": projectConfiguration(),
      "delta/project.json": "{}",
      "delta/src/three.ts": "export const three = 3;\n",
    });
    repository.git("add", "--all");
    repository.git("commit", "--message", "delta");
    repository.git("switch", "main");
    const { failures, metrics } = await repository.report({ head: "branch" });

    expect(failures).toStrictEqual([
      {
        project: "delta",
        reason: NOT_CHECKED_OUT,
        subject: "delta/codometer.config.json",
      },
    ]);
    expect(metrics).toStrictEqual([]);
  });

  it("names a broken project configuration without the checkout's path", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({
      "alpha/codometer.config.json": "{",
      "alpha/src/one.ts": "export const one = 11;\n",
    });
    const { failures } = await repository.report();

    expect(failures).toMatchObject([
      { project: "alpha", subject: "alpha/codometer.config.json" },
    ]);
    expect(failures[0]?.reason).toContain("alpha/codometer.config.json");
    expect(JSON.stringify(failures)).not.toContain(
      realpathSync(repository.root),
    );
  });

  it("fails a project whose configuration a sparse checkout left out", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.git(
      "sparse-checkout",
      "set",
      "--no-cone",
      "/*",
      "!/alpha/codometer.config.json",
    );
    repository.write({ "alpha/src/one.ts": "export const one = 11;\n" });
    const { failures } = await repository.report();

    expect(failures).toStrictEqual([
      {
        project: "alpha",
        reason: NOT_CHECKED_OUT,
        subject: "alpha/codometer.config.json",
      },
    ]);
  });
});
