import fs from "node:fs";
import path from "node:path";

import {
  findGuideGaps,
  listExampleNames,
  removeStagedExample,
} from "@codebase/testing/end-to-end";

import {
  examplesDirectory,
  packageDirectory,
  runCoinagerie,
  stageExample,
} from "./coinagerie.js";
import {
  CHECK_FAILURE_EXIT_CODES,
  CONFIGURATION_FAILURE_EXIT_CODES,
  EXAMPLE_RUNS,
} from "./runs.js";

import type { ExampleRun } from "./runs.js";

/**
 * Runs every example this package ships, the way its own guide says to.
 *
 * A smoke gate rather than a semantic one: the exit code each guide promises,
 * and nothing about the glossaries, which `examples.integration.test.ts`
 * asserts in the prose that explains them.
 *
 * It also holds the checks that keep the guides complete rather than correct:
 * every example must carry a `README.md` linked from the package guide, must
 * hold a `project/` folder, and must have at least one documented run, and
 * every `check-failures` and `configuration-failures` configuration must be
 * named in `runs.ts`. Each fails on an example added without documenting it,
 * which is the drift no assertion about output would ever notice.
 */

// 🔍 Discovery

/** The problems with how one example is documented, empty when it is sound. */
function findDocumentationGaps(
  exampleName: string,
  packageGuide: string,
): string[] {
  const exampleDirectory = path.join(examplesDirectory, exampleName);

  return [
    ...findGuideGaps(exampleName, { examplesDirectory, packageGuide }),
    fs.existsSync(path.join(exampleDirectory, "project"))
      ? ""
      : `${exampleName} has no project/ folder`,
    EXAMPLE_RUNS.some((documented) => documented.example === exampleName)
      ? ""
      : `${exampleName} has no run in testing/runs.ts`,
  ].filter((problem) => problem !== "");
}

/** The problems with a failure example, empty when it matches the disk. */
function findFailureGaps(
  exampleName: string,
  label: string,
  exitCodes: Record<string, number>,
): string[] {
  const onDisk = readFailureNames(exampleName);
  const named = Object.keys(exitCodes).toSorted();

  return [
    ...onDisk
      .filter((name) => !named.includes(name))
      .map(
        (name) => `${exampleName}/${name}.config.ts has no expected exit code`,
      ),
    ...named
      .filter((name) => !onDisk.includes(name))
      .map((name) => `${label} names ${name}, which does not exist`),
  ];
}

// 🏃 Running

/** The configuration names on disk for a failure example. */
function readFailureNames(exampleName: string): string[] {
  return fs
    .readdirSync(path.join(examplesDirectory, exampleName, "project"))
    .filter((entry) => entry.endsWith(".config.ts"))
    .map((entry) => entry.replace(".config.ts", ""))
    .toSorted();
}

/** One documented run, gated on the exit code its guide promises. */
async function runDocumented(documented: ExampleRun): Promise<boolean> {
  const label = `${documented.example}: coinagerie ${documented.args.join(" ")}`;
  const root = stageExample(documented.example, documented.extraFiles);

  try {
    const run = await runCoinagerie(root, documented.args);

    if (run.exitCode === documented.exitCode) {
      console.info(`   ✅ ${label} exited ${run.exitCode}`);
      return true;
    }

    console.error(
      `   ❌ ${label} exited ${run.exitCode}, its guide says ${documented.exitCode}`,
    );
    console.error(run.standardError.trim());
    return false;
  } finally {
    removeStagedExample(root);
  }
}

// 🚀 Entry point

const packageGuide = fs.readFileSync(
  path.join(packageDirectory, "README.md"),
  "utf8",
);
const gaps = [
  ...listExampleNames(examplesDirectory).flatMap((exampleName) =>
    findDocumentationGaps(exampleName, packageGuide),
  ),
  ...findFailureGaps(
    "check-failures",
    "CHECK_FAILURE_EXIT_CODES",
    CHECK_FAILURE_EXIT_CODES,
  ),
  ...findFailureGaps(
    "configuration-failures",
    "CONFIGURATION_FAILURE_EXIT_CODES",
    CONFIGURATION_FAILURE_EXIT_CODES,
  ),
];

for (const gap of gaps) {
  console.error(`❌ ${gap}`);
}

console.info(`🪙 Running ${EXAMPLE_RUNS.length} documented coinagerie runs.\n`);

let failed = gaps.length;

for (const documented of EXAMPLE_RUNS) {
  if (!(await runDocumented(documented))) {
    failed += 1;
  }
}

if (failed === 0) {
  console.info("\n✅ Every example ran as its guide says.");
} else {
  console.error(`\n❌ ${failed} example(s) did not match their guides.`);
}

process.exitCode = failed === 0 ? 0 : 1;
