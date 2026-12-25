import { existsSync, globSync, readFileSync } from "node:fs";
import path from "node:path";

import postcss from "postcss";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const project = path.resolve(import.meta.dirname, "../..");
const shared = path.resolve(project, "../../common/presentation/src");
const styles = path.join(import.meta.dirname, "application.css");

/** The paths the stylesheet tells Tailwind not to read, with their lines. */
const leftOut: { line: string; path: string }[] = [];

postcss.parse(readFileSync(styles, "utf8")).walkAtRules("source", (rule) => {
  const target = /^not\s+"(.+)"$/.exec(rule.params)?.[1];

  if (target !== undefined) {
    leftOut.push({
      line: `@source not "${target}";`,
      path: path.resolve(import.meta.dirname, target),
    });
  }
});

/** Every source file the application ships or draws from the shared package. */
function findDrawnFiles(): Set<string> {
  const directory = path.join(project, "configuration");
  const { options } = ts.parseJsonConfigFileContent(
    ts.readConfigFile(path.join(directory, "tsconfig.json"), (file) =>
      ts.sys.readFile(file),
    ).config,
    ts.sys,
    directory,
  );
  const roots = globSync("src/**/*.{ts,tsx}", { cwd: project })
    .filter((file) => !/\.(fixtures|test)\./.test(file))
    .map((file) => path.join(project, file));
  const host = ts.createCompilerHost(options);
  const readSourceFile = host.getSourceFile.bind(host);
  // Reading every package's types is most of the work, and none is ever drawn.
  host.getSourceFile = (file, ...settings) =>
    file.includes("/node_modules/")
      ? undefined
      : readSourceFile(file, ...settings);
  const program = ts.createProgram(roots, options, host);
  const checker = program.getTypeChecker();

  /** The file declaring what a name or module path stands for. */
  const declaringFile = (node: ts.Node): ts.SourceFile | undefined => {
    let symbol = checker.getSymbolAtLocation(node);

    if (symbol && symbol.flags & ts.SymbolFlags.Alias) {
      symbol = checker.getAliasedSymbol(symbol);
    }

    return symbol && symbol.flags & ts.SymbolFlags.Value
      ? symbol.declarations?.[0]?.getSourceFile()
      : undefined;
  };

  /** The files a node needs at run time: type-only imports draw nothing. */
  const dependencies = (node: ts.Node): (ts.SourceFile | undefined)[] => {
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;

      if (!clause) return [declaringFile(node.moduleSpecifier)];
      if (ts.isTypeOnlyImportOrExportDeclaration(clause)) return [];

      const bindings = clause.namedBindings;
      const names =
        bindings && ts.isNamedImports(bindings)
          ? bindings.elements
              .filter((element) => !element.isTypeOnly)
              .map((element) => element.name)
          : [];

      return [
        ...[...(clause.name ? [clause.name] : []), ...names].map((name) =>
          declaringFile(name),
        ),
        ...(bindings && ts.isNamespaceImport(bindings)
          ? [declaringFile(node.moduleSpecifier)]
          : []),
      ];
    }

    if (ts.isExportDeclaration(node)) {
      return node.isTypeOnly || !node.moduleSpecifier
        ? []
        : [declaringFile(node.moduleSpecifier)];
    }

    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword
    ) {
      return node.arguments.map((argument) => declaringFile(argument));
    }

    return node.getChildren().flatMap((child) => dependencies(child));
  };

  const drawn = new Set(roots);

  // A set's iteration also visits what is added to it on the way.
  for (const file of drawn) {
    const source = program.getSourceFile(file);

    for (const target of source ? dependencies(source) : []) {
      const found = target?.fileName;

      if (found?.startsWith(shared) || found?.startsWith(`${project}/src/`)) {
        drawn.add(found);
      }
    }
  }

  return drawn;
}

describe("application.css", () => {
  it("leaves out only paths that exist", () => {
    expect(
      leftOut
        .filter((entry) => !existsSync(entry.path))
        .map(({ line }) => line),
    ).toStrictEqual([]);
  });

  it("draws no component it leaves out of the stylesheet", () => {
    const drawn = [...findDrawnFiles()];

    expect(leftOut).not.toHaveLength(0);
    // Guards against the walk resolving nothing and passing for that reason.
    expect(drawn.filter((file) => file.startsWith(shared))).not.toHaveLength(0);
    expect(
      leftOut.flatMap((entry) => {
        // The first file found is the one an import leads to most directly.
        const file = drawn.find(
          (name) => name === entry.path || name.startsWith(`${entry.path}/`),
        );

        return file === undefined
          ? []
          : [
              `${path.relative(shared, file)} is drawn: remove \`${entry.line}\` from src/styles/application.css`,
            ];
      }),
    ).toStrictEqual([]);
  }, 60_000);
});
