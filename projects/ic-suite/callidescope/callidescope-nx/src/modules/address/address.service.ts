import { AddressLookupService } from "@callidescope/core";
import { Injectable } from "@nestjs/common";

import type { LookupArguments, LookupResult } from "./address.types";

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

  constructor(private readonly addressLookupService: AddressLookupService) {}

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
}
