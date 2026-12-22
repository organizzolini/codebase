import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import {
  FINGERPRINT_VERSION,
  LINTED_TYPESCRIPT_PATTERN,
  PROJECT_TSCONFIG,
  STRUCTURE_FILE,
} from "../eslint.constants";

import { readProgram } from "./eslint.program";

import type { EslintWorkerRequest } from "../eslint.types";

// 🌎 Public Functions

/**
 * Fingerprints a project's TypeScript files by all their lint result depends
 * on: the file, whatever it gets types from, and the rules.
 */
export function fingerprintFiles(
  request: EslintWorkerRequest,
): Map<string, string> {
  const { projectRoot, workspaceRoot } = request;
  const directory = path.join(workspaceRoot, projectRoot);
  const configuration = path.join(directory, request.configuration);
  const program = readProgram(
    path.join(directory, PROJECT_TSCONFIG),
    configuration,
  );

  if (program === undefined) {
    return new Map();
  }

  const known = new Map<string, string>();
  const describe = (files: ReadonlySet<string> | readonly string[]): string[] =>
    [...files].toSorted().map((file) => {
      const description =
        known.get(file) ??
        `${path.relative(workspaceRoot, file)} ${hash(fs.readFileSync(file, "utf8"))}`;

      known.set(file, description);

      return description;
    });
  // Nothing covers which other files exist: no `enforceExistence` in the
  // structure names one that could, so placement is judged by path alone.
  const shared = [configuration, ...program.globals].flatMap((file) => [
    ...program.closureOf(file),
  ]);
  const common = hash([
    FINGERPRINT_VERSION,
    process.version,
    request.boundaries,
    JSON.stringify(program.options).replaceAll(workspaceRoot, ""),
    readManifest(workspaceRoot),
    readManifest(directory),
    ...describe([path.join(workspaceRoot, STRUCTURE_FILE), ...new Set(shared)]),
    ...[...program.packages]
      .map((name) => path.relative(workspaceRoot, name))
      .toSorted(),
  ]);

  return new Map(
    program.files
      .filter(
        (file) =>
          file.startsWith(`${directory}/`) &&
          LINTED_TYPESCRIPT_PATTERN.test(file),
      )
      .map((file) => [
        file,
        hash([
          common,
          path.relative(workspaceRoot, file),
          ...describe(program.closureOf(file)),
        ]),
      ]),
  );
}

// 🔏 Private Functions

/** Hashes one text, or a list of them. */
function hash(text: readonly string[] | string): string {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(text))
    .digest("base64url");
}

/** Reads a folder's `package.json` without its version, which no rule reads. */
function readManifest(directory: string): string {
  const file = path.join(directory, "package.json");

  return fs.existsSync(file)
    ? fs.readFileSync(file, "utf8").replace(/^ {2}"version": .*$/mv, "")
    : "";
}
