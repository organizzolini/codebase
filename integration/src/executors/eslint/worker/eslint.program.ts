import fs from "node:fs";
import path from "node:path";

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

/** What one source file refers to. */
interface SourceReferences {
  /** Packages whose types the file adds to with `declare module`. */
  readonly declared: readonly string[];
  readonly files: readonly string[];
  readonly global: boolean;
  readonly packages: readonly string[];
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

  const references = readReferences(
    [...parsed.fileNames, entry],
    parsed.options,
  );
  const packagesOf = memoize((directory: string) =>
    collectPackages(directory, new Set()),
  );
  const declarations = [...references].flatMap(([file, { declared }]) =>
    declared.map((name) => ({ file, name })),
  );
  const neighborsOf = memoize((file: string): readonly string[] => {
    const { files = [], packages = [] } = references.get(file) ?? {};

    return [
      ...files,
      ...declarations
        .filter(({ name }) =>
          packages.some((directory) => packagesOf(directory).has(name)),
        )
        .map((declaration) => declaration.file),
    ];
  });

  return {
    closureOf: (file) => walk([file], neighborsOf),
    files: parsed.fileNames,
    globals: [...references]
      .filter(([, reference]) => reference.global)
      .map(([file]) => file),
    options: parsed.options,
    packages: new Set(
      [
        ...readAmbientPackages(tsconfig, parsed.options),
        ...[...references.values()].flatMap(({ packages }) => packages),
      ].flatMap((directory) => [...packagesOf(directory)]),
    ),
  };
}

// 🔏 Private Functions

/** Adds a package and all it depends on, however deep, to `found`. */
function collectPackages(directory: string, found: Set<string>): Set<string> {
  if (found.has(directory)) {
    return found;
  }

  found.add(directory);
  const modules = PACKAGE_PATTERN.exec(directory)?.groups?.["modules"] ?? "";
  const siblings = fs
    .globSync(["[!@.]*", "@*/*"], { cwd: modules })
    .map((name) => path.join(modules, name));

  // An optional dependency this machine skipped leaves a dangling link.
  for (const sibling of siblings.filter((name) => fs.existsSync(name))) {
    collectPackages(fs.realpathSync(sibling), found);
  }

  return found;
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

/** Finds the packages whose types a program loads without an import. */
function readAmbientPackages(
  tsconfig: string,
  options: ts.CompilerOptions,
): string[] {
  return ts
    .getAutomaticTypeDirectiveNames(options, ts.sys)
    .map((name) => toPackage(resolveTypes(name, tsconfig, options)))
    .filter((directory) => directory !== undefined);
}

/** Reads what each file refers to, following imports from `entries`. */
function readReferences(
  entries: readonly string[],
  options: ts.CompilerOptions,
): Map<string, SourceReferences> {
  const cache = ts.createModuleResolutionCache(process.cwd(), (name) => name);
  const references = new Map<string, SourceReferences>();
  const resolve = (name: string, file: string): string | undefined =>
    ts.resolveModuleName(name, file, options, ts.sys, cache).resolvedModule
      ?.resolvedFileName;

  walk(entries, (file) => {
    const text = fs.readFileSync(file, "utf8");
    const { importedFiles, referencedFiles, typeReferenceDirectives } =
      ts.preProcessFile(text);
    const resolved = importedFiles
      .map(({ fileName }) => resolve(fileName, file))
      .filter((name) => name !== undefined);
    // TypeScript resolves no stylesheet, but a rule reports a missing one.
    const linked = [...importedFiles, ...referencedFiles]
      .filter(({ fileName }) => resolve(fileName, file) === undefined)
      .map(({ fileName }) =>
        path.resolve(path.dirname(file), fileName.replace(/\?.*$/v, "")),
      )
      .filter((name) => fs.statSync(name, { throwIfNoEntry: false })?.isFile());
    const files = [
      ...resolved.filter((name) => !PACKAGE_PATTERN.test(name)),
      ...linked,
    ];
    const declared = [...text.matchAll(DECLARED_MODULE_PATTERN)].map((match) =>
      toPackage(resolve(match.groups?.["name"] ?? "", file)),
    );

    references.set(file, {
      declared: declared.filter((name) => name !== undefined),
      files,
      global:
        file.endsWith(".d.ts") ||
        GLOBAL_PATTERN.test(text) ||
        declared.includes(undefined) ||
        (DECLARATION_PATTERN.test(text) && !MODULE_PATTERN.test(text)),
      packages: [
        ...resolved,
        ...typeReferenceDirectives.map(({ fileName }) =>
          resolveTypes(fileName, file, options),
        ),
      ]
        .map((name) => toPackage(name))
        .filter((name) => name !== undefined),
    });

    return files;
  });

  return references;
}

/** The file a `types` entry or a `reference types` comment loads. */
function resolveTypes(
  name: string,
  file: string,
  options: ts.CompilerOptions,
): string | undefined {
  return ts.resolveTypeReferenceDirective(name, file, options, ts.sys)
    .resolvedTypeReferenceDirective?.resolvedFileName;
}

/** The directory of the installed package a file belongs to, if any. */
function toPackage(file: string | undefined): string | undefined {
  return PACKAGE_PATTERN.exec(file ?? "")?.[0];
}

/** Every file reachable from `entries`, themselves included. */
function walk(
  entries: readonly string[],
  neighborsOf: (file: string) => readonly string[],
): ReadonlySet<string> {
  const seen = new Set(entries);

  // A set visits what is added while it is walked, so this follows every link.
  for (const file of seen) {
    for (const neighbor of neighborsOf(file)) {
      seen.add(neighbor);
    }
  }

  return seen;
}
