import { Test } from "@nestjs/testing";
import { describe, expect, it } from "vitest";

import { countApplicationContexts } from "./application-contexts.utilities";

import type { INestApplicationContext } from "@nestjs/common";

/** A stand-in for `NestFactory`, whose contexts hold no providers. */
function buildFactory(): {
  createApplicationContext: (name: string) => Promise<INestApplicationContext>;
} {
  return {
    createApplicationContext: async (name) => {
      if (name === "broken") {
        throw new Error("no such module");
      }

      return await Test.createTestingModule({}).compile();
    },
  };
}

describe(countApplicationContexts, () => {
  it("counts each context booted and each closed", async () => {
    const factory = buildFactory();
    const contexts = countApplicationContexts(factory);

    const first = await factory.createApplicationContext("first");
    await factory.createApplicationContext("second");
    await first.close();

    expect(contexts.opened()).toBe(2);
    expect(contexts.closed()).toBe(1);
  });

  it("counts no context for a boot that fails", async () => {
    const factory = buildFactory();
    const contexts = countApplicationContexts(factory);

    await expect(factory.createApplicationContext("broken")).rejects.toThrow(
      "no such module",
    );
    expect(contexts.opened()).toBe(0);
  });
});
