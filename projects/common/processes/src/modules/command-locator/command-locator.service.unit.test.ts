import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import {
  createTemporaryDirectory,
  overrideEnvironment,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../testing/mocks";

import { CommandLocatorService } from "./command-locator.service";

/** Points `PATH` at one fresh directory for the rest of the test. */
function useBinDirectory(): string {
  const directory = createTemporaryDirectory("bin", TEMPORARY_ROOT);

  overrideEnvironment({ PATH: directory });

  return directory;
}

describe(CommandLocatorService, () => {
  let service: CommandLocatorService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(CommandLocatorService));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CommandLocatorService);

    expect(instance).toBeInstanceOf(CommandLocatorService);
  });

  describe("locate", () => {
    it("returns the path of an executable found on PATH", () => {
      expect.hasAssertions();

      const directory = useBinDirectory();
      const file = path.join(directory, "tool");

      fs.writeFileSync(file, "");
      fs.chmodSync(file, 0o755);

      expect(service.locate("tool")).toBe(file);
    });

    it("returns undefined when no directory on PATH holds the command", () => {
      expect.hasAssertions();

      useBinDirectory();

      expect(service.locate("processes-missing-executable")).toBeUndefined();
    });

    it("finds nothing when PATH is unset", () => {
      expect.hasAssertions();

      overrideEnvironment({ PATH: undefined });

      expect(service.locate("node")).toBeUndefined();
    });

    it("skips a file of the same name that is not executable", () => {
      expect.hasAssertions();

      const directory = useBinDirectory();

      fs.writeFileSync(path.join(directory, "tool"), "");
      fs.chmodSync(path.join(directory, "tool"), 0o644);

      expect(service.locate("tool")).toBeUndefined();
    });

    it("skips a directory of the same name", () => {
      expect.hasAssertions();

      const directory = useBinDirectory();

      fs.mkdirSync(path.join(directory, "tool"));

      expect(service.locate("tool")).toBeUndefined();
    });
  });

  describe("platform", () => {
    it("reports the operating system this process runs on", () => {
      expect.hasAssertions();

      expect(service.platform()).toBe(process.platform);
    });
  });
});
