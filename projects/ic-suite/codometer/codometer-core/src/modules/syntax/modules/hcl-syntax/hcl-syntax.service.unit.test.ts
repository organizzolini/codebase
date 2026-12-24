import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { HCL_VISITOR_KEYS, HclSyntaxError } from "./hcl-syntax.constants";
import { HclSyntaxService } from "./hcl-syntax.service";

import type { HclBlock, HclNode } from "./hcl-syntax.types";

describe(HclSyntaxService, () => {
  let service: HclSyntaxService;

  /** Every block of the nodes, outermost first. */
  function blocks(nodes: HclNode[]): HclBlock[] {
    return nodes.flatMap((node) =>
      node.type === "Block" ? [node, ...blocks(node.body)] : [],
    );
  }

  /** The kind and labels of every block the source declares. */
  function declared(source: string): string[] {
    return blocks(service.parse(source).body).map((block) =>
      [block.kind, ...block.labels].join(" "),
    );
  }

  beforeAll(async () => {
    const { instance } = await buildTestingModule(HclSyntaxService);

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(HclSyntaxService);

    expect(instance).toBeInstanceOf(HclSyntaxService);
  });

  it("names a resource by its kind and labels", () => {
    const source = 'resource "random_bytes" "secret" {}\n';

    expect(service.parse(source)).toStrictEqual({
      body: [
        {
          body: [],
          end: source.length - 1,
          kind: "resource",
          labels: ["random_bytes", "secret"],
          start: 0,
          type: "Block",
        },
      ],
      end: source.length,
      start: 0,
      type: "File",
    });
  });

  it("reads bare labels and one line blocks", () => {
    const source = 'variable region { default = "a" }\nlocals { a = 1 }\n';

    expect(declared(source)).toStrictEqual(["variable region", "locals"]);
  });

  it("spans an attribute over the whole of its value", () => {
    const source = "a = [\n  1,\n  2,\n] # trailing\nb = c == d\n";

    expect(service.parse(source).body).toStrictEqual([
      { end: source.indexOf(" #"), name: "a", start: 0, type: "Attribute" },
      {
        end: source.length - 1,
        name: "b",
        start: source.indexOf("b ="),
        type: "Attribute",
      },
    ]);
  });

  it.each([
    ["strings", 'a = "} {"\n b = "\\" }"'],
    [
      "interpolations",
      'a = "${merge({ x = "}" }, "${y}")}"\n b = "%{ if c }{%{ endif }"',
    ],
    ["escaped template openers", 'a = "$${ %%{ "'],
    ["comments", "# }\n// {\n/* }\n{ */\na = 1 /* } */"],
    ["here documents", "a = <<EOF\n}\n  EOF_NOT\nEOF\nb = <<-END\n  {\n  END"],
    ["object values", "a = {\n  b = { c = 1 }\n}"],
    ["CRLF line endings", "a = <<EOF\r\n}\r\nEOF\r\nb = 1 # }\r"],
    ["a marker starting a body line", "a = <<EOF\nEOF is the marker\n}\nEOF"],
    ["comments in templates", 'a = "${\n # }\n // \\" }\n 1}"'],
  ])("ignores braces in %s", (_, body) => {
    expect(declared(`locals {\n ${body}\n}\n`)).toStrictEqual(["locals"]);
  });

  it("reads identifiers holding combining marks", () => {
    expect(declared("cafe\u0301 {}")).toStrictEqual(["cafe\u0301"]);
  });

  it("nests blocks", () => {
    const source =
      'resource "a" "b" {\n  dynamic "c" {\n    content {}\n  }\n}';
    const [resource] = blocks(service.parse(source).body);

    expect(declared(source)).toStrictEqual([
      "resource a b",
      "dynamic c",
      "content",
    ]);
    expect(resource?.body).toHaveLength(1);
    expect(HCL_VISITOR_KEYS[resource?.type ?? "Block"]).toStrictEqual(["body"]);
    expect(resource?.end).toBe(source.length);
  });

  it("names the line of an unclosed block", () => {
    const parse = (): unknown => service.parse("a = 1\n\nlocals {\n  b {}\n");

    expect(parse).toThrow(HclSyntaxError);
    expect(parse).toThrow("Unclosed block on line 3");
  });

  it.each([
    ['a = "b\n', "Unterminated string on line 1"],
    ['a = "${b', "Unterminated string on line 1"],
    ["a = 1\n/* b", "Unterminated comment or heredoc on line 2"],
    ["a = <<EOF\nb\n", "Unterminated comment or heredoc on line 1"],
    ["a = [\n1\n", "Unclosed bracket on line 1"],
    ["a {\n}\n}\n", "Unexpected } on line 3"],
    ["a b\n", "Expected = or { on line 1"],
    ["a", "Expected = or { on line 1"],
    ["a { b }", "Expected = or { on line 1"],
    ["a b = 1", "Unexpected = on line 1"],
    ["= 1", "Unexpected = on line 1"],
    ["{}", "Unexpected { on line 1"],
    ["a ( )", "Unexpected ( on line 1"],
    ["a = )\nb = 2\n", "Unexpected ) on line 1"],
    ['a = ))\nresource "x" "y" {}\n', "Unexpected ) on line 1"],
    ["a = (]", "Unexpected ] on line 1"],
    ["a = [\n1\n}\n", "Unexpected } on line 3"],
  ])("refuses %j", (source, message) => {
    expect(() => service.parse(source)).toThrow(message);
  });
});
