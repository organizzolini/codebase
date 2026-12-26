import path from "node:path";

import { AddressLookupService } from "@callidescope/core";
import { Injectable } from "@nestjs/common";

import { OptionsService } from "../options/options.service";
import { ScopeService } from "../scope/scope.service";

import type {
  AddressExecutorOptions,
  LookupArguments,
  LookupResult,
} from "./address.types";
import type { ExecutorContext } from "@nx/devkit";

/**
 * Answers `depth` and `breadth` about the callables it is named, inside a resolved
 * selection of Nx projects.
 *
 * The lookup is callidescope's. This adds the scope: the address resolves against one
 * project and its Nx dependencies, which is faster and the set it belongs to.
 */
@Injectable()
export class AddressService {
  // 🏗 Dependency Injection

  constructor(
    private readonly addressLookupService: AddressLookupService,
    private readonly optionsService: OptionsService,
    private readonly scopeService: ScopeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Traces the selection, then renders every address against it. All or nothing, like
   * the command line. A refusal is returned, not thrown, so a failed task shows it.
   */
  private async lookup(
    args: LookupArguments,
    render: "renderBreadth" | "renderDepth",
  ): Promise<LookupResult> {
    const located = await this.addressLookupService.locate(
      {
        config: args.configurationPath,
        directories: [...args.directories],
        ...(args.format === undefined ? {} : { format: args.format }),
      },
      args.workspaceRoot,
    );

    if (located.failed) {
      return { ok: false, report: located.rejection.reasons.join(" ") };
    }

    const rendered = this.addressLookupService[render]({
      addresses: args.addresses,
      workspace: located.workspace,
    });

    // A refused configuration is one sentence, joined with a space as the trace does;
    // unmatched addresses are one line each, as the command line prints them.
    return rendered.failed
      ? { ok: false, report: rendered.rejection.reasons.join("\n") }
      : { ok: true, report: rendered.report };
  }

  // 🌎 Public Methods

  /** Prints each callable's direct callers and callees, side by side. */
  public async runBreadth(args: LookupArguments): Promise<LookupResult> {
    return await this.lookup(args, "renderBreadth");
  }

  /** Prints every call stack above and below each callable. */
  public async runDepth(args: LookupArguments): Promise<LookupResult> {
    return await this.lookup(args, "renderDepth");
  }

  /**
   * Runs the address lookup for the `depth` or `breadth` executor, which differ only in one call.
   */
  public async runExecutor(args: {
    context: ExecutorContext;
    kind: "breadth" | "depth";
    options: AddressExecutorOptions;
  }): Promise<{ success: boolean }> {
    const addresses = (args.options.addresses ?? []).filter(
      (address) => address !== "",
    );

    // Refused rather than prompted for: a task runner has nobody to ask, which
    // is the same reason the command line refuses one there.
    if (addresses.length === 0) {
      throw new Error(
        `The callidescope ${args.kind} executor needs --addresses, as in "--addresses=src/foo.service.ts#FooService.bar".`,
      );
    }

    const scope = await this.scopeService.resolveScope({
      context: args.context,
      label: args.kind,
      options: args.options,
    });
    const lookupOptions = this.optionsService.readLookupOptions(args.options);
    const lookupArguments = {
      addresses,
      directories: scope.directories,
      ...lookupOptions,
      workspaceRoot: args.context.root,
      // Resolved here, against the workspace root, so the loader never has to
      // guess which directory a relative path meant.
      configurationPath: path.resolve(
        args.context.root,
        lookupOptions.configurationPath,
      ),
    };
    const result =
      args.kind === "depth"
        ? await this.runDepth(lookupArguments)
        : await this.runBreadth(lookupArguments);

    // The report — or the reason the address resolved to nothing — is the
    // executor's product, so it goes to stdout either way.
    process.stdout.write(`${result.report}\n`);

    return { success: result.ok };
  }
}
