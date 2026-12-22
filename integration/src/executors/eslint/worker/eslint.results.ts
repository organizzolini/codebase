import fs from "node:fs";
import path from "node:path";

import _ from "lodash";
import { z } from "zod";

import {
  CLEAN_RESULT,
  NX_CACHE_DIRECTORY,
  PROJECT_TSCONFIG,
} from "../eslint.constants";

import { fingerprintFiles } from "./eslint.fingerprint";
import { readProgram } from "./eslint.program";

import type { EslintWorkerRequest, LintResult } from "../eslint.types";

/** Results by fingerprint; `null` stands for no message. */
const storedResultsSchema = z.record(
  z.string(),
  z.nullable(
    z.looseObject({
      errorCount: z.number(),
      fatalErrorCount: z.number(),
      messages: z.array(z.unknown()).readonly(),
    }),
  ),
);

/** One project's stored results. */
type StoredResults = z.infer<typeof storedResultsSchema>;

// 🌎 Public Functions

/** Finds the results earlier runs left for files that lint the same now. */
export function reuseResults(request: EslintWorkerRequest): {
  readonly reused: ReadonlyMap<string, LintResult>;
  readonly store: (results: readonly LintResult[]) => void;
} {
  const { cacheLocation, project, workspaceRoot } = request;
  const directory = path.join(workspaceRoot, request.projectRoot);
  const program = request.cache
    ? readProgram(
        path.join(directory, PROJECT_TSCONFIG),
        path.join(directory, request.configuration),
      )
    : undefined;
  const fingerprints =
    program === undefined
      ? new Map<string, string>()
      : fingerprintFiles(request, program);
  const output = path.join(cacheLocation, `${project}.json`);
  const cached = fs.globSync(path.join(NX_CACHE_DIRECTORY, "*", output), {
    cwd: workspaceRoot,
  });
  const stored: StoredResults = {};

  for (const file of [...cached, output]) {
    Object.assign(stored, readResults(path.join(workspaceRoot, file)));
  }

  const reused = new Map<string, LintResult>();

  for (const [filePath, fingerprint] of fingerprints) {
    const result = stored[fingerprint];

    if (result !== undefined) {
      reused.set(filePath, { ...CLEAN_RESULT, ...result, filePath });
    }
  }

  return {
    reused,
    store: (results) => {
      const file = path.join(workspaceRoot, output);
      const entries = results.flatMap((result) => {
        const fingerprint = fingerprints.get(result.filePath);

        return fingerprint === undefined
          ? []
          : [[fingerprint, toStored(result)] as const];
      });

      if (fingerprints.size > 0) {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify(Object.fromEntries(entries)));
      }
    },
  };
}

// 🔏 Private Functions

/** Reads one stored file, or nothing from a missing or damaged one. */
function readResults(file: string): StoredResults {
  try {
    return storedResultsSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")));
  } catch {
    return {};
  }
}

/** Drops what no report reads, and keeps nothing for a file with no message. */
function toStored(result: LintResult): StoredResults[string] {
  return result.messages.length === 0 && _.isEmpty(result.suppressedMessages)
    ? null
    : _.omit(result, "filePath", "output", "source", "usedDeprecatedRules");
}
