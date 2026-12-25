import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { z } from "zod";

import { environmentWithoutGit } from "./mocks";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../..");

/** The target whose `write` publishes reports, which no branch may. */
const PUBLISHING_TARGET = "callidescope-measure";

const targetSchema = z.looseObject({
  configurations: z.record(z.string(), z.unknown()).optional(),
  dependsOn: z
    .array(
      z.union([z.string(), z.looseObject({ target: z.string().optional() })]),
    )
    .optional(),
});

const targetsSchema = z.record(
  z.string(),
  z.union([targetSchema, z.array(targetSchema)]),
);

/** Every declared target with a `write` configuration that runs the publishing one first. */
function listPublishingAggregators(file: string, key: string): string[] {
  return Object.entries(readTargets(file, key)).flatMap(([name, declared]) =>
    [declared]
      .flat()
      .filter(
        ({ configurations, dependsOn = [] }) =>
          configurations?.["write"] !== undefined &&
          dependsOn.some((dependency) =>
            (typeof dependency === "string"
              ? dependency
              : (dependency.target ?? "")
            ).endsWith(PUBLISHING_TARGET),
          ),
      )
      .map(() => `${file}: ${name}`),
  );
}

/** The targets a file declares, under the key holding them. */
function readTargets(file: string, key: string): z.infer<typeof targetsSchema> {
  const manifest = z
    .record(z.string(), z.unknown())
    .parse(JSON.parse(readFileSync(path.join(WORKSPACE_ROOT, file), "utf8")));

  return targetsSchema.parse(manifest[key] ?? {});
}

describe("aggregators with a write configuration", () => {
  it("never run a publishing target, which would be handed write", () => {
    const manifests = execFileSync(
      "git",
      ["ls-files", "project.json", "**/project.json"],
      {
        cwd: WORKSPACE_ROOT,
        encoding: "utf8",
        env: environmentWithoutGit(),
      },
    )
      .split("\n")
      .filter(Boolean);

    expect(manifests).toContain("configuration/project.json");
    expect([
      ...listPublishingAggregators("nx.json", "targetDefaults"),
      ...manifests.flatMap((file) =>
        listPublishingAggregators(file, "targets"),
      ),
    ]).toStrictEqual([]);
  });
});
