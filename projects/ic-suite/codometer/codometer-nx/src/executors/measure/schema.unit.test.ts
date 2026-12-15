import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import measureExecutor from "./executor";

import type { MeasureExecutorContext } from "./executor.types";

/** The parts of the executor schema this test reads. */
interface ExecutorSchema {
  readonly additionalProperties: boolean;
  readonly properties: Readonly<Record<string, { readonly type: string }>>;
  readonly required: readonly string[];
}

describe("the measure executor's schema", () => {
  const schema = JSON.parse(
    readFileSync(path.join(import.meta.dirname, "schema.json"), "utf8"),
  ) as ExecutorSchema;

  it("still declares the removed command, so Nx hands it to the refusal", async () => {
    expect.hasAssertions();

    // Undeclared, `additionalProperties: false` would fail it with Nx's own message.
    expect(schema.additionalProperties).toBe(false);
    expect(schema.properties["command"]?.type).toBe("string");
    expect(schema.required).not.toContain("command");

    const options = { command: "codometer", config: "c.ts" };
    const context: MeasureExecutorContext = {
      projectName: "a",
      projectsConfigurations: { projects: { a: { root: "a" } } },
      root: "/w",
    };

    await expect(measureExecutor(options, context)).rejects.toThrow(
      'The "command" option was removed in 0.1.0: @codometer/nx now runs codometer in-process.',
    );
  });
});
