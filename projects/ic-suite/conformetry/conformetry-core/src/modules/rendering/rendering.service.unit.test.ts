import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MissingSubstitutionError } from "./rendering.constants";
import { RenderingService } from "./rendering.service";

describe(RenderingService, () => {
  let service: RenderingService;

  beforeAll(async () => {
    const built = await buildTestingModule(RenderingService);

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderingService);

    expect(instance).toBeInstanceOf(RenderingService);
  });

  describe("buildNameSubstitutions", () => {
    it("derives every case variant from a kebab-case name", () => {
      expect(service.buildNameSubstitutions("my-widget")).toStrictEqual({
        nameCamelCase: "myWidget",
        nameKebabCase: "my-widget",
        namePascalCase: "MyWidget",
        nameSnakeCase: "my_widget",
      });
    });

    it("normalizes names that arrive in other cases", () => {
      expect(service.buildNameSubstitutions("MyWidget")).toStrictEqual({
        nameCamelCase: "myWidget",
        nameKebabCase: "my-widget",
        namePascalCase: "MyWidget",
        nameSnakeCase: "my_widget",
      });
    });
  });

  describe("renderContent", () => {
    it("substitutes placeholders", () => {
      const rendered = service.renderContent({
        substitutions: { namePascalCase: "MyWidget" },
        templateContent: "export class {{namePascalCase}}Service {}",
      });

      expect(rendered).toBe("export class MyWidgetService {}");
    });

    it("tolerates whitespace inside the placeholder", () => {
      const rendered = service.renderContent({
        substitutions: { name: "widget" },
        templateContent: "a {{ name }} b",
      });

      expect(rendered).toBe("a widget b");
    });

    it("refuses a placeholder nobody supplied", () => {
      expect(() =>
        service.renderContent({
          substitutions: {},
          templateContent: "value: {{missing}}",
        }),
      ).toThrow(MissingSubstitutionError);
    });

    it("names every placeholder nobody supplied, and where it was asked", () => {
      expect(() =>
        service.renderContent({
          subject: "templates/widget/widget.md",
          substitutions: {},
          templateContent: "{{owner}} and {{team}}",
        }),
      ).toThrow(/\{\{owner\}\}, \{\{team\}\}.*templates\/widget\/widget\.md/u);
    });

    it("accepts a supplied placeholder whose value is the empty string", () => {
      // Supplying "" is an answer. Only an absent key is a hole.
      const rendered = service.renderContent({
        substitutions: { owner: "" },
        templateContent: "owner: {{owner}}",
      });

      expect(rendered).toBe("owner: ");
    });

    it("treats an absent section name as a conditional, not a hole", () => {
      // `{{#field}}` and `{{^field}}` ask a question; absence is the answer.
      const rendered = service.renderContent({
        substitutions: {},
        templateContent: "{{#extra}}yes{{/extra}}{{^extra}}no{{/extra}}",
      });

      expect(rendered).toBe("no");
    });

    it("still refuses an interpolation nested inside a section", () => {
      expect(() =>
        service.renderContent({
          substitutions: { extra: "on" },
          templateContent: "{{#extra}}{{missing}}{{/extra}}",
        }),
      ).toThrow(MissingSubstitutionError);
    });

    it("ignores a comment, which names no field", () => {
      const rendered = service.renderContent({
        substitutions: {},
        templateContent: "a{{! not a placeholder }}b",
      });

      expect(rendered).toBe("ab");
    });

    it("does not HTML-escape substituted values", () => {
      const rendered = service.renderContent({
        substitutions: { description: `Tools & <utilities> "quoted"` },
        templateContent: "// {{description}}",
      });

      expect(rendered).toBe(`// Tools & <utilities> "quoted"`);
    });

    it("writes the value supplied for a dotted name", () => {
      const rendered = service.renderContent({
        substitutions: { name: "widget", "user.name": "Ada" },
        templateContent: "{{name}} by {{user.name}}",
      });

      expect(rendered).toBe("widget by Ada");
    });

    it("renders sections", () => {
      const rendered = service.renderContent({
        substitutions: { name: "widget" },
        templateContent: "{{#name}}has {{name}}{{/name}}",
      });

      expect(rendered).toBe("has widget");
    });

    it("renders inverted sections for absent values", () => {
      const rendered = service.renderContent({
        substitutions: {},
        templateContent: "{{^name}}no name{{/name}}",
      });

      expect(rendered).toBe("no name");
    });

    it("does not run greedily across two adjacent placeholders", () => {
      const rendered = service.renderContent({
        substitutions: { first: "a", second: "b" },
        templateContent: "{{first}}{{second}}",
      });

      expect(rendered).toBe("ab");
    });

    it("renders a triple-brace token unescaped", () => {
      const rendered = service.renderContent({
        substitutions: { name: "widget" },
        templateContent: "{{{name}}}",
      });

      expect(rendered).toBe("widget");
    });
  });

  describe("renderPath", () => {
    it("substitutes path placeholders", () => {
      const rendered = service.renderPath({
        substitutions: { nameKebabCase: "my-widget" },
        templatePath: "{{nameKebabCase}}.service.ts",
      });

      expect(rendered).toBe("my-widget.service.ts");
    });

    it("substitutes every placeholder in a nested path", () => {
      const rendered = service.renderPath({
        substitutions: { nameKebabCase: "my-widget" },
        templatePath: "src/{{nameKebabCase}}/{{nameKebabCase}}.module.ts",
      });

      expect(rendered).toBe("src/my-widget/my-widget.module.ts");
    });

    it("refuses a placeholder nobody supplied, as content does", () => {
      expect(() =>
        service.renderPath({
          substitutions: {},
          templatePath: "{{missing}}.ts",
        }),
      ).toThrow(MissingSubstitutionError);
    });

    it("leaves a Python dunder alone", () => {
      // The reason paths moved off `__field__`: that syntax could not tell a
      // placeholder from `__init__.py`, which every Python package ships.
      const rendered = service.renderPath({
        substitutions: { init: "wrong", nameKebabCase: "my-widget" },
        templatePath: "src/__init__.py",
      });

      expect(rendered).toBe("src/__init__.py");
    });
  });

  it("renders content and paths consistently for one name", () => {
    const substitutions = service.buildNameSubstitutions("my-widget");

    expect(
      service.renderPath({
        substitutions,
        templatePath: "{{nameKebabCase}}.service.ts",
      }),
    ).toBe("my-widget.service.ts");
    expect(
      service.renderContent({
        substitutions,
        templateContent: "class {{namePascalCase}}Service {}",
      }),
    ).toBe("class MyWidgetService {}");
  });

  describe("createPlaceholderValue", () => {
    it("creates a distinct identifier-safe value each time", () => {
      const first = service.createPlaceholderValue();

      expect(first).toMatch(/^[a-z][0-9a-z]+$/);
      expect(service.createPlaceholderValue()).not.toBe(first);
    });
  });

  describe("capturePlaceholderValues", () => {
    const value = new RenderingService().createPlaceholderValue();

    it("captures what a placeholder value stands for", () => {
      expect(
        service.capturePlaceholderValues({
          instanceText: "/word/$id",
          templateText: value,
        }),
      ).toStrictEqual({ [value]: "/word/$id" });
    });

    it("matches the literal text around a value exactly", () => {
      expect(
        service.capturePlaceholderValues({
          instanceText: "GenerateCommand",
          templateText: `${value}Command`,
        }),
      ).toStrictEqual({ [value]: "Generate" });
      expect(
        service.capturePlaceholderValues({
          instanceText: "GenerateService",
          templateText: `${value}Command`,
        }),
      ).toBeUndefined();
    });

    it("never captures an empty value", () => {
      expect(
        service.capturePlaceholderValues({
          instanceText: "Command",
          templateText: `${value}Command`,
        }),
      ).toBeUndefined();
    });

    it("captures nothing from text holding no placeholder value", () => {
      expect(
        service.capturePlaceholderValues({
          instanceText: "alpha",
          templateText: "alpha",
        }),
      ).toBeUndefined();
    });
  });
});
