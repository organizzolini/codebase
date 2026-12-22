import { describe, expect, it, vi } from "vitest";

import { EnumerransCliModule } from "./enumerrans-cli.module";

import type * as NestCoreModule from "@nestjs/core";

const { mockRepl } = vi.hoisted(() => ({
  mockRepl: vi
    .fn<(...args: unknown[]) => Promise<void>>()
    .mockResolvedValue(undefined),
}));

vi.mock("@nestjs/core", async (importOriginal) => {
  const actual = await importOriginal<typeof NestCoreModule>();
  return { ...actual, repl: mockRepl };
});

describe("repl", () => {
  it("starts a REPL over the enumerrans root module", async () => {
    await import("./enumerrans-cli.repl");

    await vi.waitFor(() => {
      expect(mockRepl.mock.calls[0]?.[0]).toBe(EnumerransCliModule);
    });
  });
});
