import { ConfigurationService } from "@conformetry/input";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { InstanceDiscoveryService } from "../instance-discovery/instance-discovery.service";

import { RunSelectionService } from "./run-selection.service";

import type { Instance } from "../instance-discovery/instance-discovery.types";
import type {
  ConformetryConfiguration,
  ConformetryGeneratorDefinition,
} from "@conformetry/interface";

const WORKING_DIRECTORY = "/w";

const INSTANCE: Instance = {
  name: "gears",
  path: "/w/packages/widgets/src/modules",
};

const GADGET_INSTANCE: Instance = {
  name: "cogs",
  path: "/w/applications/gadgets/src/modules",
};

const WIDGET_TEMPLATE: ConformetryGeneratorDefinition = {
  inputs: {},
  instances: [{ patterns: ["packages/*/src/modules/*"] }],
  name: "widget",
  templatePath: "configuration/templates/widget",
};

const GADGET_TEMPLATE: ConformetryGeneratorDefinition = {
  inputs: {},
  instances: [{ patterns: ["applications/*/src/modules/*"] }],
  name: "gadget",
  templatePath: "configuration/templates/gadget",
};

/** Two templates, so a narrowing has something to leave behind. */
const TWO_TEMPLATES: ConformetryConfiguration = {
  generators: [WIDGET_TEMPLATE, GADGET_TEMPLATE],
};

