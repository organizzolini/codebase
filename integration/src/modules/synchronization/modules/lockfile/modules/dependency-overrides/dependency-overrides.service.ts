import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import _ from "lodash";
import { satisfies } from "semver";
import { isMap, parse, parseAllDocuments, parseDocument } from "yaml";

import { ExecutionService } from "@codebase/processes";

import { PACKAGE_MANAGER_BINARY } from "../../lockfile.constants";

import {
  ADVISORY_SELECTOR_PATTERN,
  AUDIT_ARGUMENTS,
  auditReportSchema,
  FIX_ARGUMENTS,
  HELD_SIGNALS,
  INSTALL_ARGUMENTS,
  LOCKFILE,
  lockfileSchema,
  PACKAGE_KEY_PATTERN,
  RESOLVE_ARGUMENTS,
  WORKSPACE_FILE,
  workspaceSchema,
} from "./dependency-overrides.constants";

import type {
  DependencyOverridesRefresh,
  PackageSelector,
  SectionSelectors,
} from "./dependency-overrides.types";

/**
 * Keeps only the advisory overrides the dependency tree still needs.
 *
 * It resolves the workspace without them and asks pnpm's own audit which
 * versions are then vulnerable.
 */
@Injectable()
export class DependencyOverridesService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  /** Keeps a signal from ending this process, so the `catch` still runs. */
  private readonly hold = (): void => {};

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Lists the package versions the current lockfile resolves to that an advisory covers. */
  private auditVersions(workspaceRoot: string): PackageSelector[] {
    // The audit exits 1 when it finds anything, so its output is what says whether it ran.
    const result = this.execution.execute(
      [PACKAGE_MANAGER_BINARY, ...AUDIT_ARGUMENTS],
      {
        cwd: workspaceRoot,
      },
    );

    try {
      const { advisories } = auditReportSchema.parse(JSON.parse(result.stdout));

      return Object.values(advisories).flatMap(
        ({ findings, module_name: name }) =>
          findings.map(({ version }) => ({
            key: `${name}@${version}`,
            name,
            range: version,
          })),
      );
    } catch {
      throw new Error(
        `❌ pnpm audit gave no report: ${this.execution.stderrOf(result) || result.stdout}`,
      );
    }
  }

  /** Says whether a selector matches any of the packages. */
  private matchesAny(
    selector: PackageSelector,
    packages: PackageSelector[],
  ): boolean {
    return packages.some(
      ({ name, range: version }) =>
        name === selector.name &&
        satisfies(version, selector.range, { includePrerelease: true }),
    );
  }

  /** Splits the keys that have the pattern's shape, leaving the others out. */
  private parseKeys(keys: string[], pattern: RegExp): PackageSelector[] {
    return keys.flatMap((key) => {
      const { name, range = "*" } = pattern.exec(key)?.groups ?? {};

      return name === undefined ? [] : [{ key, name, range }];
    });
  }

  /** Lists every package version the lockfile resolves to. */
  private readResolvedPackages(workspaceRoot: string): PackageSelector[] {
    const content = readFileSync(path.join(workspaceRoot, LOCKFILE), "utf8");
    // pnpm keeps its own dependencies in a first document, and the workspace's in the last.
    const workspaceDocument = parseAllDocuments(content).at(-1);
    const { packages } = lockfileSchema.parse(workspaceDocument?.toJS());

    return this.parseKeys(Object.keys(packages ?? {}), PACKAGE_KEY_PATTERN);
  }

  /** Reads the sections of the workspace file a refresh works on. */
  private readWorkspace(
    content: string,
  ): ReturnType<typeof workspaceSchema.parse> {
    return workspaceSchema.parse(parse(content));
  }

  /** Removes keys from each section, with the comment above each, leaving the rest of the file as it was. */
  private removeKeys(content: string, selectors: SectionSelectors): string {
    const document = parseDocument(content);

    for (const [section, stale] of Object.entries(selectors)) {
      const entries = document.get(section);

      if (!isMap(entries) || stale.length === 0) {
        continue;
      }

      for (const { key } of stale) {
        // YAML gives the comment above a section's first key to the section.
        if (String(entries.items[0]?.key) === key) {
          entries.commentBefore = null;
        }

        entries.delete(key);
      }

      if (entries.items.length === 0) {
        document.delete(section);
      }
    }

    return document.toString({ lineWidth: 0 });
  }

  /** Runs an action, putting both files back if it throws or is interrupted. */
  private restoreOnFailure<Result>(
    workspaceRoot: string,
    action: () => Result,
  ): Result {
    const originals = [WORKSPACE_FILE, LOCKFILE].map((file) => {
      const filePath = path.join(workspaceRoot, file);

      return { content: readFileSync(filePath, "utf8"), filePath };
    });

    for (const signal of HELD_SIGNALS) {
      process.on(signal, this.hold);
    }

    try {
      return action();
    } catch (error) {
      for (const { content, filePath } of originals) {
        writeFileSync(filePath, content);
      }

      throw error;
    } finally {
      for (const signal of HELD_SIGNALS) {
        process.off(signal, this.hold);
      }
    }
  }

  /** Runs pnpm in the workspace and throws unless it succeeds. */
  private runPackageManager(workspaceRoot: string, args: string[]): void {
    const command = [PACKAGE_MANAGER_BINARY, ...args] as const;
    const result = this.execution.execute([...command], { cwd: workspaceRoot });

    this.execution.requireSuccess(
      { ...result, stderr: `${result.stdout}${result.stderr}` },
      command.join(" "),
    );
  }

  /** Picks the advisory overrides, and the patches of the packages they override. */
  private selectCandidates(content: string): SectionSelectors {
    const workspace = this.readWorkspace(content);
    const overrides = this.parseKeys(
      Object.keys(workspace.overrides),
      ADVISORY_SELECTOR_PATTERN,
    );
    const patchedDependencies = this.parseKeys(
      Object.keys(workspace.patchedDependencies),
      PACKAGE_KEY_PATTERN,
    ).filter((patch) => overrides.some(({ name }) => name === patch.name));

    return { overrides, patchedDependencies };
  }

  /** Picks the overrides matching no vulnerable version, and the patches then matching no package. */
  private selectStale(
    candidates: SectionSelectors,
    vulnerable: PackageSelector[],
    resolved: PackageSelector[],
  ): SectionSelectors {
    const [kept, overrides] = _.partition(candidates.overrides, (selector) =>
      this.matchesAny(selector, vulnerable),
    );

    return {
      overrides,
      patchedDependencies: candidates.patchedDependencies.filter(
        (patch) =>
          !kept.some(({ name }) => name === patch.name) &&
          !this.matchesAny(patch, resolved),
      ),
    };
  }

  /**
   * Resolves the workspace without its advisory overrides, to learn which are
   * stale. Leaves that trial in both files.
   */
  private tryWithoutOverrides(
    workspaceRoot: string,
    content: string,
  ): SectionSelectors {
    const candidates = this.selectCandidates(content);

    // pnpm refuses a patch nothing resolves to, so the trial drops the candidates' patches too.
    writeFileSync(
      path.join(workspaceRoot, WORKSPACE_FILE),
      this.removeKeys(content, candidates),
    );
    this.runPackageManager(workspaceRoot, RESOLVE_ARGUMENTS);

    return this.selectStale(
      candidates,
      this.auditVersions(workspaceRoot),
      this.readResolvedPackages(workspaceRoot),
    );
  }

  // 🌎 Public Methods

  /**
   * Removes stale advisory overrides, adds missing ones, and installs. On any
   * failure it puts the workspace file and the lockfile back.
   */
  public refresh(workspaceRoot: string): DependencyOverridesRefresh {
    const workspacePath = path.join(workspaceRoot, WORKSPACE_FILE);
    const lockfilePath = path.join(workspaceRoot, LOCKFILE);

    return this.restoreOnFailure(workspaceRoot, () => {
      const content = readFileSync(workspacePath, "utf8");
      const lockfile = readFileSync(lockfilePath, "utf8");
      const stale = this.tryWithoutOverrides(workspaceRoot, content);

      writeFileSync(lockfilePath, lockfile);
      writeFileSync(workspacePath, this.removeKeys(content, stale));

      for (const args of [
        RESOLVE_ARGUMENTS,
        FIX_ARGUMENTS,
        INSTALL_ARGUMENTS,
      ]) {
        this.runPackageManager(workspaceRoot, args);
      }

      const before = this.readWorkspace(content);
      const after = this.readWorkspace(readFileSync(workspacePath, "utf8"));

      return {
        added: Object.keys(after.overrides).filter(
          (selector) => !(selector in before.overrides),
        ),
        exempted: after.minimumReleaseAgeExclude.filter(
          (version) => !before.minimumReleaseAgeExclude.includes(version),
        ),
        removed: stale.overrides.map(({ key }) => key),
        unpatched: stale.patchedDependencies.flatMap(
          ({ key }) => before.patchedDependencies[key] ?? [],
        ),
      };
    });
  }
}
