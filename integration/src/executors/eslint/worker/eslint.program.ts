import fs from "node:fs";
import path from "node:path";

import _ from "lodash";
import ts from "typescript";

import {
  DECLARATION_PATTERN,
  DECLARED_MODULE_PATTERN,
  GLOBAL_PATTERN,
  MODULE_PATTERN,
  PACKAGE_PATTERN,
} from "../eslint.constants";

/** A project's TypeScript program, as far as a fingerprint needs it. */
export interface SourceProgram {
  /** Every source file `file` gets types from, itself included. */
  readonly closureOf: (file: string) => ReadonlySet<string>;
  /** The project's own files, without those they import from elsewhere. */
  readonly files: readonly string[];
  /** Files that change types in files that never import them. */
  readonly globals: readonly string[];
  readonly options: ts.CompilerOptions;
  /** Every installed package the program reaches, by its directory. */
  readonly packages: ReadonlySet<string>;
}

/** Lists a package's directory and those of all it depends on. */
type PackageFinder = (directory: string) => ReadonlySet<string>;

/** What each source file refers to. */
type SourceMap = ReadonlyMap<string, SourceReferences>;

/** What one source file refers to. */
interface SourceReferences {
  /** Packages whose types the file adds to with `declare module`. */
  readonly declared: readonly string[];
  readonly files: readonly string[];
  readonly global: boolean;
  readonly packages: readonly string[];
}

/** Finds the file that a name refers to, seen from another file. */
interface SourceResolver {
  readonly module: (name: string, file: string) => string | undefined;
  readonly types: (name: string, file: string) => string | undefined;
}

// 🌎 Public Functions

/** Reads the program a `tsconfig.json` describes, and `entry` even if outside it. */
export function readProgram(
  tsconfig: string,
  entry: string,
): SourceProgram | undefined {
  const parsed = ts.getParsedCommandLineOfConfigFile(tsconfig, undefined, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: () => {},
  });

  if (parsed === undefined) {
    return undefined;
  }

  const { fileNames, options } = parsed;
  const resolver = createResolver(options);
  const references = new Map<string, SourceReferences>();

  walk([...fileNames, entry], (file) => {
    const source = readReferences(file, resolver);

    references.set(file, source);

    return source.files;
  });

  const packagesOf = createPackageFinder();
  const ambient = ts
    .getAutomaticTypeDirectiveNames(options, ts.sys)
    .map((name) => resolver.types(name, tsconfig));

  return {
    closureOf: linkFiles(references, packagesOf),
    files: fileNames,
    globals: listGlobals(references),
    options,
    packages: listPackages(references, ambient, packagesOf),
  };
}

// 🔏 Private Functions

/** Finds a package and all it depends on, however deep. */
function createPackageFinder(): PackageFinder {
  const dependenciesOf = memoize(listDependencies);

  return memoize((directory) => walk([directory], dependenciesOf));
}

/** Resolves names the way TypeScript does under `options`. */
function createResolver(options: ts.CompilerOptions): SourceResolver {
  const cache = ts.createModuleResolutionCache(process.cwd(), (name) => name);

  return {
    module: (name, file) =>
      ts.resolveModuleName(name, file, options, ts.sys, cache).resolvedModule
        ?.resolvedFileName,
    types: (name, file) =>
      ts.resolveTypeReferenceDirective(name, file, options, ts.sys)
        .resolvedTypeReferenceDirective?.resolvedFileName,
  };
}

/** Whether a file changes types in files that never import it. */
function isGlobal(file: string, text: string): boolean {
  return (
    file.endsWith(".d.ts") ||
    GLOBAL_PATTERN.test(text) ||
    (DECLARATION_PATTERN.test(text) && !MODULE_PATTERN.test(text))
  );
}

