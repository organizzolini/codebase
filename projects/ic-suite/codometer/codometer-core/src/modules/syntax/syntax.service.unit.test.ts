import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { HclSyntaxService } from "./modules/hcl-syntax/hcl-syntax.service";
import { ScriptSyntaxService } from "./modules/script-syntax/script-syntax.service";
import { SyntaxParseError } from "./syntax.constants";
import { SyntaxService } from "./syntax.service";

import type { SyntaxTree } from "./syntax.types";

describe(SyntaxService, () => {
  let service: SyntaxService;

  /** The tree of a source that has one. */
  function parse(filePath: string, source: string): SyntaxTree {
    const tree = service.parse(filePath, source);

    if (tree === undefined) {
      throw new Error(`No tree for ${filePath}`);
    }

    return tree;
  }

  /** The text each match of a selector spans. */
  function spans(
    source: string,
    selector: string,
    filePath = "sample.ts",
  ): string[] {
    return service
      .query(parse(filePath, source), selector)
      .map(({ end, start }) => source.slice(start, end));
  }

  beforeAll(async () => {
    const { instance } = await buildTestingModule(SyntaxService, {
      providers: [HclSyntaxService, ScriptSyntaxService],
    });
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SyntaxService, {
      providers: [HclSyntaxService, ScriptSyntaxService],
    });

    expect(instance).toBeInstanceOf(SyntaxService);
  });

  it("parses HCL into its tree", () => {
    expect(service.parseHcl("locals {}").body).toMatchObject([
      { kind: "locals", type: "Block" },
    ]);
  });

  it.each(["ts", "tsx", "mts", "cts", "js", "jsx", "mjs", "cjs"])(
    "parses a .%s file",
    (extension) => {
      expect(
        spans("const a = 1;", "VariableDeclarator", `a.${extension}`),
      ).toStrictEqual(["const a = 1;"]);
    },
  );

  it.each(["tsx", "js", "jsx", "mjs", "cjs"])(
    "reads JSX in a .%s file",
    (extension) => {
      expect(spans("f(<a />);", "JSXElement", `a.${extension}`)).toStrictEqual([
        "<a />",
      ]);
    },
  );

  it("reads a CommonJS file's top level return", () => {
    expect(spans("return 1;", "ReturnStatement", "a.cjs")).toStrictEqual([
      "return 1;",
    ]);
  });

  it.each(["hcl", "tf", "tfvars"])("parses a .%s file", (extension) => {
    expect(parse(`a.${extension}`, "locals {}").language).toBe("hcl");
  });

  it("has no tree for a language it cannot read", () => {
    expect(service.parse("README.md", "# Title {")).toBeUndefined();
  });

  it.each([
    ["broken.ts", "const a = 1;\nclass {\n", "broken.ts"],
    ["broken.tf", "a {\n", "broken.tf"],
  ])("throws for a broken %s, naming it", (filePath, source) => {
    const read = (): unknown => service.parse(filePath, source);

    expect(read).toThrow(SyntaxParseError);
    expect(read).toThrow(new RegExp(String.raw`^${filePath}: .+ on line \d`));
  });

  it.each([
    ["before", "@A() export class B {}"],
    ["after", "export @A() class B {}"],
    ["after a default", "export default @A() class B {}"],
  ])("spans a class decorated %s its export", (_, source) => {
    const selector =
      "ClassDeclaration:has(> Decorator[expression.callee.name='A'])";

    expect(spans(`x();\n${source}\ny();`, selector)).toStrictEqual([source]);
  });

  it.each(["ExportNamedDeclaration", "Program > *"])(
    "spans a decorated export that %s hits from its decorator",
    (selector) => {
      const source = "@A() export class B {}";

      expect(spans(source, selector)).toStrictEqual([source]);
    },
  );

  it("searches one item, ancestors in the selector included", () => {
    const source = '@A("b") class B {}\n@A("c") export class C {}';
    const tree = parse("a.ts", source);
    const names = service
      .query(tree, "ClassDeclaration")
      .map((item) =>
        service
          .query(
            tree,
            "Decorator > CallExpression > Literal.arguments:first-child",
            item,
          )
          .map(({ node }) => service.readValue(node)),
      );

    expect(names).toStrictEqual([["b"], ["c"]]);
  });

  it("hits the item's own node with the item's own span", () => {
    const tree = parse("a.ts", "export const a = 1;");
    const [item] = service.query(tree, "VariableDeclarator");

    expect(service.query(tree, "VariableDeclarator", item)).toStrictEqual([
      item,
    ]);
  });

  it("searches within a Terraform block", () => {
    const tree = parse("a.tf", "a {\n b {}\n}\nc {\n d {}\n}\n");
    const [first] = service.query(tree, "Block[kind='a']");

    expect(
      service.query(tree, "Block > Block", first).map(({ node }) => node),
    ).toMatchObject([{ kind: "b" }]);
  });

  it("ends a span where its export ends", () => {
    expect(spans("export default make();", "CallExpression")).toStrictEqual([
      "export default make();",
    ]);
  });

  it.each([
    ["const a = 1;", ["const a = 1;"]],
    ["export const a = 1;", ["export const a = 1;"]],
    ["export const a = 1, b = 2;", ["a = 1", "b = 2"]],
  ])("gives a variable its statement when alone: %s", (source, expected) => {
    expect(spans(source, "VariableDeclarator")).toStrictEqual(expected);
  });

  it("finds a method by its decorator", () => {
    const source = "class A {\n  @Query() b() {}\n  c() {}\n}";
    const selector =
      "MethodDefinition:has(> Decorator[expression.callee.name='Query'])";

    expect(spans(source, selector)).toStrictEqual(["@Query() b() {}"]);
  });

  it("finds a call by an aliased name through a regular expression", () => {
    const source = "createServerFn();\ncreateServerFunction();\ncreate();";
    const selector = "CallExpression[callee.name=/^createServerF(n|unction)$/]";

    expect(spans(source, selector)).toStrictEqual([
      "createServerFn()",
      "createServerFunction()",
    ]);
  });

  it("returns a comma separated selector's matches in source order", () => {
    const source = "f();\nclass A {}\ng();\nclass B {}";

    expect(spans(source, "ClassDeclaration, CallExpression")).toStrictEqual([
      "f()",
      "class A {}",
      "g()",
      "class B {}",
    ]);
  });

  it("spans text that follows characters outside ASCII", () => {
    const source = 'const a = "é 🟢";\nclass Foo {}';

    expect(spans(source, "ClassDeclaration")).toStrictEqual(["class Foo {}"]);
  });

  it("finds a Terraform resource", () => {
    const source = 'locals {}\nresource "a" "b" {}\n';

    expect(spans(source, "Block[kind='resource']", "a.tf")).toStrictEqual([
      'resource "a" "b" {}',
    ]);
  });

  it.each([
    ["a string", "Literal", 'a("b")', "b"],
    ["a number", "Literal", "a(1)", "1"],
    ["a boolean", "Literal", "a(true)", "true"],
    ["a big integer", "Literal", "a(2n)", "2"],
    ["null", "Literal", "a(null)", undefined],
    ["a regular expression", "Literal", "a(/b/)", undefined],
    ["an identifier", "CallExpression > Identifier", "a()", "a"],
    ["a private name", "PrivateIdentifier", "class A { #b() {} }", "b"],
    ["a JSX name", "JSXIdentifier", "<b />", "b"],
    ["anything else", "CallExpression", "a()", undefined],
  ])("reads the value of %s", (_, selector, source, expected) => {
    const [match] = service.query(parse("a.tsx", source), selector);

    expect(match && service.readValue(match.node)).toBe(expected);
  });

  it("removes every import declaration and nothing else", () => {
    const source = [
      "// import these",
      "import {",
      "  a,",
      "  b,",
      '} from "c";',
      'import type { D } from "d";  ',
      'import e = require("e");',
      "export import f = e.f;",
      'const g = "import h";',
      'const i = await import("i");',
      'export * from "j";',
      "",
    ].join("\r\n");

    expect(service.withoutImports(parse("a.ts", source))).toBe(
      [
        "// import these",
        'const g = "import h";',
        'const i = await import("i");',
        'export * from "j";',
        "",
      ].join("\r\n"),
    );
  });

  it("removes an import that shares its line", () => {
    const tree = parse("a.ts", 'import "a"; b(); // c');

    expect(service.withoutImports(tree)).toBe(" b(); // c");
  });

  it("leaves a Terraform source whole", () => {
    expect(service.withoutImports(parse("a.tf", "import {}\n"))).toBe(
      "import {}\n",
    );
  });
});
