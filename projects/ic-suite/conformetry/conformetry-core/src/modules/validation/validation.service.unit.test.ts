import path from "node:path";

import { Test } from "@nestjs/testing";
import { beforeAll, describe, expect, it } from "vitest";

import {
  createFileTree,
  createTemporaryDirectory,
  useTemporaryDirectory,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { InstanceDiscoveryService } from "../instance-discovery/instance-discovery.service";
import { TemplateDiscoveryService } from "../template-discovery/template-discovery.service";

import { ValidationModule } from "./validation.module";
import { ValidationService } from "./validation.service";

import type { TemplateDefinition } from "../template-discovery/template-discovery.types";
import type { RunValidationResult } from "./validation.types";

/** Writes an instance directory, optionally dropping the markdown file. */
function createInstance(args: {
  configuration: string;
  withNotes: boolean;
}): string {
  const files: Record<string, string> = {
    "my-widget/my-widget.config.json": args.configuration,
  };

  if (args.withNotes) {
    files["my-widget/my-widget.notes.md"] = "# MyWidget\n";
  }

  return path.join(
    createFileTree(files, { label: "validate-instance" }),
    "my-widget",
  );
}
/**
 * Writes a one-template root: a JSON file whose shape the instance must match,
 * plus a file the instance is required to have.
 */
function createTemplatePath(templatesRoot: string): string {
  writeFileTree(templatesRoot, {
    "widget/{{nameKebabCase}}.config.json":
      '{\n  "kind": "widget",\n  "name": "{{nameKebabCase}}"\n}\n',
    "widget/{{nameKebabCase}}.notes.md": "# {{namePascalCase}}\n",
  });

  return path.join(templatesRoot, "widget");
}

/** A route whose path no substitution supplies, and a test repeating it. */
const ROUTE_TEMPLATE_FILES = {
  "{{nameKebabCase}}/{{nameKebabCase}}.route.test.ts":
    'it("renders", async () => {\n  await renderRoute("{{path}}");\n  expect(readPath()).toBe("{{path}}");\n});\n',
  "{{nameKebabCase}}/{{nameKebabCase}}.route.ts":
    'export const Route = createFileRoute("{{path}}")({});\n',
};

/** Writes a route instance, its test asserting `assertedPath`. */
function createRouteInstance(args: {
  assertedPath: string;
  routePath: string;
}): string {
  return createFileTree(
    {
      "word/word.route.test.ts": `it("renders", async () => {\n  await renderRoute("${args.routePath}");\n  expect(readPath()).toBe("${args.assertedPath}");\n});\n`,
      "word/word.route.ts": `export const Route = createFileRoute("${args.routePath}")({});\n`,
    },
    { label: "validate-route" },
  );
}

describe(ValidationService, () => {
  const readTemplatesRoot = useTemporaryDirectory("validate-templates");
  let service: ValidationService;
  let templates: TemplateDefinition[];

  beforeAll(async () => {
    const built = await buildTestingModule(ValidationService, {
      imports: [ValidationModule],
    });

    service = built.instance;
    const templateDiscoveryService = await built.module.resolve(
      TemplateDiscoveryService,
    );

    templates = [
      templateDiscoveryService.collectTemplate({
        name: "widget",
        templatePath: createTemplatePath(readTemplatesRoot()),
      }),
    ];
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ValidationService, {
      imports: [ValidationModule],
    });

    expect(instance).toBeInstanceOf(ValidationService);
  });

  describe("validate", () => {
    it("passes an instance that matches its template", () => {
      const instancePath = createInstance({
        configuration: '{\n  "kind": "widget",\n  "name": "my-widget"\n}\n',
        withNotes: true,
      });

      const result = service.validate({
        instances: [{ name: "my-widget", path: instancePath }],
        templates,
      });

      expect(result.fileResults).toStrictEqual([]);
      expect(result.ok).toBe(true);
      expect(result.checkedPaths).toStrictEqual([instancePath]);
    });

    it.each([
      [undefined, 2],
      [["markdown"], 1],
      [["python"], 0],
    ])("counts the files compared for %s", (languageNames, expected) => {
      const instancePath = createInstance({
        configuration: '{\n  "kind": "widget",\n  "name": "my-widget"\n}\n',
        withNotes: true,
      });

      expect(
        service.validate({
          instances: [{ name: "my-widget", path: instancePath }],
          ...(languageNames === undefined ? {} : { languageNames }),
          templates,
        }).comparedCount,
      ).toBe(expected);
    });

    it("reports a key the template requires and the instance lacks", () => {
      const instancePath = createInstance({
        configuration: '{\n  "name": "my-widget"\n}\n',
        withNotes: true,
      });

      const result = service.validate({
        instances: [{ name: "my-widget", path: instancePath }],
        templates,
      });

      expect(result.ok).toBe(false);
      expect(result.fileResults[0]?.filename).toBe("my-widget.config.json");
    });

    it("reports a file the template requires and the instance lacks", () => {
      const instancePath = createInstance({
        configuration: '{\n  "kind": "widget",\n  "name": "my-widget"\n}\n',
        withNotes: false,
      });

      const result = service.validate({
        instances: [{ name: "my-widget", path: instancePath }],
        templates,
      });

      expect(result.ok).toBe(false);
      expect(result.fileResults[0]?.differences[0]?.differenceType).toBe(
        "file",
      );
    });

    it("runs only the languages it was asked for", () => {
      const instancePath = createInstance({
        configuration: '{\n  "name": "my-widget"\n}\n',
        withNotes: true,
      });

      const result = service.validate({
        instances: [{ name: "my-widget", path: instancePath }],
        languageNames: ["markdown"],
        templates,
      });

      expect(result.fileResults).toStrictEqual([]);
      expect(result.ok).toBe(true);
    });

    it("fails an instance no template explains", () => {
      const instancePath = createTemporaryDirectory("validate-empty");

      const result = service.validate({
        instances: [{ name: "nothing", path: instancePath }],
        templates,
      });

      expect(result.ok).toBe(false);
      expect(result.unmatched[0]?.reason).toBe("no-match");
      expect(result.checkedPaths).toStrictEqual([]);
    });
  });

  describe("placeholders nothing supplied", () => {
    const readRouteTemplateRoot = useTemporaryDirectory(
      "validate-route-template",
    );
    let routeTemplates: TemplateDefinition[];

    beforeAll(async () => {
      const { module } = await buildTestingModule(ValidationService, {
        imports: [ValidationModule],
      });
      const templateDiscoveryService = await module.resolve(
        TemplateDiscoveryService,
      );

      const templatePath = readRouteTemplateRoot();

      writeFileTree(templatePath, ROUTE_TEMPLATE_FILES);
      routeTemplates = [
        templateDiscoveryService.collectTemplate({
          name: "route",
          templatePath,
        }),
      ];
    });

    it("infers the value from the instance and passes a consistent one", () => {
      const instancePath = createRouteInstance({
        assertedPath: "/word/$id",
        routePath: "/word/$id",
      });

      const result = service.validate({
        instances: [{ name: "word", path: instancePath }],
        templates: routeTemplates,
      });

      expect(result.fileResults).toStrictEqual([]);
      expect(result.ok).toBe(true);
    });

    it("reports a later occurrence holding a different value as a difference", () => {
      const instancePath = createRouteInstance({
        assertedPath: "/word",
        routePath: "/word/$id",
      });

      const result = service.validate({
        instances: [{ name: "word", path: instancePath }],
        templates: routeTemplates,
      });

      expect(result.ok).toBe(false);
      expect(result.fileResults[0]?.filename).toBe("word.route.test.ts");
      expect(result.fileResults[0]?.differences[0]?.differenceType).toBe(
        "code",
      );
    });

    it("reports a placeholder no instance node revealed, failing at any threshold", () => {
      const instancePath = createFileTree(
        {
          "word/word.route.test.ts": "it();\n",
          "word/word.route.ts": "export const Route = 1;\n",
        },
        { label: "validate-route" },
      );

      const result = service.validate({
        instances: [{ name: "word", path: instancePath }],
        templates: routeTemplates,
        threshold: 0,
      });
      const messages = result.fileResults.flatMap((fileResult) => {
        return fileResult.differences.map((difference) => difference.message);
      });

      expect(result.ok).toBe(false);
      expect(result.scores[0]?.score).toBeLessThan(1);
      expect(messages).toContain(
        "Could not infer {{path}}: no instance node aligned with the template text that uses it",
      );
      expect(messages.join("\n")).not.toMatch(/conformetry[0-9a-f]{32}/);
    });

    it("asks nothing of a placeholder only in a section left out", async () => {
      const { module } = await buildTestingModule(ValidationService, {
        imports: [ValidationModule],
      });
      const discovery = await module.resolve(TemplateDiscoveryService);
      const validateTemplate = (
        template: string,
        files: Record<string, string> = {},
      ): string[] => {
        const templatePath = createFileTree(
          { "{{nameKebabCase}}.ts": template, ...files },
          { label: "validate-section-template" },
        );
        const result = service.validate({
          instances: [
            {
              name: "word",
              path: createFileTree(
                { "word.ts": "export const word = 1;\n" },
                { label: "validate-section" },
              ),
            },
          ],
          templates: [
            discovery.collectTemplate({ name: "section", templatePath }),
          ],
        });

        return result.fileResults.flatMap(({ differences }) =>
          differences.map(({ message }) => message),
        );
      };

      expect(
        validateTemplate(
          '{{#project}}\nexport const table = "{{table}}";\n{{/project}}\nexport const word = 1;\n',
        ),
      ).toStrictEqual([]);
      expect(
        validateTemplate(
          '{{^project}}\nexport const table = "{{table}}";\n{{/project}}\nexport const word = 1;\n',
        ).join("\n"),
      ).toContain("Could not infer {{table}}");
      // A path and a dotted name show no stand-in in the contents, yet still ask for a value.
      expect(
        validateTemplate("export const word = 1;\n", {
          "{{folder}}.md": "# Notes\n",
        }).join("\n"),
      ).toContain("Could not infer {{folder}}");
      expect(
        validateTemplate(
          'export const word = 1;\nexport const owner = "{{user.name}}";\n',
        ).join("\n"),
      ).toContain("Could not infer {{user.name}}");
    });

    it("tolerates a discovery service that records or prepares nothing", async () => {
      const instancePath = createRouteInstance({
        assertedPath: "/word/$id",
        routePath: "/word/$id",
      });
      const { module: realModule } = await buildTestingModule(
        ValidationService,
        { imports: [ValidationModule] },
      );
      const real = await realModule.resolve(InstanceDiscoveryService);
      const validateWith = async (
        matchInstances: InstanceDiscoveryService["matchInstances"],
      ): Promise<RunValidationResult> => {
        // The override has to reach the collaborators `ValidationModule`
        // wires, which the builder's root-level providers cannot.
        const module = await Test.createTestingModule({
          imports: [ValidationModule],
        })
          .overrideProvider(InstanceDiscoveryService)
          .useValue({
            matchInstances,
            prepareDocuments: () => [],
            resolveInstanceFiles: real.resolveInstanceFiles.bind(real),
          })
          .compile();
        const validation = await module.resolve(ValidationService);

        return validation.validate({
          instances: [{ name: "word", path: instancePath }],
          templates: routeTemplates,
        });
      };

      // Nothing prepared means nothing to capture from, so the placeholder
      // is reported rather than the run failing.
      const unprepared = await validateWith(real.matchInstances.bind(real));
      // An instance recording no stand-ins has nothing left to infer.
      const unrecorded = await validateWith((args) => {
        const resolved = real.matchInstances(args);

        return {
          ...resolved,
          matched: resolved.matched.map(
            ({ placeholderValues: _ignored, ...matched }) => matched,
          ),
        };
      });

      expect(unprepared.fileResults[0]?.differences[0]?.differenceType).toBe(
        "placeholder",
      );
      expect(unrecorded.ok).toBe(true);
    });

    it("lets a configured substitution win over inference", () => {
      const instancePath = createRouteInstance({
        assertedPath: "/word/$id",
        routePath: "/word/$id",
      });

      const result = service.validate({
        instances: [
          {
            name: "word",
            path: instancePath,
            substitutions: { path: "/elsewhere" },
          },
        ],
        templates: routeTemplates,
      });

      expect(result.ok).toBe(false);
    });
  });

  describe("caller-supplied options", () => {
    it("runs only the languages the caller named", () => {
      const instancePath = createInstance({
        configuration: "{}\n",
        withNotes: true,
      });
      const result = service.validate({
        instances: [{ name: "my-widget", path: instancePath }],
        languageNames: ["markdown"],
        templates,
      });

      expect(result.ok).toBe(true);
    });

    it("refuses a language that does not exist, which would check no contents", () => {
      expect(() => {
        service.validate({
          instances: [],
          languageNames: ["javascript"],
          templates,
        });
      }).toThrow('Unknown language "javascript"');
    });

    it("runs every language when the filter is empty", () => {
      const instancePath = createInstance({
        configuration: "{}\n",
        withNotes: true,
      });
      const instances = [{ name: "my-widget", path: instancePath }];
      const filtered = service.validate({
        instances,
        languageNames: [],
        templates,
      });
      const unfiltered = service.validate({ instances, templates });

      // An empty filter means "everything", not "nothing" — the two calls
      // must reach the same verdict.
      expect(filtered.fileResults).toStrictEqual(unfiltered.fileResults);
    });
  });

  describe("resilience to a discovery service reporting no prepared documents", () => {
    it("treats no prepared entry for the instance as no documents to compare", async () => {
      const instancePath = createInstance({
        configuration: '{\n  "kind": "widget",\n  "name": "my-widget"\n}\n',
        withNotes: true,
      });
      const { module: realModule } = await buildTestingModule(
        ValidationService,
        { imports: [ValidationModule] },
      );
      const realConfigurationService = await realModule.resolve(
        InstanceDiscoveryService,
      );
      // The override has to reach the collaborators `ValidationModule` wires,
      // which the builder's root-level providers cannot.
      const overriddenModule = await Test.createTestingModule({
        imports: [ValidationModule],
        providers: [ValidationService],
      })
        .overrideProvider(InstanceDiscoveryService)
        .useValue({
          matchInstances: (
            args: Parameters<InstanceDiscoveryService["matchInstances"]>[0],
          ) => realConfigurationService.matchInstances(args),
          // Always empty, unlike the real service, which returns one entry
          // per instance — this exercises the defensive fallback for a
          // missing prepared entry that a one-to-one mapping never reaches
          // in practice.
          prepareDocuments: () => [],
          resolveInstanceFiles: (
            args: Parameters<
              InstanceDiscoveryService["resolveInstanceFiles"]
            >[0],
          ) => realConfigurationService.resolveInstanceFiles(args),
        })
        .compile();
      const serviceUnderTest =
        await overriddenModule.resolve(ValidationService);

      const result = serviceUnderTest.validate({
        instances: [{ name: "my-widget", path: instancePath }],
        templates,
      });

      expect(result.fileResults).toStrictEqual([]);
      expect(result.ok).toBe(true);
    });
  });
});
