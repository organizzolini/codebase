import { AddressLookupService } from "@callidescope/core";
import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AddressService } from "./address.service";

import type { LocatedWorkspace } from "@callidescope/core";

/** The workspace configuration every run must name. */
const CONFIGURATION_PATH = "configuration/callidescope.config.ts";

/** The address every test looks up. */
const ADDRESS = "src/foo.service.ts#FooService.bar";

describe(AddressService, () => {
  let addressLookupService: ReturnType<typeof createMock<AddressLookupService>>;
  let service: AddressService;
  let workspace: LocatedWorkspace;

  beforeAll(async () => {
    addressLookupService = createMock<AddressLookupService>();

    ({ instance: service } = await buildTestingModule(AddressService, {
      providers: [
        { provide: AddressLookupService, useValue: addressLookupService },
      ],
    }));
  });

  beforeEach(() => {
    workspace = createMock<LocatedWorkspace>();
    addressLookupService.locate.mockResolvedValue({
      failed: false,
      workspace,
    });
    addressLookupService.renderDepth.mockReturnValue({
      failed: false,
      report: "# Depth",
    });
    addressLookupService.renderBreadth.mockReturnValue({
      failed: false,
      report: "# Breadth",
    });
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(AddressService, {
      mocks: [AddressLookupService],
    });

    expect(instance).toBeInstanceOf(AddressService);
  });

  it("traces the directories it was given from the workspace root, never prompting", async () => {
    expect.hasAssertions();

    await service.runDepth({
      addresses: [ADDRESS],
      configurationPath: CONFIGURATION_PATH,
      directories: ["packages/alpha"],
      workspaceRoot: "/workspace",
    });

    // A task runner has nobody to prompt. Nothing here has to ask it not to:
    // the plugin drives the lookup service directly rather than through a
    // command, and every value that command would prompt for is passed.
    expect(addressLookupService.locate).toHaveBeenCalledWith(
      { config: CONFIGURATION_PATH, directories: ["packages/alpha"] },
      "/workspace",
    );
  });

  it("passes a configuration path and format through to the lookup", async () => {
    expect.hasAssertions();

    await service.runDepth({
      addresses: [ADDRESS],
      configurationPath: "elsewhere.ts",
      directories: ["packages/alpha"],
      format: "json",
      workspaceRoot: "/workspace",
    });

    expect(addressLookupService.locate).toHaveBeenCalledWith(
      {
        config: "elsewhere.ts",
        directories: ["packages/alpha"],
        format: "json",
      },
      "/workspace",
    );
  });

  describe.each([
    ["runDepth", "renderDepth", "# Depth"],
    ["runBreadth", "renderBreadth", "# Breadth"],
  ] as const)("%s", (run, render, report) => {
    it("renders every address it was given as one report from one trace", async () => {
      expect.hasAssertions();

      const addresses = [ADDRESS, "packages/beta/src/b.service.ts#B.c"];

      await expect(
        service[run]({
          addresses,
          configurationPath: CONFIGURATION_PATH,
          directories: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toStrictEqual({ ok: true, report });
      expect(addressLookupService.locate).toHaveBeenCalledTimes(1);
      expect(addressLookupService[render]).toHaveBeenCalledExactlyOnceWith({
        addresses,
        workspace,
      });
    });

    // Returned rather than thrown or logged: the executor's product is what
    // it writes, and a reader wants every reason where the report would be.
    it("reports every address that failed, in the place of the report", async () => {
      expect.hasAssertions();

      addressLookupService[render].mockReturnValue({
        failed: true,
        rejection: {
          kind: "command-line",
          reasons: ["First is ambiguous.", "Second matches nothing."],
        },
      });

      await expect(
        service[run]({
          addresses: [ADDRESS, "nope.ts#Nope.nope"],
          configurationPath: CONFIGURATION_PATH,
          directories: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toStrictEqual({
        ok: false,
        report: "First is ambiguous.\nSecond matches nothing.",
      });
    });

    // A missing configuration file used to escape as an error with a stack.
    it("reports a refused lookup in the place of the report, tracing nothing", async () => {
      expect.hasAssertions();

      addressLookupService.locate.mockResolvedValue({
        failed: true,
        rejection: {
          kind: "configuration",
          reasons: ["Configuration file not found: missing.ts"],
        },
      });

      await expect(
        service[run]({
          addresses: [ADDRESS],
          configurationPath: "missing.ts",
          directories: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toStrictEqual({
        ok: false,
        report: "Configuration file not found: missing.ts",
      });
      expect(addressLookupService[render]).not.toHaveBeenCalled();
    });

    it("lets a failure that is not an unmatched address propagate", async () => {
      expect.hasAssertions();

      addressLookupService[render].mockImplementation(() => {
        throw new Error("Render failed.");
      });

      await expect(
        service[run]({
          addresses: [ADDRESS],
          configurationPath: CONFIGURATION_PATH,
          directories: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).rejects.toThrow("Render failed.");
    });
  });
});
