import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FlagResolutionService } from "./flag-resolution.service";

import type { RunMode } from "@codependix/interface";

describe(FlagResolutionService, () => {
  let service: FlagResolutionService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(FlagResolutionService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FlagResolutionService);

    expect(instance).toBeInstanceOf(FlagResolutionService);
  });

  it("reads one check name", () => {
    const { errors, mode } = service.selectMode({ check: "boundaries" });

    expect(errors).toStrictEqual([]);
    expect(mode).toStrictEqual({
      checksBoundaries: true,
      checksReports: false,
      writes: false,
    });
  });

  it("reads a comma-separated set, ignoring surrounding space", () => {
    const { mode } = service.selectMode({
      check: " boundaries , reports ",
    });

    expect(mode.checksBoundaries).toBe(true);
    expect(mode.checksReports).toBe(true);
  });

  it("refuses a --check carrying no value", () => {
    const { errors } = service.selectMode({ check: true });

    expect(errors).toStrictEqual([
      '--check needs a value. It takes a comma-separated set drawn from "boundaries" and "reports", as in "--check boundaries,reports".',
    ]);
  });

  it("refuses a --check whose value is only separators", () => {
    const { errors } = service.selectMode({ check: " , " });

    expect(errors).toHaveLength(1);
  });

  it("refuses a name it does not know, and names the ones it does", () => {
    const { errors } = service.selectMode({ check: "limits" });

    expect(errors).toStrictEqual([
      '--check does not accept "limits". It takes a comma-separated set drawn from "boundaries" and "reports", as in "--check boundaries,reports".',
    ]);
  });

  it("collects every mistake on one command line before reporting any", () => {
    const { errors } = service.selectMode({ check: "limits,depth" });

    expect(errors).toHaveLength(2);
  });

  it("refuses --write together with --check reports", () => {
    const { errors } = service.selectMode({
      check: "reports",
      write: true,
    });

    expect(errors).toStrictEqual([
      "--write cannot be combined with --check reports: an export cannot be stale in the run that just wrote it. Drop one of them, or run --write and --check reports separately.",
    ]);
  });

  it("allows --write together with --check boundaries", () => {
    const { errors, mode } = service.selectMode({
      check: "boundaries",
      write: true,
    });

    expect(errors).toStrictEqual([]);
    expect(mode).toStrictEqual({
      checksBoundaries: true,
      checksReports: false,
      writes: true,
    });
  });

  it("checks boundaries alone when the command line names no mode", () => {
    const { errors, mode } = service.selectMode({});

    expect(errors).toStrictEqual([]);
    expect(mode).toStrictEqual({
      checksBoundaries: true,
      checksReports: false,
      writes: false,
    });
  });

  it("writes without judging when --write stands alone", () => {
    const { mode } = service.selectMode({ write: true });

    expect(mode).toStrictEqual({
      checksBoundaries: false,
      checksReports: false,
      writes: true,
    });
  });

  it.each([
    [{ checksBoundaries: true }, false],
    [{ checksReports: true }, true],
    [{ writes: true }, true],
  ])("decides from %o whether the run touches files", (overrides, expected) => {
    const mode: RunMode = {
      checksBoundaries: false,
      checksReports: false,
      writes: false,
      ...overrides,
    };

    expect(service.touchesFiles(mode)).toBe(expected);
  });
});
