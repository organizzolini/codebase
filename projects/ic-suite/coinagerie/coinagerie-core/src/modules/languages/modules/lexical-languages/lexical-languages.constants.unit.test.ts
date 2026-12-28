import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LexicalLanguagesService } from "./lexical-languages.service";
import { ScannerModule } from "./modules/scanner/scanner.module";

describe("lexical languages", () => {
  let service: LexicalLanguagesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(LexicalLanguagesService, {
      imports: [ScannerModule],
    }));
  });

  describe("css", () => {
    it.each([
      ["a rule", ".card { color: red; }", ["card", "color", "red"]],
      ["a hyphenated property", "a { font-size: 1rem }", ["a", "font-size"]],
      [
        "a custom property",
        ":root { --accent-color: blue }",
        ["root", "--accent-color", "blue"],
      ],
      [
        "a custom property use",
        "a { color: var(--accent-color) }",
        ["a", "color", "var", "--accent-color"],
      ],
      [
        "a vendor prefix",
        "a { -webkit-box-shadow: none }",
        ["a", "-webkit-box-shadow", "none"],
      ],
      ["an at-rule", "@media screen { a {} }", ["media", "screen", "a"]],
      [
        "a block comment",
        "a { /* hidden words */ color: red }",
        ["a", "color", "red"],
      ],
      ["an unterminated comment", "a /* hidden", ["a"]],
      [
        "a double quoted string",
        'a::before { content: "hidden words" }',
        ["a", "before", "content"],
      ],
      [
        "a single quoted string",
        "a { content: 'hidden words' }",
        ["a", "content"],
      ],
      [
        "an escaped quote",
        String.raw`a { content: "say \"hidden\"" } b`,
        ["a", "content", "b"],
      ],
      ["a quoted attribute value", 'a[href="hidden"] { }', ["a", "href"]],
      [
        "an unterminated string",
        'a { content: "hidden\n} b',
        ["a", "content", "b"],
      ],
      [
        "an unquoted url",
        "a { background: url(images/hidden-path.png) }",
        ["a", "background"],
      ],
      [
        "an unquoted url with spaces",
        "a { background: url( images/hidden.png ) }",
        ["a", "background"],
      ],
      [
        "an uppercase url",
        "a { background: URL(hidden.png) }",
        ["a", "background"],
      ],
      [
        "an unterminated url",
        "a { background: url(hidden",
        ["a", "background"],
      ],
      [
        "a quoted url",
        'a { background: url("hidden.png") }',
        ["a", "background", "url"],
      ],
      ["a name that ends like url", "a { b: curl(1) }", ["a", "b", "curl"]],
      ["a six digit hexadecimal color", "a { color: #abcdef }", ["a", "color"]],
      ["a three digit hexadecimal color", "a { color: #fab }", ["a", "color"]],
      ["a four digit hexadecimal color", "a { color: #fabc }", ["a", "color"]],
      [
        "an eight digit hexadecimal color",
        "a { color: #abcdef12 }",
        ["a", "color"],
      ],
      ["an id selector", "#header { }", ["header"]],
      [
        "an id selector that is longer than a color",
        "#abcdefgh { }",
        ["abcdefgh"],
      ],
      ["a length", "a { margin: -10px 1.5em .5rem }", ["a", "margin"]],
      ["a name with digits", "h1 { }", ["h1"]],
      ["a non-ascii name", ".café { }", ["café"]],
      ["nothing", "", []],
    ])("reads %s", (_name, source, expected) => {
      expect(service.tokenizerFor(".css")?.(source, "")).toStrictEqual(
        expected,
      );
    });
  });

  describe("hcl", () => {
    it.each([
      ["an attribute", "region = var.region", ["region", "var", "region"]],
      ["a hyphenated name", "my-bucket = 1", ["my-bucket"]],
      ["a hash comment", "a = 1 # hidden words", ["a"]],
      ["a slash comment", "a = 1 // hidden words", ["a"]],
      ["a block comment", "a = 1 /* hidden\nwords */ b = 2", ["a", "b"]],
      ["an unterminated block comment", "a /* hidden", ["a"]],
      ["a string value", 'name = "hidden words"', ["name"]],
      ["an interpolation", 'name = "${var.hidden}"', ["name"]],
      ["an escaped quote", String.raw`a = "say \"hidden\"" b = 1`, ["a", "b"]],
      ["an unterminated string", 'a = "hidden\nb = 1', ["a", "b"]],
      [
        "a block header with labels",
        'resource "aws_instance" "web" {\n  ami = "x"\n}',
        ["resource", "aws_instance", "web", "ami"],
      ],
      [
        "a block header with one label",
        'variable "region" {}',
        ["variable", "region"],
      ],
      ["a block header with no label", "locals {\n  a = 1\n}", ["locals", "a"]],
      ["an object key", 'tags = { "Name" = "web" }', ["tags", "Name"]],
      [
        "a key with spaces before the equals",
        'tags = { "Name"  = "web" }',
        ["tags", "Name"],
      ],
      ["a value in a list", 'names = ["a", "b"]', ["names"]],
      [
        "an equality comparison",
        'enabled = var.mode == "hidden"',
        ["enabled", "var", "mode"],
      ],
      [
        "a for expression value",
        'map = { for k in keys : k => "hidden" }',
        ["map", "for", "k", "in", "keys", "k"],
      ],
      ["a here-document", "a = <<EOT\nhidden words\nEOT\nb = 1", ["a", "b"]],
      [
        "an indented here-document",
        "a = <<-EOT\n  hidden\n  EOT\nb = 1",
        ["a", "b"],
      ],
      ["an unterminated here-document", "a = <<EOT\nhidden", ["a"]],
      ["a number literal", "count = 0x10 + 3", ["count"]],
      [
        "a string after a block name that is not a label",
        'a = b "hidden"',
        ["a", "b"],
      ],
      ["nothing", "", []],
    ])("reads %s", (_name, source, expected) => {
      expect(service.tokenizerFor(".tf")?.(source, "")).toStrictEqual(expected);
    });
  });

  describe("json", () => {
    it.each([
      ["a key and its value", '{"name": "hidden"}', ["name"]],
      ["a key with no space before the colon", '{"name":"hidden"}', ["name"]],
      ["a key with a space before the colon", '{"name" : 1}', ["name"]],
      ["a key whose colon is on the next line", '{"name"\n: 1}', ["name"]],
      ["nested keys", '{"outer": {"inner": 1}}', ["outer", "inner"]],
      ["an array of strings", '{"files": ["a", "b"]}', ["files"]],
      ["an array of objects", '[{"id": 1}, {"id": 2}]', ["id", "id"]],
      [
        "a literal and a number value",
        '{"a": true, "b": null, "c": 1.5e3}',
        ["a", "b", "c"],
      ],
      ["a string value that holds a colon", '{"a": "x: y"}', ["a"]],
      [
        "an escaped quote in a key",
        String.raw`{"a\"b": 1}`,
        [String.raw`a\"b`],
      ],
      [
        "an escaped quote in a value",
        String.raw`{"a": "say \"hidden\"", "b": 1}`,
        ["a", "b"],
      ],
      ["a line comment", '{\n// hidden words\n"a": 1}', ["a"]],
      ["a block comment", '{/* "hidden": 1 */ "a": 1}', ["a"]],
      ["an unterminated block comment", '{"a": 1 /* hidden', ["a"]],
      ["an empty key", '{"": 1}', []],
      ["an unterminated string", '{"a": "hidden', ["a"]],
      [
        "an unterminated string that ends at its line",
        '{"a": "hidden\n"b": 1}',
        ["a", "b"],
      ],
      ["a bare top-level string", '"hidden"', []],
      ["nothing", "", []],
    ])("reads %s", (_name, source, expected) => {
      expect(service.tokenizerFor(".json")?.(source, "")).toStrictEqual(
        expected,
      );
    });

    it("reads a long minified document in linear time", () => {
      const keys = Array.from(
        { length: 50_000 },
        (_unused, index) => `"k${String(index)}":1`,
      );

      expect(
        service.tokenizerFor(".json")?.(`{${keys.join(",")}}`, ""),
      ).toHaveLength(50_000);
    }, 10_000);
  });

  describe("python", () => {
    it.each([
      ["a bare name", "value = 1", ["value"]],
      [
        "a function and its parameters",
        "def make(left, right):",
        ["def", "make", "left", "right"],
      ],
      ["a comment", "value = 1  # hidden words", ["value"]],
      ["a comment on its own line", "# only comment\nname", ["name"]],
      ["a double quoted string", 'name = "hidden words"', ["name"]],
      ["a single quoted string", "name = 'hidden words'", ["name"]],
      [
        "an escaped quote",
        String.raw`name = "say \"hidden\" now"; after`,
        ["name", "after"],
      ],
      [
        "a triple quoted docstring",
        'def f():\n    """Hidden\n    words."""\n    return',
        ["def", "f", "return"],
      ],
      [
        "a triple single quoted string",
        "x = '''hidden\nwords'''\ny",
        ["x", "y"],
      ],
      ["an unterminated triple quote", 'x = """hidden', ["x"]],
      [
        "an unterminated string stops at the line",
        'x = "hidden\ny',
        ["x", "y"],
      ],
      ["a raw string prefix", 'path = r"hidden"', ["path"]],
      ["a bytes string prefix", 'data = rb"hidden"', ["data"]],
      ["an f-string prefix", 'text = f"{hidden}"', ["text"]],
      ["a name that ends like a prefix", 'bar"x"', ["bar"]],
      [
        "a quoted dictionary key",
        'config = {"retryCount": 3}',
        ["config", "retryCount"],
      ],
      [
        "a single quoted dictionary key",
        "config = {'retryCount': 3}",
        ["config", "retryCount"],
      ],
      [
        "a quoted value after a key",
        'config = {"key": "value"}',
        ["config", "key"],
      ],
      ["a string not followed by a separator", 'print("hello")', ["print"]],
      [
        "a compared string",
        'if kind == "circle":\n    pass',
        ["if", "kind", "pass"],
      ],
      ["an elif string", 'elif mode != "fast":', ["elif", "mode"]],
      ["a matched string", 'case "circle":', ["case"]],
      ["a number literal", "x = 0x1F + 10e3", ["x"]],
      ["an underscore name", "_private_name = 1", ["_private_name"]],
      ["a non-ascii name", "café = 1", ["café"]],
      ["an empty quoted key", 'x = {"": 1}', ["x"]],
      ["nothing", "", []],
      ["repeats kept", "a = a", ["a", "a"]],
    ])("reads %s", (_name, source, expected) => {
      expect(service.tokenizerFor(".py")?.(source, "")).toStrictEqual(expected);
    });
  });

  describe("shell", () => {
    it.each([
      ["a command", "echo done", ["echo", "done"]],
      ["a variable", "name=value", ["name", "value"]],
      ["a comment line", "# hidden words\nrun", ["run"]],
      ["a trailing comment", "run # hidden words", ["run"]],
      ["a comment after a semicolon", "run;# hidden", ["run"]],
      ["a hash inside a word", "echo a#b", ["echo", "a", "b"]],
      ["the argument count", "echo $# done", ["echo", "done"]],
      ["a length expansion", "echo ${#name}", ["echo", "name"]],
      ["a single quoted string", "echo 'hidden words'", ["echo"]],
      ["a double quoted string", 'echo "hidden words"', ["echo"]],
      [
        "an escaped quote",
        String.raw`echo "say \"hidden\" now" after`,
        ["echo", "after"],
      ],
      ["an escaped hash", String.raw`echo \# hidden`, ["echo", "hidden"]],
      [
        "an ansi-c string",
        String.raw`echo $'it\'s hidden' after`,
        ["echo", "after"],
      ],
      ["an unterminated string", 'echo "hidden', ["echo"]],
      [
        "a here-document",
        "cat <<EOF\nhidden words\nEOF\nafter",
        ["cat", "after"],
      ],
      [
        "a quoted here-document delimiter",
        "cat <<'END'\nhidden $words\nEND\nafter",
        ["cat", "after"],
      ],
      [
        "an indented here-document",
        "cat <<-EOT\n\thidden\n\tEOT\nafter",
        ["cat", "after"],
      ],
      ["an empty here-document", "cat <<EOF\nEOF\nafter", ["cat", "after"]],
      [
        "an unterminated here-document is not one",
        "cat <<EOF\nword",
        ["cat", "EOF", "word"],
      ],
      [
        "an arithmetic shift",
        "x=$((1 << shift))\necho after",
        ["x", "shift", "echo", "after"],
      ],
      ["a here-string", 'cat <<<"hidden" after', ["cat", "after"]],
      [
        "an associative array key",
        'declare -A map=(["retryCount"]=3)',
        ["declare", "A", "map", "retryCount"],
      ],
      ["a quoted array key", 'map["retryCount"]=3', ["map", "retryCount"]],
      ["a number literal", "exit 0 && sleep 10s", ["exit", "sleep"]],
      [
        "a command substitution",
        "x=$(git rev-parse HEAD)",
        ["x", "git", "rev", "parse", "HEAD"],
      ],
      ["nothing", "", []],
    ])("reads %s", (_name, source, expected) => {
      expect(service.tokenizerFor(".sh")?.(source, "")).toStrictEqual(expected);
    });
  });

  describe("sql", () => {
    it.each([
      ["a select", "SELECT id FROM users", ["SELECT", "id", "FROM", "users"]],
      [
        "a line comment",
        "SELECT 1 -- hidden words\nFROM t",
        ["SELECT", "FROM", "t"],
      ],
      ["a block comment", "SELECT /* hidden\nwords */ id", ["SELECT", "id"]],
      ["an unterminated block comment", "id /* hidden", ["id"]],
      ["a string literal", "WHERE name = 'hidden words'", ["WHERE", "name"]],
      ["a doubled quote escape", "x = 'it''s hidden' AND y", ["x", "AND", "y"]],
      ["an unterminated string", "x = 'hidden", ["x"]],
      [
        "a string prefix",
        "x = E'hidden' OR N'hidden' OR X'1F'",
        ["x", "OR", "OR"],
      ],
      [
        "a double quoted identifier",
        'SELECT "OrderTotal" FROM t',
        ["SELECT", "OrderTotal", "FROM", "t"],
      ],
      [
        "a doubled quote inside an identifier",
        'SELECT "a""b"',
        ["SELECT", 'a""b'],
      ],
      [
        "a backtick quoted identifier",
        "SELECT `user_id` FROM t",
        ["SELECT", "user_id", "FROM", "t"],
      ],
      ["an empty quoted identifier", 'SELECT ""', ["SELECT"]],
      [
        "a dollar quoted body",
        "AS $$ hidden words $$ LANGUAGE sql",
        ["AS", "LANGUAGE", "sql"],
      ],
      [
        "a tagged dollar quoted body",
        "AS $body$ hidden $$ words $body$ END",
        ["AS", "END"],
      ],
      ["an unterminated dollar quote", "AS $$ hidden", ["AS"]],
      ["a positional parameter", "WHERE id = $1", ["WHERE", "id"]],
      ["a number literal", "LIMIT 10 OFFSET 0x1F", ["LIMIT", "OFFSET"]],
      ["a dollar inside a name", "SELECT a$b", ["SELECT", "a$b"]],
      ["a string followed by a colon", "x = 'key': y", ["x", "y"]],
      ["nothing", "", []],
    ])("reads %s", (_name, source, expected) => {
      expect(service.tokenizerFor(".sql")?.(source, "")).toStrictEqual(
        expected,
      );
    });
  });

  describe("toml", () => {
    it.each([
      ["a bare key", 'name = "hidden"', ["name"]],
      ["a hyphenated key", "max-retries = 3", ["max-retries"]],
      ["a comment", "a = 1 # hidden words", ["a"]],
      ["a comment on its own line", "# hidden\na = 1", ["a"]],
      ["a table header", "[server]\nport = 1", ["server", "port"]],
      ["a dotted table header", "[server.limits]", ["server", "limits"]],
      ["an array table header", "[[products]]\nname = 1", ["products", "name"]],
      ["a quoted key", '"quoted key" = 1', ["quoted key"]],
      ["a single quoted key", "'quoted key' = 1", ["quoted key"]],
      ["a quoted key in a dotted path", 'a."b".c = 1', ["a", "b", "c"]],
      [
        "a quoted segment of a table header",
        '[servers."alpha"]',
        ["servers", "alpha"],
      ],
      [
        "a quoted first segment of a table header",
        '["alpha".beta]',
        ["alpha", "beta"],
      ],
      [
        "a quoted last segment of an array table header",
        '[[servers."alpha"]]',
        ["servers", "alpha"],
      ],
      ["a string array value", 'files = ["a.ts", "b.ts"]', ["files"]],
      ["a one element array value", 'files = ["a.ts"]', ["files"]],
      [
        "a string array on a line of its own",
        'files = [\n  "a.ts",\n  "b.ts",\n]',
        ["files"],
      ],
      [
        "an inline table",
        'point = { x = 1, "y-axis" = 2 }',
        ["point", "x", "y-axis"],
      ],
      ["a basic string value", 'a = "hidden words"', ["a"]],
      ["an escaped quote", 'a = "say \\"hidden\\""\nb = 1', ["a", "b"]],
      ["a literal string value", "a = 'hidden words'", ["a"]],
      [
        "a multi-line basic string",
        'a = """\nhidden\nwords\n"""\nb = 1',
        ["a", "b"],
      ],
      [
        "a multi-line literal string",
        "a = '''\nhidden\nwords\n'''\nb = 1",
        ["a", "b"],
      ],
      ["an unterminated multi-line string", 'a = """hidden', ["a"]],
      ["an unterminated string", 'a = "hidden\nb = 1', ["a", "b"]],
      ["a date and time", "when = 1979-05-27T07:32:00Z", ["when"]],
      ["a float and an integer", "a = 3.14\nb = 1_000", ["a", "b"]],
      ["a boolean", "enabled = true", ["enabled", "true"]],
      ["nothing", "", []],
    ])("reads %s", (_name, source, expected) => {
      expect(service.tokenizerFor(".toml")?.(source, "")).toStrictEqual(
        expected,
      );
    });
  });
});
