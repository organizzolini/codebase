import { describe, expect, it } from "vitest";

import {
  PROCESSES,
  projectConfiguration,
  reportedRepository,
  topConfiguration,
} from "../../../../../testing/change-report";

import type { ReportedRepository } from "../../../../../testing/change-report";

/** A saved report of one bundle, breaching its limit from 100 bytes. */
const report = (bytes: number): string =>
  JSON.stringify({
    failures: [],
    targets: [
      {
        empty: false,
        files: 1,
        metrics: [
          {
            limits: [
              {
                breached: bytes > 100,
                label: null,
                severity: "fail",
                value: 100,
              },
            ],
            name: "bundle.size",
            unit: "bytes",
            value: bytes,
          },
        ],
        name: "bundle",
      },
    ],
  });

/** A configuration that writes its report to `path`. */
const writing = (path: string): string =>
  projectConfiguration([], { outputs: [{ path, type: "json" }] });

/** What the branch reports of `alpha`, or of what it became. */
async function reported(
  repository: ReportedRepository,
  configurationPath = "codometer.config.json",
): Promise<{
  failures: { reason: string; subject: string }[];
  sizes: [string, number | undefined, number | undefined][];
}> {
  const { failures, sizes } = await repository.report({
    baselineDirectory: "baseline",
    configurationPath,
  });

  return {
    failures: failures.map(({ reason, subject }) => ({ reason, subject })),
    sizes: sizes.map(({ after, before, project }) => [
      project,
      after?.targets[0]?.metrics[0]?.value,
      before?.targets[0]?.metrics[0]?.value,
    ]),
  };
}

/** Two projects whose `main` was built, and left `sizes.json` in each. */
async function saved(
  files: Record<string, string> = {},
): Promise<ReportedRepository> {
  const repository = await reportedRepository({
    ".gitignore": "sizes.json\nnew.json\nbaseline/\n",
    "alpha/codometer.config.json": writing("sizes.json"),
    "alpha/project.json": "{}",
    "alpha/src/one.ts": "export const one = 1;\nexport const other = 1;\n",
    "beta/codometer.config.json": writing("sizes.json"),
    "beta/project.json": "{}",
    "codometer.config.json": topConfiguration(),
    ...files,
  });
  repository.write({
    "baseline/alpha/sizes.json": report(50),
    "baseline/beta/sizes.json": report(50),
  });

  return repository;
}

