import { describe, expect, it, vi } from "vitest";

import { EnumeruntCliModule } from "./enumerunt-cli.module";

import type * as NestCommanderModule from "nest-commander";

const { mockCommandFactoryRun } = vi.hoisted(() => ({
  mockCommandFactoryRun: vi
    .fn<(...args: unknown[]) => Promise<void>>()
    .mockResolvedValue(undefined),
}));

vi.mock("nest-commander", async (importOriginal) => {
  const actual = await importOriginal<typeof NestCommanderModule>();
  return { ...actual, CommandFactory: { run: mockCommandFactoryRun } };
});

describe("main", () => {
  it("runs the enumerunt command line with its root module", async () => {
    await import("./enumerunt-cli.main");

    await vi.waitFor(() => {
      expect(mockCommandFactoryRun.mock.calls[0]?.[0]).toBe(EnumeruntCliModule);
    });
  });
});
