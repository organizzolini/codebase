import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { MODULE_NAMES } from "./plugin-manifest.constants";

import type {
  PluginManifest,
  PluginReference,
  PluginRegistration,
} from "./plugin-manifest.types";

// 🌎 Public Functions

/**
 * Checks that an Nx plugin loads once installed, from a tarball holding only
 * what was built and listed.
 */
export function describePluginManifest(manifest: PluginManifest): void {
  const { executors, generators = [], packageDirectory } = manifest;
  const references = readReferences(packageDirectory);

  describe("plugin manifests", () => {
    it.each([
      ["executors", executors],
      ["generators", generators],
    ])("declares exactly the %s the plugin ships", (collection, entries) => {
      expect(
        new Set(Object.keys(readCollection(packageDirectory, collection))),
      ).toStrictEqual(new Set(entries));
    });

    it.each(references.filter(({ field }) => MODULE_NAMES.has(field)))(
      "builds and ships the $entry $field",
      (reference) => {
        expect(findModuleProblems(manifest, reference)).toStrictEqual([]);
      },
    );

    it.each(references.filter(({ field }) => field === "schema"))(
      "ships the $entry schema in the tarball",
      ({ value }) => {
        expect(findSchemaProblems(packageDirectory, value)).toStrictEqual([]);
      },
    );
  });
}

/**
 * Checks that a plugin's registration hashes the given source file, but not
 * its test, into every target it infers.
 */
export function describePluginRegistration(
  registration: PluginRegistration,
): void {
  const { source } = registration;

  describe("registration in this workspace", () => {
    it.each([
      [
        "makes a change to the plugin's source invalidate",
        `${source}.ts`,
        true,
      ],
      ["keeps the plugin's tests out of", `${source}.unit.test.ts`, false],
    ])("%s every cached target", (_, filePath, isInput) => {
      expect(
        readRegisteredInputs(registration).some((input) =>
          path.matchesGlob(filePath, input),
        ),
      ).toBe(isInput);
    });
  });
}

/** Names each reason an installed copy could not load a module it names. */
export function findModuleProblems(
  { name, packageDirectory }: Pick<PluginManifest, "name" | "packageDirectory">,
  { entry, field, folder, value }: PluginReference,
): string[] {
  const packageFile = readJson(packageDirectory, "package.json");
  const publishConfig = readRecord(packageFile["publishConfig"]);
  const subpath = `${folder}/${entry}/${MODULE_NAMES.get(field) ?? field}`;
  const built = readFileSync(
    path.join(packageDirectory, "configuration", "vite.config.ts"),
    "utf8",
  );

  return [
    [`package.json is not named ${name}`, packageFile["name"] === name],
    [`${field} is not ${name}/${subpath}`, value === `${name}/${subpath}`],
    [
      `publishConfig.exports does not resolve ${subpath}`,
      resolveExport(readRecord(publishConfig["exports"]), `./${subpath}`) ===
        `./dist/${subpath}.js`,
    ],
    [
      `exports does not resolve ${subpath}`,
      resolveExport(readRecord(packageFile["exports"]), `./${subpath}`) ===
        `./${subpath}`,
    ],
    [
      `${subpath}.ts does not exist`,
      existsSync(path.join(packageDirectory, `${subpath}.ts`)),
    ],
    [`the build leaves out ${subpath}`, built.includes(`"${subpath}":`)],
  ].flatMap(([problem, isMet]) => (isMet === true ? [] : [String(problem)]));
}

/** Names each reason the tarball would lack a schema. */
export function findSchemaProblems(
  packageDirectory: string,
  schema: unknown,
): string[] {
  if (typeof schema !== "string") {
    return ["no schema is named"];
  }

  const schemaPath = path.posix.normalize(schema);
  const files = readList(readJson(packageDirectory, "package.json")["files"]);

  return [
    ...(existsSync(path.join(packageDirectory, schemaPath))
      ? []
      : [`${schemaPath} does not exist`]),
    ...(files.some((file) => path.matchesGlob(schemaPath, String(file)))
      ? []
      : [`files leaves out ${schemaPath}`]),
  ];
}

/** Every module and schema a package's manifests name, or must. */
export function readReferences(packageDirectory: string): PluginReference[] {
  return [
    { collection: "executors", required: "implementation" },
    { collection: "generators", required: "factory" },
  ].flatMap(({ collection, required }) =>
    Object.entries(readCollection(packageDirectory, collection)).flatMap(
      ([entry, value]) => {
        const fields = {
          [required]: undefined,
          schema: undefined,
          ...readRecord(value),
        };

        return Object.entries(fields)
          .filter(([field]) => field === "schema" || MODULE_NAMES.has(field))
          .map(([field, named]) => ({
            entry,
            field,
            folder: `src/${collection}`,
            value: named,
          }));
      },
    ),
  );
}

/** The input globs a plugin's registration adds, from the workspace root. */
export function readRegisteredInputs({
  plugin,
  workspaceRoot,
}: Pick<PluginRegistration, "plugin" | "workspaceRoot">): string[] {
  const registration = readList(readJson(workspaceRoot, "nx.json")["plugins"])
    .filter((entry) => typeof entry === "object")
    .map((entry) => readRecord(entry))
    .find((entry) => entry["plugin"] === plugin);

  return readList(readRecord(registration?.["options"])["inputs"]).map(
    (input) => String(input).replace("{workspaceRoot}/", ""),
  );
}

// 🔏 Private Functions

/** The entries of one manifest, none when the package has no such file. */
function readCollection(
  packageDirectory: string,
  collection: string,
): Record<string, unknown> {
  const fileName = `${collection}.json`;

  return existsSync(path.join(packageDirectory, fileName))
    ? readRecord(readJson(packageDirectory, fileName)[collection])
    : {};
}

/** Parses a JSON file that holds an object. */
function readJson(
  directory: string,
  fileName: string,
): Record<string, unknown> {
  return JSON.parse(
    readFileSync(path.join(directory, fileName), "utf8"),
  ) as Record<string, unknown>;
}

/** Narrows a parsed value to a list. */
function readList(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** Narrows a parsed value to an object, one without fields for any other. */
function readRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? { ...value } : {};
}

/** Resolves a subpath through an `exports` map of paths and one-star patterns. */
function resolveExport(
  exportsMap: Readonly<Record<string, unknown>>,
  subpath: string,
): string | undefined {
  for (const [key, target] of Object.entries(exportsMap)) {
    const [prefix = "", suffix] = key.split("*");

    if (
      typeof target === "string" &&
      suffix !== undefined &&
      subpath.startsWith(prefix) &&
      subpath.endsWith(suffix)
    ) {
      return target.replaceAll(
        "*",
        subpath.slice(prefix.length, subpath.length - suffix.length),
      );
    }
  }

  return undefined;
}