describe("a baseline report the branch keeps elsewhere", PROCESSES, () => {
  it("is compared with the one built under a new name", async () => {
    expect.hasAssertions();

    const repository = await saved();
    repository.write({
      "alpha/codometer.config.json": writing("new.json"),
      "alpha/new.json": report(200),
    });

    await expect(reported(repository)).resolves.toStrictEqual({
      failures: [],
      sizes: [["alpha", 200, 50]],
    });
  });

  it("is named where nobody built the project under its new name", async () => {
    expect.hasAssertions();

    const repository = await saved();
    repository.write({ "alpha/codometer.config.json": writing("new.json") });

    await expect(reported(repository)).resolves.toStrictEqual({
      failures: [
        {
          reason:
            "is missing though the baseline has it in alpha/sizes.json, so the project's bundle sizes are not shown. Build and measure the project first.",
          subject: "alpha/new.json",
        },
      ],
      sizes: [],
    });
  });

  it.each<[string, (repository: ReportedRepository) => void]>([
    [
      "deleted",
      (repository): void => {
        repository.remove("alpha/codometer.config.json");
      },
    ],
    [
      "reduced to a format",
      (repository): void => {
        repository.write({
          "alpha/codometer.config.json": '{ "format": "json" }',
        });
      },
    ],
  ])(
    "is named where the configuration naming it was %s",
    async (_change, edit) => {
      expect.hasAssertions();

      const repository = await saved();
      edit(repository);

      await expect(reported(repository)).resolves.toStrictEqual({
        failures: [
          {
            reason:
              "holds the project's bundle sizes in the baseline, but no configuration of the project names a JSON report now, so they are not shown.",
            subject: "alpha/sizes.json",
          },
        ],
        sizes: [],
      });
    },
  );

  it("is found where the project was before it moved", async () => {
    expect.hasAssertions();

    const repository = await saved();
    repository.git("mv", "alpha", "moved");
    repository.write({ "moved/sizes.json": report(200) });

    await expect(reported(repository)).resolves.toStrictEqual({
      failures: [],
      sizes: [["moved", 200, 50]],
    });
  });

  it("is found where a shared file named it, and where every project's configuration had another name", async () => {
    expect.hasAssertions();

    const shared = (name: string): string =>
      `export default { format: "json", outputs: [{ path: "${name}", type: "json" }] };`;
    const top = (configuration: string): string =>
      topConfiguration().replaceAll("codometer.config.json", configuration);
    const repository = await saved({
      "alpha/codometer.config.json": "{}",
      "alpha/old.config.mjs": 'export { default } from "../shared.mjs";',
      "codometer.config.json": top("old.config.mjs"),
      "shared.mjs": shared("sizes.json"),
    });
    repository.write({
      "alpha/new.json": report(200),
      "shared.mjs": shared("new.json"),
    });

    await expect(reported(repository)).resolves.toStrictEqual({
      failures: [],
      sizes: [["alpha", 200, 50]],
    });

    repository.git("mv", "alpha/old.config.mjs", "alpha/now.config.mjs");
    repository.write({ "codometer.config.json": top("now.config.mjs") });

    await expect(reported(repository)).resolves.toStrictEqual({
      failures: [],
      sizes: [["alpha", 200, 50]],
    });
  });

  /** A repository whose every configuration and report the branch renames. */
  async function renamed(): Promise<ReportedRepository> {
    const repository = await saved({
      "alpha/codometer.config.json": "{}",
      "alpha/old.config.json": writing("sizes.json"),
      "codometer.config.json": topConfiguration().replaceAll(
        "codometer.config.json",
        "old.config.json",
      ),
    });
    repository.remove("alpha/old.config.json");
    repository.write({
      "alpha/new.json": report(200),
      "alpha/now.config.json": writing("new.json"),
    });

    return repository;
  }

  it("is found where the top configuration was renamed too", async () => {
    expect.hasAssertions();

    const repository = await renamed();
    repository.git("mv", "codometer.config.json", "top.config.json");
    repository.write({
      "top.config.json": topConfiguration().replaceAll(
        "codometer.config.json",
        "now.config.json",
      ),
    });

    await expect(
      reported(repository, "top.config.json"),
    ).resolves.toStrictEqual({
      failures: [],
      sizes: [["alpha", 200, 50]],
    });
  });

  /** What the branch says of a top configuration naming no other. */
  const unknown = (subject: string, state: string): object => ({
    failures: [
      {
        reason: `Before the branch: ${state}, so each project's configuration was looked for by the name it has now, \`now.config.json\`. Bundle sizes that one of another name led to are not compared.`,
        subject,
      },
    ],
    sizes: [],
  });

  /** Projects the branch touches, with a configuration on neither side. */
  const unconfigured = Object.fromEntries(
    Array.from({ length: 40 }, (_each, index) => [
      `plain-${index}/project.json`,
      "{}",
    ]),
  );

  it.each<[string, string, string, string]>([
    [
      "has a name git pairs with none",
      topConfiguration(),
      "top.config.json",
      "git had no file of this name, nor one it was renamed from",
    ],
    [
      "could not be loaded",
      "7",
      "codometer.config.json",
      "could not be loaded",
    ],
    [
      "declared no changes",
      '{ "format": "json" }',
      "codometer.config.json",
      "declared no `changes`",
    ],
  ])(
    "is said to be unknown once where the top configuration %s",
    async (_case, before, name, state) => {
      expect.hasAssertions();

      const repository = await saved({
        ...unconfigured,
        "alpha/codometer.config.json": "{}",
        "alpha/old.config.json": writing("sizes.json"),
        "codometer.config.json": before,
      });
      repository.remove("codometer.config.json");
      repository.remove("alpha/old.config.json");
      repository.write({
        ...Object.fromEntries(
          Object.keys(unconfigured).map((file) => [file, "{ }"]),
        ),
        "alpha/new.json": report(50),
        "alpha/now.config.json": writing("new.json"),
        // Too unlike the old one for git to pair them.
        [name]: `${"\n".repeat(4000)}${topConfiguration().replaceAll("codometer.config.json", "now.config.json")}`,
      });

      await expect(reported(repository, name)).resolves.toStrictEqual(
        unknown(name, state),
      );
    },
  );

  it("is said to be unknown though measuring failed for a reason of its own", async () => {
    expect.hasAssertions();

    const repository = await renamed();
    repository.write({ "codometer.config.json": "7" });
    repository.git("commit", "--all", "--message", "break the top one");
    repository.git("branch", "--force", "main");
    repository.write({
      "codometer.config.json": topConfiguration({
        excludeFrom: ["\0"],
      }).replaceAll('"codometer.config.json"', '"now.config.json"'),
      "script.ts": "export const script = 1;\n",
    });
    const { failures } = await reported(repository);

    expect(failures.map(({ subject }) => subject)).toStrictEqual([
      "codometer.config.json",
      "codometer.config.json",
    ]);
    expect(failures.map(({ reason }) => reason)).toContainEqual(
      expect.stringContaining("Before the branch: could not be loaded, so"),
    );
  });

  it("is compared, and nothing said, where only the configurations' names are unknown", async () => {
    expect.hasAssertions();

    const repository = await saved({
      "alpha/codometer.config.json": "{}",
      "alpha/old.config.json": writing("sizes.json"),
      "codometer.config.json": '{ "format": "json" }',
    });
    repository.git("mv", "alpha/old.config.json", "alpha/now.config.json");
    repository.write({
      "alpha/sizes.json": report(200),
      "codometer.config.json": topConfiguration().replaceAll(
        "codometer.config.json",
        "now.config.json",
      ),
    });

    await expect(reported(repository)).resolves.toStrictEqual({
      failures: [],
      sizes: [["alpha", 200, 50]],
    });
  });

  it("is said to be unknown where the configuration before cannot be loaded", async () => {
    expect.hasAssertions();

    const repository = await saved({ "alpha/codometer.config.json": "7" });
    repository.write({
      "alpha/codometer.config.json": writing("new.json"),
      "alpha/new.json": report(50),
    });
    const { failures, sizes } = await reported(repository);

    expect(sizes).toStrictEqual([]);
    expect(failures).toStrictEqual([
      {
        reason:
          "Before the branch: could not be loaded, so the baseline's bundle sizes were not found and are not compared.",
        subject: "alpha/codometer.config.json",
      },
    ]);
  });
});
