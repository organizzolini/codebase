import "reflect-metadata";
import { describe, expect, it, vi } from "vitest";

import { EnumerransCliModule } from "./enumerrans-cli.module";
import { IngestModule } from "./modules/ingest/ingest.module";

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

describe("enumerrans-cli", () => {
  describe("main", () => {
    it("runs the enumerrans command line with its root module", async () => {
      await import("./enumerrans-cli.main");

      await vi.waitFor(() => {
        expect(mockCommandFactoryRun.mock.calls[0]?.[0]).toBe(
          EnumerransCliModule,
        );
      });
    });
  });

  describe(EnumerransCliModule, () => {
    it("imports the ingest module", () => {
      expect(Reflect.getMetadata("imports", EnumerransCliModule)).toContain(
        IngestModule,
      );
    });
  });
});