describe(RunSelectionService, () => {
  let service: RunSelectionService;
  let configurationService: ConfigurationService;
  let instanceDiscoveryService: InstanceDiscoveryService;

  beforeAll(async () => {
    const built = await buildTestingModule(RunSelectionService, {
      mocks: [ConfigurationService, InstanceDiscoveryService],
    });

    service = built.instance;
    configurationService = built.mock(ConfigurationService);
    instanceDiscoveryService = built.mock(InstanceDiscoveryService);
  });

  // The shared setup clears every mock before each test, so the return values
  // are re-applied here rather than alongside the module.
  beforeEach(() => {
    vi.mocked(configurationService.isAtTerminal).mockReturnValue(false);
    // Which groups a host can locate is the discovery service's rule, and is
    // tested there. Here every group is locatable unless a test says
    // otherwise.
    vi.mocked(instanceDiscoveryService.readWorkspaceGroups).mockImplementation(
      (groups) => [...groups],
    );
    vi.mocked(instanceDiscoveryService.findInstances).mockImplementation(
      (args) => {
        if (args.patterns.includes("packages/*/src/modules/*")) {
          return [INSTANCE];
        }

        return args.patterns.includes("applications/*/src/modules/*")
          ? [GADGET_INSTANCE]
          : [];
      },
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RunSelectionService, {
      mocks: [ConfigurationService, InstanceDiscoveryService],
    });

    expect(instance).toBeInstanceOf(RunSelectionService);
  });

  describe("selectTemplates", () => {
    it("narrows to the named templates", async () => {
      await expect(
        service.selectTemplates({
          configuration: TWO_TEMPLATES,
          templateNames: ["gadget"],
        }),
      ).resolves.toStrictEqual({ generators: [GADGET_TEMPLATE] });
    });

    it("names the real templates when given one that does not exist", async () => {
      await expect(
        service.selectTemplates({
          configuration: TWO_TEMPLATES,
          templateNames: ["nope"],
        }),
      ).resolves.toStrictEqual({
        kind: "rejected",
        rejection: {
          kind: "command-line",
          reasons: ['Unknown template "nope". Available: widget, gadget'],
        },
      });
    });

    it("leaves the run whole when told all, without asking", async () => {
      vi.mocked(configurationService.isAtTerminal).mockReturnValue(true);

      await expect(
        service.selectTemplates({
          configuration: TWO_TEMPLATES,
          templateNames: ["all"],
        }),
      ).resolves.toBeUndefined();
      expect(configurationService.promptForTemplates).not.toHaveBeenCalled();
    });

    // Every invocation that exists today omits the flag, and a prompt nobody
    // can answer would hang the job.
    it("leaves the run whole when nobody can be asked", async () => {
      await expect(
        service.selectTemplates({
          configuration: TWO_TEMPLATES,
          templateNames: undefined,
        }),
      ).resolves.toBeUndefined();
      expect(configurationService.promptForTemplates).not.toHaveBeenCalled();
    });

    it("offers the configured templates when none was named", async () => {
      vi.mocked(configurationService.isAtTerminal).mockReturnValue(true);
      vi.mocked(configurationService.promptForTemplates).mockResolvedValue([
        "gadget",
      ]);

      await expect(
        service.selectTemplates({
          configuration: TWO_TEMPLATES,
          templateNames: undefined,
        }),
      ).resolves.toStrictEqual({ generators: [GADGET_TEMPLATE] });
      // The loaded definitions themselves, not a mapping of it: the picker can
      // then never disagree with what the run would actually do.
      expect(configurationService.promptForTemplates).toHaveBeenCalledWith(
        TWO_TEMPLATES.generators,
      );
    });

    it("leaves the run whole when the picker is cancelled", async () => {
      vi.mocked(configurationService.isAtTerminal).mockReturnValue(true);
      vi.mocked(configurationService.promptForTemplates).mockResolvedValue(
        undefined,
      );

      await expect(
        service.selectTemplates({
          configuration: TWO_TEMPLATES,
          templateNames: undefined,
        }),
      ).resolves.toBeUndefined();
    });

    it("leaves the run whole when all is picked alongside a name", async () => {
      vi.mocked(configurationService.isAtTerminal).mockReturnValue(true);
      vi.mocked(configurationService.promptForTemplates).mockResolvedValue([
        "all",
        "gadget",
      ]);

      await expect(
        service.selectTemplates({
          configuration: TWO_TEMPLATES,
          templateNames: undefined,
        }),
      ).resolves.toBeUndefined();
    });
  });

  describe("selectInstances", () => {
    it("finds every configured instance when nothing narrows the run", () => {
      expect(
        service.selectInstances({
          configuration: TWO_TEMPLATES,
          instanceGlobs: undefined,
          selectedTemplates: undefined,
          workingDirectory: WORKING_DIRECTORY,
        }),
      ).toStrictEqual([INSTANCE, GADGET_INSTANCE]);
    });

    it("finds only the selected templates' instances", () => {
      expect(
        service.selectInstances({
          configuration: TWO_TEMPLATES,
          instanceGlobs: undefined,
          selectedTemplates: { generators: [GADGET_TEMPLATE] },
          workingDirectory: WORKING_DIRECTORY,
        }),
      ).toStrictEqual([GADGET_INSTANCE]);
    });

    // Today's `--instances` behavior, which existing scripts rely on: the
    // globbed paths are measured against every template, not narrowed.
    it("lets an explicit glob override the configured instances", () => {
      service.selectInstances({
        configuration: TWO_TEMPLATES,
        instanceGlobs: ["tools/*"],
        selectedTemplates: undefined,
        workingDirectory: WORKING_DIRECTORY,
      });

      expect(instanceDiscoveryService.findInstances).toHaveBeenCalledWith(
        expect.objectContaining({ patterns: ["tools/*"] }),
      );
    });

    // Neither flag overrides the other: each removes candidates from one side
    // before the pairing, so the run is their intersection.
    it("intersects an instance glob with the selected templates", () => {
      vi.mocked(instanceDiscoveryService.findInstances).mockImplementation(
        (args) => {
          if (args.patterns.includes("tools/*")) {
            return [INSTANCE, GADGET_INSTANCE];
          }

          return args.patterns.includes("applications/*/src/modules/*")
            ? [GADGET_INSTANCE]
            : [];
        },
      );

      expect(
        service.selectInstances({
          configuration: TWO_TEMPLATES,
          instanceGlobs: ["tools/*"],
          selectedTemplates: { generators: [GADGET_TEMPLATE] },
          workingDirectory: WORKING_DIRECTORY,
        }),
      ).toStrictEqual([GADGET_INSTANCE]);
    });

    it("passes a group's substitutions, threshold and exclusions to glob expansion", () => {
      service.selectInstances({
        configuration: {
          generators: [
            {
              inputs: {},
              instances: [
                {
                  exclude: ["packages/skipped"],
                  patterns: ["packages/*"],
                  substitutions: { type: "packages" },
                  threshold: 0.75,
                },
              ],
              name: "widget",
              templatePath: "configuration/templates/widget",
            },
          ],
        },
        instanceGlobs: undefined,
        selectedTemplates: undefined,
        workingDirectory: WORKING_DIRECTORY,
      });

      expect(instanceDiscoveryService.findInstances).toHaveBeenCalledWith({
        exclude: ["packages/skipped"],
        patterns: ["packages/*"],
        substitutions: { type: "packages" },
        threshold: 0.75,
        workingDirectory: WORKING_DIRECTORY,
      });
    });

    it("expands a group that names no patterns to an empty glob list", () => {
      service.selectInstances({
        configuration: {
          generators: [
            {
              inputs: {},
              instances: [{ tags: ["language:typescript"] }],
              name: "widget",
              templatePath: "configuration/templates/widget",
            },
          ],
        },
        instanceGlobs: undefined,
        selectedTemplates: undefined,
        workingDirectory: WORKING_DIRECTORY,
      });

      expect(instanceDiscoveryService.findInstances).toHaveBeenCalledWith(
        expect.objectContaining({ patterns: [] }),
      );
    });

    // Expanding it from the working directory would match whatever sat at the
    // same relative path and measure it against a template scoped elsewhere.
    it("never globs a tag-scoped group from the working directory", () => {
      vi.mocked(instanceDiscoveryService.readWorkspaceGroups).mockReturnValue(
        [],
      );

      expect(
        service.selectInstances({
          configuration: TWO_TEMPLATES,
          instanceGlobs: undefined,
          selectedTemplates: undefined,
          workingDirectory: WORKING_DIRECTORY,
        }),
      ).toStrictEqual([]);
      expect(instanceDiscoveryService.findInstances).not.toHaveBeenCalled();
    });
  });

  describe("describeEmptySelection", () => {
    // The case most able to read as a green run when it is not one: a
    // narrowing that matches nothing produces no findings, and an empty
    // findings list is what a clean report looks like.
    it("says nothing matched rather than reporting a vacuous pass", () => {
      const selection = service.describeEmptySelection({
        configuration: TWO_TEMPLATES,
        instanceGlobs: undefined,
        selectedTemplates: { generators: [WIDGET_TEMPLATE] },
      });

      expect(selection).toStrictEqual({
        kind: "empty",
        message: "No instances belong to widget, so nothing was checked.\n",
        tagScopedNames: [],
        templateNames: ["widget"],
      });
    });

    // A tagged group's globs are read inside each project its tags select, and
    // this host resolves no tags. Saying so is the difference between "I
    // cannot see this template's instances" and "it has none".
    it("says a tag-scoped template needs a tag-resolving host", () => {
      vi.mocked(instanceDiscoveryService.readWorkspaceGroups).mockReturnValue(
        [],
      );

      const selection = service.describeEmptySelection({
        configuration: TWO_TEMPLATES,
        instanceGlobs: undefined,
        selectedTemplates: {
          generators: [
            {
              inputs: {},
              instances: [
                { patterns: ["src/modules/*"], tags: ["framework:nestjs"] },
              ],
              name: "widget",
              templatePath: "configuration/templates/widget",
            },
          ],
        },
      });

      expect(selection.tagScopedNames).toStrictEqual(["widget"]);
      expect(selection.message).toContain("locates instances by project tag");
    });
  });

  describe("describeEmptySelection without a template filter", () => {
    it("says the whole configuration has no instance", () => {
      expect(
        service.describeEmptySelection({
          configuration: TWO_TEMPLATES,
          instanceGlobs: undefined,
          selectedTemplates: undefined,
        }),
      ).toStrictEqual({
        kind: "empty",
        message: "No instances were found, so nothing was checked.\n",
        tagScopedNames: [],
        templateNames: [],
      });
    });

    it("names the globs that matched nothing, and no template", () => {
      vi.mocked(instanceDiscoveryService.readWorkspaceGroups).mockReturnValue(
        [],
      );

      expect(
        service.describeEmptySelection({
          configuration: TWO_TEMPLATES,
          instanceGlobs: ["tools/*", "scripts/*"],
          selectedTemplates: undefined,
        }).message,
      ).toBe(
        "No instances match tools/*, scripts/*, so nothing was checked.\n",
      );
    });

    it("names the tag-scoped templates this host cannot search", () => {
      vi.mocked(instanceDiscoveryService.readWorkspaceGroups).mockReturnValue(
        [],
      );

      expect(
        service.describeEmptySelection({
          configuration: TWO_TEMPLATES,
          instanceGlobs: undefined,
          selectedTemplates: undefined,
        }).tagScopedNames,
      ).toStrictEqual(["widget", "gadget"]);
    });
  });

  describe("resolveTemplateName", () => {
    // Supplying a value is itself how a caller opts out of being asked, so a
    // named template must not reach the picker even at a terminal.
    it("never prompts when the caller named a template", async () => {
      vi.mocked(configurationService.isAtTerminal).mockReturnValue(true);

      await expect(
        service.resolveTemplateName({
          configuration: TWO_TEMPLATES,
          templateName: "widget",
        }),
      ).resolves.toBe("widget");
      expect(configurationService.promptForTemplate).not.toHaveBeenCalled();
    });

    it("offers the configured templates when none was named", async () => {
      vi.mocked(configurationService.isAtTerminal).mockReturnValue(true);
      vi.mocked(configurationService.promptForTemplate).mockResolvedValue(
        "gadget",
      );

      await expect(
        service.resolveTemplateName({
          configuration: TWO_TEMPLATES,
          templateName: undefined,
        }),
      ).resolves.toBe("gadget");
      expect(configurationService.promptForTemplate).toHaveBeenCalledWith(
        TWO_TEMPLATES.generators,
      );
    });

    // A prompt nobody can answer is what once let the command exit 0 having
    // generated nothing, so the names go in the message instead.
    it("names the available templates when nobody can be asked", async () => {
      await expect(
        service.resolveTemplateName({
          configuration: TWO_TEMPLATES,
          templateName: undefined,
        }),
      ).resolves.toStrictEqual({
        kind: "rejected",
        rejection: {
          kind: "command-line",
          reasons: [
            "No template was selected. Pass --template. Available: widget, gadget",
          ],
        },
      });
    });

    it("refuses a cancelled picker rather than generating nothing", async () => {
      vi.mocked(configurationService.isAtTerminal).mockReturnValue(true);
      vi.mocked(configurationService.promptForTemplate).mockResolvedValue(
        undefined,
      );

      await expect(
        service.resolveTemplateName({
          configuration: TWO_TEMPLATES,
          templateName: undefined,
        }),
      ).resolves.toMatchObject({
        rejection: {
          kind: "command-line",
          reasons: [
            expect.stringContaining("No template was selected") as string,
          ],
        },
      });
    });
  });
});
