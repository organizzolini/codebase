import { Test } from "@nestjs/testing";
import { CommandFactory } from "nest-commander";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { captureOutput } from "@codebase/testing";

import { ConformetryCliModule } from "./conformetry-cli.module";
import { GenerateCommand } from "./modules/generate/generate.command";
import { InstancesCommand } from "./modules/instances/instances.command";
import { TemplatesCommand } from "./modules/templates/templates.command";
import { ValidateCommand } from "./modules/validate/validate.command";

import type { TestingModule } from "@nestjs/testing";

/**
 * Boots the real module graph rather than mocking the packages.
 *
 * Mocked module stubs cannot catch the failure that matters here: a command
 * whose dependencies resolve to `undefined` still constructs fine and only
 * fails when a method is called. Compiling the actual graph is what proves
 * the wiring.
 */
describe(ConformetryCliModule, () => {
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [ConformetryCliModule],
    }).compile();
  });

  afterAll(async () => {
    await module.close();
  });

  it("compiles the whole application graph", () => {
    expect(module).toBeDefined();
  });

  it("resolves the generate command with every dependency injected", async () => {
    const command = await module.resolve(GenerateCommand);

    expect(command).toBeDefined();
    expect(command.parseTemplate("example")).toBe("example");
  });

  it("resolves the instances command with every dependency injected", async () => {
    const command = await module.resolve(InstancesCommand);

    expect(command).toBeDefined();
    expect(command.parseTemplates("react-component-folder")).toStrictEqual([
      "react-component-folder",
    ]);
  });

  it("resolves the templates command with every dependency injected", async () => {
    const command = await module.resolve(TemplatesCommand);

    expect(command).toBeDefined();
    expect(command.parseInstances("packages/*")).toStrictEqual(["packages/*"]);
  });

  it("resolves the validate command with every dependency injected", async () => {
    const command = await module.resolve(ValidateCommand);

    expect(command).toBeDefined();
    expect(command.parseLanguages("typescript")).toStrictEqual(["typescript"]);
  });

  describe("the options", () => {
    const originalArguments = process.argv;

    afterEach(() => {
      process.argv = originalArguments;
    });

    it.each(["generate", "instances", "templates", "validate"])(
      "refuses `%s` when --config is omitted",
      async (commandName) => {
        const output = captureOutput();

        // Commander ends a refused command line with `process.exit(1)`, which
        // Vitest turns into a throw that `CommandFactory` reports on stderr.
        process.argv = ["node", "conformetry", commandName];

        await CommandFactory.run(ConformetryCliModule, false);

        expect(output.stderr()).toContain(
          "error: required option '--config <path>' not specified\n",
        );
      },
    );

    it.each([
      ["validate", "--languages", "<names>"],
      ["validate", "--instances", "<globs>"],
      ["validate", "--templates", "<names>"],
      ["validate", "--threshold", "<ratio>"],
      ["templates", "--instances", "<globs>"],
      ["instances", "--templates", "<names>"],
      ["generate", "--directory", "<path>"],
      ["generate", "--parent", "<name>"],
      ["generate", "--template", "<name>"],
    ])("refuses `%s %s` given no value", async (commandName, flag, value) => {
      const output = captureOutput();

      process.argv = [
        "node",
        "conformetry",
        commandName,
        "--config",
        "a.config.ts",
        flag,
      ];

      await CommandFactory.run(ConformetryCliModule, false);

      expect(output.stderr()).toContain(
        `error: option '${flag} ${value}' argument missing\n`,
      );
    });

    // A shell variable nobody set leaves one blank, and a blank threshold passes anything.
    it.each([
      ["validate", "--languages"],
      ["validate", "--instances"],
      ["validate", "--templates"],
      ["validate", "--threshold"],
      ["templates", "--instances"],
      ["instances", "--templates"],
      ["generate", "--directory"],
      ["generate", "--parent"],
      ["generate", "--template"],
    ])("refuses `%s %s=` with nothing after it", async (commandName, flag) => {
      const output = captureOutput();

      process.argv = [
        "node",
        "conformetry",
        commandName,
        "--config",
        "a.config.ts",
        `${flag}=`,
      ];

      await CommandFactory.run(ConformetryCliModule, false);

      expect(output.stderr()).toContain(`${flag} must not be empty`);
    });

    it("refuses a blank --config in the configuration layer's words", async () => {
      const output = captureOutput();

      process.argv = ["node", "conformetry", "templates", "--config", " "];

      await CommandFactory.run(ConformetryCliModule, false);

      expect(output.stderr()).toContain(
        "A conformetry configuration path is required, but the --config flag is missing or blank.",
      );
    });
  });
});
