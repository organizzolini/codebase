import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CallableReportService } from "../src/modules/callable-report/callable-report.service";

import type { BreadthCommand } from "../src/modules/breadth/breadth.command";
import type { CallableReportCommand } from "../src/modules/callable-report/callable-report.types";
import type { DepthCommand } from "../src/modules/depth/depth.command";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { Type } from "@nestjs/common";
import type { Mocked } from "vitest";

/**
 * Checks the flags and the hand-off that the `breadth` and `depth` commands share.
 */
export function describeCallableReportCommand(
  name: CallableReportCommand,
  commandClass: Type<BreadthCommand | DepthCommand>,
  options: TestingModuleOptions,
): void {
  describe("callable report command", () => {
    let callableReportService: Mocked<CallableReportService>;
    let command: BreadthCommand | DepthCommand;

    beforeAll(async () => {
      const { instance, mock } = await buildTestingModule(
        commandClass,
        options,
      );

      callableReportService = mock(CallableReportService);
      command = instance;
    });

    // 🎛️ Option parsing

    it("delegates option parsing to the shared parsing service", () => {
      expect(command.parseAddresses("a.ts#A.b, b.ts#B.c")).toStrictEqual([
        "a.ts#A.b",
        "b.ts#B.c",
      ]);
      expect(command.parseFormat("json")).toBe("json");
      expect(command.parseDirectories("alpha,beta")).toStrictEqual([
        "alpha",
        "beta",
      ]);
      expect(command.parseConfig("callidescope.config.ts")).toBe(
        "callidescope.config.ts",
      );
    });

    it.each([
      "parseEntryPointAddresses",
      "parseEntryPointDecorators",
      "parseExclude",
      "parseExcludeCallees",
    ] as const)("splits %s on commas", (method) => {
      expect(command[method]("alpha, beta")).toStrictEqual(["alpha", "beta"]);
    });

    it.each([
      ["parseIncludeExports", "false"],
      ["parseIncludeOrphans", "false"],
      ["parseIncludeTests", "true"],
    ] as const)("passes %s through unchanged", (method, value) => {
      expect(command[method](value)).toBe(value);
    });

    // 🏃 Running

    // A positional argument is no longer read at all, so one passed out of
    // habit must not quietly stand in for the flag.
    it("hands its options to the shared report, ignoring a positional argument", async () => {
      const commandOptions = { config: "callidescope.config.ts" };

      await command.run(["a.ts#Foo.bar"], commandOptions);

      expect(callableReportService.print).toHaveBeenCalledExactlyOnceWith({
        command: name,
        options: commandOptions,
      });
    });
  });
}
