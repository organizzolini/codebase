import { ConfigurationService } from "@callidescope/input";
import { AddressReportService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";

import { AddressService } from "../../../callables/address.service";
import { CallableBreadthService } from "../../../graph/modules/callables/callable-breadth.service";
import { CallableDepthService } from "../../../graph/modules/callables/callable-depth.service";
import { CallidescopeService } from "../../callidescope.service";

import {
  ADDRESS_NOT_FOUND_ADVICE,
  AddressProblemsError,
} from "./address-lookup.constants";

import type { CallableAddressResolution } from "../../../callables/address.types";
import type {
  LocatedWorkspace,
  ResolveLocatedAddressArguments,
} from "./address-lookup.types";
import type { AddressCommandOptions } from "@callidescope/input";
import type { CallableId } from "@callidescope/interface";
import type { BreadthReport } from "@callidescope/output";

/**
 * Resolves `depth` and `breadth`'s callable address into a callable, sharing
 * every step the two commands would otherwise duplicate: loading the
 * configuration, tracing the workspace, and matching the address against
 * what was found.
 */
@Injectable()
export class AddressLookupService {
  // 🏗 Dependency Injection

  constructor(
    private readonly addressReportService: AddressReportService,
    private readonly addressService: AddressService,
    private readonly callableBreadthService: CallableBreadthService,
    private readonly callableDepthService: CallableDepthService,
    private readonly callidescopeService: CallidescopeService,
    private readonly configurationService: ConfigurationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Matches every address, or throws naming each one that did not match.
   * All or nothing, so no partial report is printed.
   */
  private identifyAddresses(args: {
    addresses: readonly string[];
    workspace: LocatedWorkspace;
  }): { address: string; id: CallableId }[] {
    const identified: { address: string; id: CallableId }[] = [];
    const problems: string[] = [];

    for (const address of args.addresses) {
      const resolution = this.resolve({ address, workspace: args.workspace });
      const problem = this.describeProblem({ address, resolution });

      if (problem !== undefined || resolution.kind !== "resolved") {
        problems.push(problem ?? `"${address}" resolved to nothing.`);
        continue;
      }

      identified.push({ address, id: resolution.id });
    }

    if (problems.length > 0) {
      throw new AddressProblemsError(problems);
    }

    return identified;
  }

  // 🌎 Public Methods

  /**
   * States why a resolution cannot be acted on, or nothing when it can.
   * One message per failure kind.
   */
  public describeProblem(args: {
    address: string;
    resolution: CallableAddressResolution;
  }): string | undefined {
    const { resolution } = args;

    if (resolution.kind === "resolved") {
      return undefined;
    }

    if (resolution.kind === "invalid") {
      return resolution.reason;
    }

    if (resolution.kind === "not-found") {
      return `No callable matches "${args.address}". ${ADDRESS_NOT_FOUND_ADVICE}`;
    }

    return `"${args.address}" matches more than one declaration. ${this.addressService.describeCandidates(
      { address: args.address, candidates: resolution.candidates },
    )}`;
  }

  /**
   * Every traced callable, as an address that resolves to it.
   * Lets a caller pick from what exists, not recall a name.
   */
  public listAddresses(workspace: LocatedWorkspace): string[] {
    return this.addressService.listAddresses(workspace.located.callablesById);
  }

  /**
   * Loads the configuration from the working directory and traces the workspace,
   * matching nothing yet.
   */
  public async locate(
    options: AddressCommandOptions,
    workingDirectory: string,
  ): Promise<LocatedWorkspace> {
    const {
      authoredLimits,
      configuration,
      configurationPath,
      format,
      workspaceRoot,
    } = await this.configurationService.prepareLookup(
      options,
      workingDirectory,
    );
    const located = await this.callidescopeService.locate({
      authoredLimits,
      configuration,
      configurationPath,
      // The flag and the configured list were already merged by the one
      // resolver that does that, so this reads the answer rather than
      // choosing between them a second way.
      directories: configuration.directories,
      workspaceRoot,
    });

    return { configuration, format, located, workspaceRoot };
  }

  /**
   * Renders each address's direct callers and callees. Throws, naming every address
   * that did not match.
   */
  public renderBreadth(args: {
    addresses: readonly string[];
    workspace: LocatedWorkspace;
  }): string {
    const { located } = args.workspace;
    const reports: BreadthReport[] = [];
    const problems: string[] = [];

    for (const { address, id } of this.identifyAddresses(args)) {
      const callable = located.callablesById.get(id);

      if (callable === undefined) {
        problems.push(
          `"${address}" resolved to a callable that was not traced.`,
        );
        continue;
      }

      reports.push({
        address,
        directCalls: this.callableBreadthService.describeDirectCalls({
          callablesById: located.callablesById,
          graph: located.graph,
          id,
        }),
        displayName: callable.node.displayName,
        id,
        location: callable.node.location,
      });
    }

    if (problems.length > 0) {
      throw new AddressProblemsError(problems);
    }

    return this.addressReportService.renderBreadthReports({
      format: args.workspace.format,
      reports,
    });
  }

  /**
   * Renders every call stack above and below each address. Throws, naming every
   * address that did not match.
   */
  public renderDepth(args: {
    addresses: readonly string[];
    workspace: LocatedWorkspace;
  }): string {
    const { located } = args.workspace;

    return this.addressReportService.renderDepthReports({
      format: args.workspace.format,
      reports: this.identifyAddresses(args).map(({ address, id }) => {
        const stackArguments = {
          callablesById: located.callablesById,
          graph: located.graph,
          startId: id,
        };

        return {
          address,
          downward:
            this.callableDepthService.buildDownwardStacks(stackArguments),
          upward: this.callableDepthService.buildUpwardStacks(stackArguments),
        };
      }),
    });
  }

  /** Matches an address against a workspace already traced. */
  public resolve(
    args: ResolveLocatedAddressArguments,
  ): CallableAddressResolution {
    return this.addressService.resolve({
      address: args.address,
      callablesById: args.workspace.located.callablesById,
      workspaceRoot: args.workspace.workspaceRoot,
    });
  }
}