/** Follows imports, and packages to the files that add to their types. */
function linkFiles(
  references: SourceMap,
  packagesOf: PackageFinder,
): SourceProgram["closureOf"] {
  const declarations = [...references].flatMap(([file, { declared }]) =>
    declared.map((name) => ({ file, name })),
  );
  const neighborsOf = memoize((file: string): readonly string[] => {
    const { files = [], packages = [] } = references.get(file) ?? {};
    const reached = new Set(
      packages.flatMap((directory) => [...packagesOf(directory)]),
    );

    return [
      ...files,
      ...declarations
        .filter(({ name }) => reached.has(name))
        .map((declaration) => declaration.file),
    ];
  });

  return (file) => walk([file], neighborsOf);
}

/** Finds the files that `names` spell out in full, extension included. */
function linkOtherFiles(names: readonly string[], file: string): string[] {
  return names
    .map((name) => path.resolve(path.dirname(file), name.replace(/\?.*$/v, "")))
    .filter((name) => fs.statSync(name, { throwIfNoEntry: false })?.isFile());
}

/** Lists the packages installed for one package. */
function listDependencies(directory: string): string[] {
  const modules = PACKAGE_PATTERN.exec(directory)?.groups?.["modules"] ?? "";

  // An optional dependency this machine skipped leaves a dangling link.
  return fs
    .globSync(["[!@.]*", "@*/*"], { cwd: modules })
    .map((name) => path.join(modules, name))
    .filter((name) => fs.existsSync(name))
    .map((name) => fs.realpathSync(name));
}

/** Lists the files that change types in files that never import them. */
function listGlobals(references: SourceMap): string[] {
  return [...references.keys()].filter((file) => references.get(file)?.global);
}

/** Lists every package a program reaches, through imports or by itself. */
function listPackages(
  references: SourceMap,
  ambient: readonly (string | undefined)[],
  packagesOf: PackageFinder,
): ReadonlySet<string> {
  return new Set(
    [
      ...toPackages(ambient),
      ...[...references.values()].flatMap(({ packages }) => packages),
    ].flatMap((directory) => [...packagesOf(directory)]),
  );
}

/** Remembers a function's answer for each argument. */
function memoize<Value>(
  compute: (key: string) => Value,
): (key: string) => Value {
  const known = new Map<string, { readonly value: Value }>();

  return (key) => {
    const answer = known.get(key) ?? { value: compute(key) };

    known.set(key, answer);

    return answer.value;
  };
}

/** Reads what one file refers to. */
function readReferences(
  file: string,
  resolver: SourceResolver,
): SourceReferences {
  const text = fs.readFileSync(file, "utf8");
  const { importedFiles, referencedFiles, typeReferenceDirectives } =
    ts.preProcessFile(text);
  const names = _.map(importedFiles, "fileName");
  const resolved = names.map((name) => resolver.module(name, file));
  const types = typeReferenceDirectives.map(({ fileName }) =>
    resolver.types(fileName, file),
  );
  const declared = [...text.matchAll(DECLARED_MODULE_PATTERN)].map((match) =>
    resolver.module(match.groups?.["name"] ?? "", file),
  );
  // TypeScript resolves no stylesheet, but a rule reports a missing one.
  const others = [...names, ..._.map(referencedFiles, "fileName")];

  return {
    declared: toPackages(declared),
    files: [
      ..._.compact(resolved).filter((name) => !PACKAGE_PATTERN.test(name)),
      ...linkOtherFiles(others, file),
    ],
    global:
      isGlobal(file, text) || toPackages(declared).length < declared.length,
    packages: toPackages([...resolved, ...types]),
  };
}

/** The directories of the installed packages that `files` belong to. */
function toPackages(files: readonly (string | undefined)[]): string[] {
  return files
    .map((file) => PACKAGE_PATTERN.exec(file ?? "")?.[0])
    .filter((directory) => directory !== undefined);
}

/** Everything reachable from `entries`, themselves included. */
function walk(
  entries: readonly string[],
  neighborsOf: (entry: string) => readonly string[],
): ReadonlySet<string> {
  const seen = new Set(entries);

  // A set visits what is added while it is walked, so this follows every link.
  for (const entry of seen) {
    for (const neighbor of neighborsOf(entry)) {
      seen.add(neighbor);
    }
  }

  return seen;
}
