import { AsyncLocalStorage } from "node:async_hooks";
import { createRequire } from "node:module";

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

  // 🌎 Public Methods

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
    return this.imports.run(current, action);
  }
}
