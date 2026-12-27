import { AsyncLocalStorage } from "node:async_hooks";
import { createRequire } from "node:module";
import path from "node:path";
import { setImmediate } from "node:timers/promises";
import { pathToFileURL } from "node:url";

import { Injectable } from "@nestjs/common";

import {
  FACTORIES,
  PACKAGE_NAME,
  RELEASE_DELAY,
  STAND_IN,
} from "./inert-factories.constants";

import type { InertImport } from "./inert-factories.types";

/**
 * Keeps the applications of a project from starting while its files are imported, by replacing the
 * factories of its own NestJS packages. Only what an import runs, however late, meets them inert.
 */
@Injectable()
export class InertFactoriesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  /** The import that the running code belongs to, if any. */
  private readonly imports = new AsyncLocalStorage<InertImport>();

  /** Whether rejections are heard of yet; a project's may come long after its import. */
  private isListening = false;

  /** The factories already replaced; a workspace may install several copies. */
  private readonly replaced = new WeakSet<object>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * What a start gives: nothing, ever, so that no code after it runs. An import that awaits it at
   * its top level would never finish, so that one goes on with a stand-in.
   */
  private async hold({ waiting }: InertImport): Promise<unknown> {
    return new Promise((resolve) => {
      waiting.add(resolve);
      setTimeout(() => {
        if (waiting.has(resolve)) resolve(STAND_IN);
      }, RELEASE_DELAY);
    });
  }

  /** Tells the import a rejection belongs to of it. Any other ends the process, as without this. */
  private reportRejection(reason: unknown): void {
    const current = this.imports.getStore();

    if (current !== undefined) {
      current.onRejection(reason);
    } else if (process.listenerCount("unhandledRejection") === 1) {
      throw reason instanceof Error ? reason : new Error(String(reason));
    }
  }

  // 🌎 Public Methods

  /**
   * Makes the factories a folder's code would find inert before any of it runs, since several
   * versions of Node.js run no hook for what an installed CommonJS file requires.
   */
  public async prepare(folder: string): Promise<void> {
    const { resolve } = createRequire(path.join(folder, "package.json"));

    for (const specifier of Object.keys(FACTORIES)) {
      try {
        const fileName = resolve(specifier);
        // Imported first: some versions cannot require ES modules in a cycle until they have run.
        await import(
          process.platform === "win32" ? pathToFileURL(fileName).href : fileName
        );
        this.replace(specifier, fileName);
      } catch {
        // Not installed, or broken, which whatever imports it will say.
      }
    }
  }

  /** Makes the factory of a package inert during an import, given the file an import of it leads to. */
  public replace(specifier: string, fileName: string): void {
    const known = FACTORIES[PACKAGE_NAME.exec(specifier)?.[0] ?? ""];

    if (known === undefined) return;

    // Loaded by its path, which names no package and so never leads back here.
    const loaded = createRequire(fileName)(fileName) as Readonly<
      Record<string, Record<string, unknown> | undefined>
    >;
    const factory = loaded[known.name];

    // A package that is still loading has none yet; its next importer finds it.
    if (factory === undefined || this.replaced.has(factory)) return;

    this.replaced.add(factory);

    for (const method of known.methods) {
      const original = factory[method];

      if (typeof original !== "function") continue;

      factory[method] = (...args: unknown[]): unknown => {
        const current = this.imports.getStore();

        return current === undefined
          ? (Reflect.apply(original, factory, args) as unknown)
          : this.hold(current);
      };
    }
  }

  /** Runs what imports a project's files, with every factory inert for all it starts. */
  public async run<Result>(
    current: InertImport,
    action: () => Promise<Result>,
  ): Promise<Result> {
    if (!this.isListening) {
      this.isListening = true;
      process.on("unhandledRejection", (reason) => {
        this.reportRejection(reason);
      });
    }

    return this.imports.run(current, async () => {
      const result = await action();
      // Node tells of a rejection only once everything that is ready has run.
      await setImmediate();

      return result;
    });
  }
}
