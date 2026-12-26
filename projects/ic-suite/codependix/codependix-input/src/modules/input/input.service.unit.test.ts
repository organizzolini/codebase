import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { InputService } from "./input.service";

describe(InputService, () => {
  let service: InputService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(InputService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(InputService);

    expect(instance).toBeInstanceOf(InputService);
  });

  // 📋 Comma-delimited option

  it("splits a comma-delimited option, trimming each entry", () => {
    expect(service.parseCommaDelimitedOption("alpha, beta")).toStrictEqual([
      "alpha",
      "beta",
    ]);
  });

  it("drops blank entries from a comma-delimited option", () => {
    expect(service.parseCommaDelimitedOption("alpha,,beta,")).toStrictEqual([
      "alpha",
      "beta",
    ]);
  });

  it("reads an absent comma-delimited option as an empty list", () => {
    expect(service.parseCommaDelimitedOption(undefined)).toStrictEqual([]);
  });

  // 🚩 Flag option

  it("reads a valueless boolean flag as present", () => {
    expect(service.parseFlagOption(undefined)).toBe(true);
  });

  it("passes an explicit boolean flag value through", () => {
    expect(service.parseFlagOption(false)).toBe(false);
  });

  // 🔡 Optional option

  it("passes a non-blank optional option through trimmed", () => {
    expect(service.parseOptionalOption("  codependix.config.ts  ")).toBe(
      "codependix.config.ts",
    );
  });

  it("reads a blank optional option as absent", () => {
    expect(service.parseOptionalOption("   ")).toBeUndefined();
  });

  it("reads an absent optional option as absent", () => {
    expect(service.parseOptionalOption(undefined)).toBeUndefined();
  });

  // 📂 Path option

  it("passes a given path option through trimmed", () => {
    expect(service.parsePathOption("  packages/logging  ")).toBe(
      "packages/logging",
    );
  });

  it("falls back to the working directory for an absent path option", () => {
    expect(service.parsePathOption(undefined)).toBe(process.cwd());
  });

  it("falls back to the working directory for a blank path option", () => {
    expect(service.parsePathOption("   ")).toBe(process.cwd());
  });
});
