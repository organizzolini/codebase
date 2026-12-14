// `param` is the name of the JSDoc tag these tests count, not an abbreviation.
// cspell:ignore param

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import tsCompiler from "typescript";
import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CommentsService } from "../../../comments/comments.service";

import { DeclarationCommentsService } from "./declaration-comments.service";
import { TypescriptService } from "./typescript.service";

import type {
  CommentCounter,
  CommentMeasurement,
} from "../../../comments/comments.types";
import type { TypescriptSymbolCounter } from "./typescript.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { CodometerSymbolKind } from "@codometer/interface";

/** Writes each source into a fresh directory, in step with its file name. */
function stageSources(fileNames: string[], contents: string[]): string {
  const workingDirectory = createTemporaryDirectory("typescript");

  for (const [index, fileName] of fileNames.entries()) {
    const filePath = path.join(workingDirectory, fileName);

    mkdirSync(path.dirname(filePath), { recursive: true });
    writeFileSync(filePath, contents[index] ?? "", "utf8");
  }

  return workingDirectory;
}

/** What the TypescriptService is built with. */
const DEPENDENCIES = {
  providers: [CommentsService, DeclarationCommentsService],
} satisfies TestingModuleOptions;

describe(TypescriptService, () => {
  let service: TypescriptService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      TypescriptService,
      DEPENDENCIES,
    );
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      TypescriptService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(TypescriptService);
  });

  it("counts classes, exported symbols, and methods", () => {
    const workingDirectory = stageSources(
      ["src/foo.ts"],
      [
        `export class Foo {
         bar(): void {}
         async baz(): Promise<void> {}
       }`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/foo.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.classes).toBe(1);
    expect(result.exported).toBe(1);
    expect(result.methods).toBe(2);
    expect(result.asyncFunctions).toBe(1);
    expect(result.syncFunctions).toBe(1);
    expect(result.functions).toBe(0);
  });

  it("counts top-level functions and distinguishes async vs sync", () => {
    const workingDirectory = stageSources(
      ["src/utils.ts"],
      [
        `export function greet(): void {}
       export async function fetchData(): Promise<string> { return ""; }`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/utils.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.functions).toBe(2);
    expect(result.asyncFunctions).toBe(1);
    expect(result.syncFunctions).toBe(1);
    expect(result.exported).toBe(2);
  });

  it("counts interfaces, enums, and generic declarations", () => {
    const workingDirectory = stageSources(
      ["src/types.ts"],
      [
        `export interface Repo<T> {}
       export enum Color { Red, Green }`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/types.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.interfaces).toBe(1);
    expect(result.enums).toBe(1);
    expect(result.genericDeclarations).toBe(1);
    expect(result.exported).toBe(2);
  });

  it("counts imports and tracks external package names", () => {
    const workingDirectory = stageSources(
      ["src/imports.ts"],
      [
        `import { foo } from "@scope/package";
       import bar from "other-package";
       import baz from "./local";`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/imports.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.imports).toBe(3);
    expect(result.externalPackages).toStrictEqual(
      new Set(["@scope/package", "other-package"]),
    );
  });

  it("counts comments, doc comments, and doc tags", () => {
    const workingDirectory = stageSources(
      ["src/comments.ts"],
      [
        `// line comment
       /* block comment */
       /**
       * @param value
       * @returns string
       */
       const answer = 42;`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/comments.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.comments).toBe(3);
    expect(result.commentLines).toBe(5);
    expect(result.lineComments).toBe(1);
    expect(result.blockComments).toBe(1);
    expect(result.docComments).toBe(1);
    expect(result.docTags["param"]).toBe(1);
    expect(result.docTags["returns"]).toBe(1);
  });

  it("counts TODO and FIXME comments", () => {
    const workingDirectory = stageSources(
      ["src/todos.ts"],
      [
        `// TODO: implement this
       // FIXME: broken
       const x = 1;`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/todos.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.todos).toBe(2);
  });

  it("counts const declarations", () => {
    const workingDirectory = stageSources(
      ["src/consts.ts"],
      [
        `export const A = 1, B = 2;
       let mutable = 3;`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/consts.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.constants).toBe(2);
    expect(result.exported).toBe(2);
  });

  it("counts class property functions, accessors, and type aliases", () => {
    const workingDirectory = stageSources(
      ["src/advanced.ts"],
      [
        `type LocalTypeAlias<T> = T;
       class Worker {
         get size(): number { return 1; }
         set size(value: number) { void value; }
         task = async (): Promise<void> => {};
       }`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/advanced.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.methods).toBe(3);
    expect(result.asyncFunctions).toBe(1);
    expect(result.genericDeclarations).toBe(1);
    expect(result.exported).toBe(0);
  });

  it("does not count non-const variable statements", () => {
    const workingDirectory = stageSources(
      ["src/mutable.ts"],
      ["let mutable = 1;"],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/mutable.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.constants).toBe(0);
  });

  it("counts function expressions and decorators", () => {
    const workingDirectory = stageSources(
      ["src/decorated.ts"],
      [
        `@sealed
       export class DecoratedClass {}
       const worker = function namedWorker(): void {};`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/decorated.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.decorators).toBe(1);
    expect(result.functions).toBe(1);
    expect(result.syncFunctions).toBe(1);
    expect(result.classes).toBe(1);
  });

  it("counts class expressions and JavaScript/TSX file kinds", () => {
    const workingDirectory = stageSources(
      ["src/class-expression.ts", "src/view.tsx", "src/index.js"],
      [
        `const Worker = class WorkerClass {
           run(): void {}
         };`,
        "const element = <div>Hello</div>;",
        "module.exports = {};",
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/class-expression.ts", "src/view.tsx", "src/index.js"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.classes).toBe(1);
    expect(result.methods).toBe(1);
    expect(result.tsFiles).toBe(2);
    expect(result.jsFiles).toBe(1);
  });

  it("ignores relative and absolute imports for external package counting", () => {
    const workingDirectory = stageSources(
      ["src/imports-mixed.ts"],
      [
        `import "./local";
       import "/absolute/path";
       import "external-lib";`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/imports-mixed.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.imports).toBe(3);
    expect(result.externalPackages).toStrictEqual(new Set(["external-lib"]));
  });

  it("ignores an empty import specifier for external package counting", () => {
    const workingDirectory = stageSources(
      ["src/empty-specifier.ts"],
      [`import "";`],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/empty-specifier.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.imports).toBe(1);
    expect(result.externalPackages.size).toBe(0);
  });

  it("covers private node helpers for non-modifier and non-variable inputs", () => {
    const hasAsyncKeyword = Reflect.get(service, "hasAsyncKeyword") as (
      node: tsCompiler.Node,
    ) => boolean;
    const hasExportKeyword = Reflect.get(service, "hasExportKeyword") as (
      node: tsCompiler.Node,
    ) => boolean;
    const hasTypeParameters = Reflect.get(service, "hasTypeParameters") as (
      node: tsCompiler.Node,
    ) => boolean;
    const handleVariable = Reflect.get(service, "handleVariable") as (
      node: tsCompiler.Node,
      stats: {
        constants: number;
        exported: number;
      },
    ) => void;

    const identifierNode = tsCompiler.factory.createIdentifier("value");
    const typeAliasWithoutTypeParameters =
      tsCompiler.factory.createTypeAliasDeclaration(
        undefined,
        "Alias",
        undefined,
        tsCompiler.factory.createKeywordTypeNode(
          tsCompiler.SyntaxKind.StringKeyword,
        ),
      );
    const nonConstVariableStatement =
      tsCompiler.factory.createVariableStatement(
        undefined,
        tsCompiler.factory.createVariableDeclarationList(
          [tsCompiler.factory.createVariableDeclaration("mutable")],
          tsCompiler.NodeFlags.Let,
        ),
      );
    const helperStats = {
      constants: 0,
      exported: 0,
    };

    expect(hasAsyncKeyword(identifierNode)).toBe(false);
    expect(hasExportKeyword(identifierNode)).toBe(false);
    expect(hasTypeParameters(identifierNode)).toBe(false);
    expect(hasTypeParameters(typeAliasWithoutTypeParameters)).toBe(false);

    handleVariable(identifierNode, helperStats);
    handleVariable(nonConstVariableStatement, helperStats);

    expect(helperStats.constants).toBe(0);
    expect(helperStats.exported).toBe(0);
  });

  it("covers exported and local interface/type alias branches", () => {
    const workingDirectory = stageSources(
      ["src/type-shapes.ts"],
      [
        `import packageMember from "plain-package/submodule";
       import scopedMember from "@scope/package/submodule";
       export interface ExportedInterface<T> {}
       interface LocalInterface {}
       export type ExportedTypeAlias<T> = T;
       type LocalTypeAlias = string;`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/type-shapes.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.imports).toBe(2);
    expect(result.interfaces).toBe(2);
    expect(result.genericDeclarations).toBe(2);
    expect(result.externalPackages).toStrictEqual(
      new Set(["@scope/package", "plain-package"]),
    );
    expect(result.exported).toBe(2);
  });

  it("covers generic class and function branches with local enums", () => {
    const workingDirectory = stageSources(
      ["src/generics.ts"],
      [
        `class GenericClass<T> {}
       enum LocalEnum { A }
       function genericFunction<T>(value: T): T { return value; }`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/generics.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.classes).toBe(1);
    expect(result.enums).toBe(1);
    expect(result.functions).toBe(1);
    expect(result.genericDeclarations).toBe(2);
  });

  it("sums line counts across multiple files", () => {
    const workingDirectory = stageSources(
      ["src/a.ts", "src/b.ts"],
      ["line1\nline2\nline3", "a\nb"],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/a.ts", "src/b.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.lines).toBe(5);
  });

  it("handles doc comments without @ prefix tags", () => {
    const workingDirectory = stageSources(
      ["src/no-tags.ts"],
      [
        `/**
        * Plain description without tags
        * Another line
        */
        const x = 1;`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/no-tags.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.docComments).toBe(1);
    expect(result.docTags).toStrictEqual({});
  });

  it("counts helper calls for non-import nodes", () => {
    const handleImport = Reflect.get(service, "handleImport") as (
      node: tsCompiler.Node,
      stats: {
        externalPackages: Set<string>;
        imports: number;
      },
    ) => void;
    const stats = {
      externalPackages: new Set<string>(),
      imports: 0,
    };

    handleImport(tsCompiler.factory.createIdentifier("value"), stats);

    expect(stats.imports).toBe(1);
    expect(stats.externalPackages.size).toBe(0);
  });

  it("counts relative imports without treating them as external packages", () => {
    const workingDirectory = stageSources(
      ["src/local.ts"],
      [
        `import { helper } from "../utils";
       import "./styles.css";`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/local.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.imports).toBe(2);
    expect(result.externalPackages.size).toBe(0);
  });

  it("handles edge case doc tags with special characters", () => {
    const workingDirectory = stageSources(
      ["src/special-tags.ts"],
      [
        `/**
        * @param-special test
        * @returns-value string
        * @see https://example.com
        */
        function test(): void {}`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/special-tags.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.docComments).toBe(1);
    expect(result.docTags["param-special"]).toBe(1);
    expect(result.docTags["returns-value"]).toBe(1);
    expect(result.docTags["see"]).toBe(1);
  });

  it("distinguishes between different doc tag styles", () => {
    const workingDirectory = stageSources(
      ["src/decorators.ts"],
      [
        `/**
        * @deprecated
        * @experimental
        * @internal
        */
        const config = {};`,
      ],
    );

    const result = service.analyze({
      commentCounters: [],
      sourceFiles: ["src/decorators.ts"],
      symbolCounters: [],
      workingDirectory,
    });

    expect(result.docComments).toBe(1);
    expect(result.docTags["deprecated"]).toBe(1);
    expect(result.docTags["experimental"]).toBe(1);
    expect(result.docTags["internal"]).toBe(1);
  });

  describe("configured symbol counters", () => {
    const staticMethods: TypescriptSymbolCounter = {
      kinds: ["method"],
      label: "Static Methods",
      modifiers: ["static"],
      patterns: [],
    };

    it("counts the class members carrying every required modifier", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `export class Foo {
           static build(): Foo { return new Foo(); }
           static async load(): Promise<Foo> { return new Foo(); }
           instance(): void {}
         }`,
        ],
      );

      const result = service.analyze({
        commentCounters: [],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [{ ...staticMethods }],
        workingDirectory,
      });

      expect(result.symbolCounts["Static Methods"]).toBe(2);
    });

    it("requires every modifier a counter names, not just one", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `export class Foo {
           static build(): void {}
           async load(): Promise<void> {}
           static async both(): Promise<void> {}
         }`,
        ],
      );

      const result = service.analyze({
        commentCounters: [],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [
          {
            kinds: ["method"],
            label: "Static Async Methods",
            modifiers: ["async", "static"],
            patterns: [],
          },
        ],
        workingDirectory,
      });

      expect(result.symbolCounts["Static Async Methods"]).toBe(1);
    });

    it("asks for the kind alone when a counter names no modifiers", () => {
      const workingDirectory = stageSources(
        ["src/shapes.ts"],
        [
          `class Foo {
           get name(): string { return ""; }
           set name(value: string) {}
           private field = 1;
         }
         interface Shape { area: number }
         enum Color { Red }`,
        ],
      );

      const result = service.analyze({
        commentCounters: [],
        sourceFiles: ["src/shapes.ts"],
        symbolCounters: [
          {
            kinds: ["getter", "setter"],
            label: "Accessors",
            modifiers: [],
            patterns: [],
          },
          {
            kinds: ["enum", "interface"],
            label: "Shapes",
            modifiers: [],
            patterns: [],
          },
        ],
        workingDirectory,
      });

      expect(result.symbolCounts["Accessors"]).toBe(2);
      expect(result.symbolCounts["Shapes"]).toBe(2);
    });

    // A class field holding an arrow function is a property: the arrow carries
    // none of the field's modifiers, so it is not found by asking for methods.
    it("treats a static arrow-function field as a property", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `class Foo {
           static build = (): void => {};
         }`,
        ],
      );

      const result = service.analyze({
        commentCounters: [],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [
          { ...staticMethods },
          {
            kinds: ["property"],
            label: "Static Properties",
            modifiers: ["static"],
            patterns: [],
          },
        ],
        workingDirectory,
      });

      expect(result.symbolCounts["Static Methods"]).toBe(0);
      expect(result.symbolCounts["Static Properties"]).toBe(1);
    });

    it("reports zero for a counter nothing in the repository matches", () => {
      const workingDirectory = stageSources(
        ["src/value.ts"],
        [`export const value = 1;`],
      );

      const result = service.analyze({
        commentCounters: [],
        sourceFiles: ["src/value.ts"],
        symbolCounters: [{ ...staticMethods }],
        workingDirectory,
      });

      expect(result.symbolCounts).toStrictEqual({ "Static Methods": 0 });
    });

    // `default` is a modifier keyword the matcher vocabulary has no name for,
    // and passing over it must not disturb the modifiers beside it.
    it("ignores modifier keywords a counter cannot ask for", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `export default class Foo {
           static build(): void {}
         }`,
        ],
      );

      const result = service.analyze({
        commentCounters: [],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [
          { ...staticMethods },
          {
            kinds: ["class"],
            label: "Exported Classes",
            modifiers: ["export"],
            patterns: [],
          },
        ],
        workingDirectory,
      });

      expect(result.symbolCounts["Static Methods"]).toBe(1);
      expect(result.symbolCounts["Exported Classes"]).toBe(1);
    });

    it("searches only the files a counter's patterns name", () => {
      const workingDirectory = stageSources(
        ["packages/one/src/foo.ts", "applications/two/src/foo.ts"],
        Array.from(
          { length: 2 },
          () => `class Foo { static build(): void {} }`,
        ),
      );

      const result = service.analyze({
        commentCounters: [],
        sourceFiles: ["packages/one/src/foo.ts", "applications/two/src/foo.ts"],
        symbolCounters: [{ ...staticMethods, patterns: ["packages/**"] }],
        workingDirectory,
      });

      expect(result.symbolCounts["Static Methods"]).toBe(1);
    });
  });

  describe("declaration comment length measurement", () => {
    /** One kind's counter, over a line budget, labeled by its own kind. */
    const counterFor = (
      kind: CodometerSymbolKind,
      maximumLines: number,
    ): CommentCounter => ({
      budget: {
        maximumCharacters: undefined,
        maximumLines,
        maximumWords: undefined,
        severity: "fail",
      },
      kind,
      label: kind,
      language: undefined,
    });

    /** Every declaration count. */
    const allCounters: CommentCounter[] = [
      counterFor("class", 6),
      counterFor("interface", 5),
      counterFor("method", 4),
      counterFor("property", 3),
      counterFor("function", 6),
      counterFor("enum", 6),
      counterFor("getter", 6),
      counterFor("setter", 6),
    ];

    /** Every measurement from `declarationCommentCounts`, flattened and unlabeled. */
    function flattenDeclarationComments(
      declarationCommentCounts: Record<string, CommentMeasurement[]>,
    ): CommentMeasurement[] {
      return Object.values(declarationCommentCounts).flat();
    }

    it("ignores a counter naming only a language, which the readers measure", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/** One two three four five six seven. */
         export class Foo {}`,
        ],
      );

      const result = service.analyze({
        commentCounters: [
          {
            budget: {
              maximumCharacters: undefined,
              maximumLines: undefined,
              maximumWords: 1,
              severity: "fail",
            },
            kind: undefined,
            label: "typescript-comments",
            language: "typescript",
          },
        ],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });

      expect(result.declarationCommentCounts).toStrictEqual({});
    });

    it("does nothing when no comment counter is given", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/**
          * A class.
          */
         export class Foo {}`,
        ],
      );

      const result = service.analyze({
        commentCounters: [],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });

      expect(
        flattenDeclarationComments(result.declarationCommentCounts),
      ).toStrictEqual([]);
    });

    it("measures a documented class, interface, function, method, and property under their limits", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/**
          * A class.
          */
         export class Foo {
           /**
            * A property.
            */
           value = 1;

           /**
            * A method.
            */
           run(): void {}
         }

         /**
          * An interface.
          */
         export interface Bar {}

         /**
          * A function.
          */
         export function greet(): void {}`,
        ],
      );

      const result = service.analyze({
        commentCounters: allCounters,
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });

      expect(
        flattenDeclarationComments(result.declarationCommentCounts).map(
          (measurement) => ({
            breached: measurement.breached,
            declaration: measurement.declaration,
            kind: measurement.kind,
          }),
        ),
      ).toStrictEqual(
        expect.arrayContaining([
          { breached: false, declaration: "Foo", kind: "class" },
          { breached: false, declaration: "value", kind: "property" },
          { breached: false, declaration: "run", kind: "method" },
          { breached: false, declaration: "Bar", kind: "interface" },
          { breached: false, declaration: "greet", kind: "function" },
        ]),
      );
    });

    it("marks a declaration whose comment exceeds its own counter's limit as breached", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/**
          * A class.
          * With far too many lines of explanation.
          */
         export class Foo {
           value = 1;
         }`,
        ],
      );

      const result = service.analyze({
        commentCounters: [counterFor("class", 2)],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });
      const [measurement] = result.declarationCommentCounts["class"] ?? [];

      expect(measurement?.breached).toBe(true);
      expect(measurement?.limit).toBe(2);
      expect(measurement?.kind).toBe("class");
    });

    it("measures characters instead of lines when configured", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/** Short. */
         export class Foo {}`,
        ],
      );

      const result = service.analyze({
        commentCounters: [
          {
            budget: {
              maximumCharacters: 1,
              maximumLines: undefined,
              maximumWords: undefined,
              severity: "fail",
            },
            kind: "class",
            label: "class",
            language: undefined,
          },
        ],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });
      const [measurement] = result.declarationCommentCounts["class"] ?? [];

      expect(measurement?.unit).toBe("characters");
      expect(measurement?.measured).toBe("/** Short. */".length);
    });

    it("measures words instead of lines when configured", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/**
          * This comment has exactly six words.
          */
         export class Foo {}`,
        ],
      );

      const result = service.analyze({
        commentCounters: [
          {
            budget: {
              maximumCharacters: undefined,
              maximumLines: undefined,
              maximumWords: 1,
              severity: "fail",
            },
            kind: "class",
            label: "class",
            language: undefined,
          },
        ],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });
      const [measurement] = result.declarationCommentCounts["class"] ?? [];

      expect(measurement?.unit).toBe("words");
      expect(measurement?.measured).toBe(6);
    });

    it("measures the JSDoc of a const, a type alias, and a property signature", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/**
          * A constant.
          */
         export const limit = 1;

         /**
          * A type alias.
          */
         export type Limit = number;

         export interface Shape {
           /**
            * A property signature.
            */
           width: number;
         }`,
        ],
      );

      const result = service.analyze({
        commentCounters: [
          counterFor("variable", 6),
          counterFor("type", 6),
          counterFor("signature", 6),
        ],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });

      expect(
        flattenDeclarationComments(result.declarationCommentCounts).map(
          (measurement) => ({
            declaration: measurement.declaration,
            kind: measurement.kind,
          }),
        ),
      ).toStrictEqual([
        { declaration: "limit", kind: "variable" },
        { declaration: "Limit", kind: "type" },
        { declaration: "width", kind: "signature" },
      ]);
    });

    it("measures a JSDoc block set apart by a blank line as the file header", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/**
          * What this file is for.
          */

         import { thing } from "thing";

         export const value = thing;`,
        ],
      );

      const result = service.analyze({
        commentCounters: [counterFor("file", 6), counterFor("variable", 6)],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });

      expect(
        flattenDeclarationComments(result.declarationCommentCounts).map(
          (measurement) => measurement.kind,
        ),
      ).toStrictEqual(["file"]);
    });

    it("does not read a declaration's own JSDoc as the file header", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/**
          * A class.
          */
         export class Foo {}`,
        ],
      );

      const result = service.analyze({
        commentCounters: [counterFor("file", 6), counterFor("class", 6)],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });

      expect(
        flattenDeclarationComments(result.declarationCommentCounts).map(
          (measurement) => measurement.kind,
        ),
      ).toStrictEqual(["class"]);
    });

    it("does not read a detached file header as the next declaration's JSDoc", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/**
          * What this file is for.
          */

         export class Foo {}`,
        ],
      );

      const result = service.analyze({
        commentCounters: [counterFor("file", 6), counterFor("class", 6)],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });

      expect(
        flattenDeclarationComments(result.declarationCommentCounts).map(
          (measurement) => measurement.kind,
        ),
      ).toStrictEqual(["file"]);
    });

    it("does not report a declaration with no JSDoc comment at all", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [`export class Foo {}`],
      );

      const result = service.analyze({
        commentCounters: allCounters,
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });

      expect(
        flattenDeclarationComments(result.declarationCommentCounts),
      ).toStrictEqual([]);
    });

    it("does not treat a plain block comment as JSDoc", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/* Not a doc comment. */
         export class Foo {}`,
        ],
      );

      const result = service.analyze({
        commentCounters: allCounters,
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });

      expect(
        flattenDeclarationComments(result.declarationCommentCounts),
      ).toStrictEqual([]);
    });

    it("reports the file and 1-indexed line of the declaration", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `// A leading line comment.

         /**
          * A class.
          */
         export class Foo {}`,
        ],
      );

      const result = service.analyze({
        commentCounters: [counterFor("class", 6)],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });
      const [measurement] = result.declarationCommentCounts["class"] ?? [];

      expect(measurement?.file).toBe("src/foo.ts");
      expect(measurement?.line).toBe(6);
    });

    it("measures a documented enum under its counter's limit", () => {
      const workingDirectory = stageSources(
        ["src/status.ts"],
        [
          `/**
          * A status.
          */
         export enum Status {
           Active,
           Inactive,
         }`,
        ],
      );

      const result = service.analyze({
        commentCounters: [counterFor("enum", 6)],
        sourceFiles: ["src/status.ts"],
        symbolCounters: [],
        workingDirectory,
      });
      const [measurement] = result.declarationCommentCounts["enum"] ?? [];

      expect(measurement).toMatchObject({
        breached: false,
        declaration: "Status",
        kind: "enum",
      });
    });

    it("measures a documented getter and setter under their counters' limits", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `export class Foo {
           /**
            * The value.
            */
           get value(): number {
             return 1;
           }

           /**
            * Sets the value.
            */
           set value(next: number) {}
         }`,
        ],
      );

      const result = service.analyze({
        commentCounters: [counterFor("getter", 6), counterFor("setter", 6)],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });

      expect(
        flattenDeclarationComments(result.declarationCommentCounts).map(
          (measurement) => ({
            breached: measurement.breached,
            declaration: measurement.declaration,
            kind: measurement.kind,
          }),
        ),
      ).toStrictEqual(
        expect.arrayContaining([
          { breached: false, declaration: "value", kind: "getter" },
          { breached: false, declaration: "value", kind: "setter" },
        ]),
      );
    });

    it("names an anonymous default-exported function as such", () => {
      const workingDirectory = stageSources(
        ["src/foo.ts"],
        [
          `/**
          * An anonymous function.
          */
         export default function (): void {}`,
        ],
      );

      const result = service.analyze({
        commentCounters: [counterFor("function", 6)],
        sourceFiles: ["src/foo.ts"],
        symbolCounters: [],
        workingDirectory,
      });
      const [measurement] = result.declarationCommentCounts["function"] ?? [];

      expect(measurement?.declaration).toBe("(anonymous)");
    });
  });
});
