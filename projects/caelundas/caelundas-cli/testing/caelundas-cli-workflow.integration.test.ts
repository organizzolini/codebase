import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../..");

/** The Environment section of `.env.default`, up to the next blank line, by name. */
function readEnvironmentSection(): Record<string, string> {
  const text = readFileSync(
    path.join(import.meta.dirname, "../configuration/.env.default"),
    "utf8",
  );
  const section = /^# 🌱 Environment\n(?<lines>(?:.+\n)+)/mu.exec(text)?.groups;

  return Object.fromEntries(
    [
      ...(section?.["lines"] ?? "").matchAll(
        /^(?<name>\w+)="(?<value>.*)"$/gmu,
      ),
    ].map(({ groups }) => [
      (groups?.["name"] ?? "").toLowerCase().replaceAll("_", "-"),
      groups?.["value"] ?? "",
    ]),
  );
}

describe("caelundas-cli workflow", () => {
  const workflow = parse(
    readFileSync(
      path.join(WORKSPACE_ROOT, ".github/workflows/caelundas-cli.yml"),
      "utf8",
    ),
  ) as {
    on: {
      workflow_dispatch: {
        inputs: Record<
          string,
          { default: string; description: string; options?: string[] }
        >;
      };
    };
  };
  const { command, environment, ...settings } =
    workflow.on.workflow_dispatch.inputs;

  it("runs either ingestion against either database, staging unless told", () => {
    expect(command?.options).toStrictEqual(["caelundas", "skyfield"]);
    expect(environment?.default).toBe("staging");
    expect(environment?.options).toStrictEqual(["staging", "production"]);
  });

  it("takes the settings of .env.default's Environment section, with its values", () => {
    const section = readEnvironmentSection();

    expect(Object.keys(section)).not.toStrictEqual([]);
    expect(
      Object.fromEntries(
        Object.entries(settings).map(([name, input]) => [name, input.default]),
      ),
    ).toStrictEqual(section);
  });
});
