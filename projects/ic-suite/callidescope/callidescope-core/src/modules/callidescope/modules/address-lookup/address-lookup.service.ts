import { ConfigurationService } from "@callidescope/input";
import { AddressReportService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";

import { CallableAddressService } from "../../../callables/modules/callable-address/callable-address.service";
import { CallableBreadthService } from "../../../graph/modules/callable-breadth/callable-breadth.service";
import { CallableDepthService } from "../../../graph/modules/callable-depth/callable-depth.service";
import { readRejection } from "../../callidescope.constants";
import { CallidescopeService } from "../../callidescope.service";

import {
  ADDRESS_NOT_FOUND_ADVICE,
  AddressProblemsError,
} from "./address-lookup.constants";

import type { CallableAddressResolution } from "../../../callables/modules/callable-address/callable-address.types";
import type { RenderResult } from "../../callidescope.types";
import type {
  LocatedWorkspace,
  LocateResult,
  ResolveLocatedAddressArguments,
} from "./address-lookup.types";
import type {
  AddressCommandOptions,
  PreparedLookup,
} from "@callidescope/input";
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
    private readonly callableAddressService: CallableAddressService,
    private readonly callableBreadthService: CallableBreadthService,
    private readonly callableDepthService: CallableDepthService,
    private readonly callidescopeService: CallidescopeService,
    private readonly configurationService: ConfigurationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Renders each address's direct callers and callees, throwing every address that did not match. */
  private buildBreadth(args: {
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

  /** Renders every call stack above and below each address, throwing every address that did not match. */
  private buildDepth(args: {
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

  /**
   * Turns the problems an address render threw into a command-line rejection, and
   * lets anything else through.
   */
  private rejectProblems(render: () => string): RenderResult {
    try {
      return { failed: false, report: render() };
    } catch (error) {
      if (!(error instanceof AddressProblemsError)) {
        throw error;
      }

      return {
        failed: true,
        rejection: { kind: "command-line", reasons: error.problems },
      };
    }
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

    return `"${args.address}" matches more than one declaration. ${this.callableAddressService.describeCandidates(
      { address: args.address, candidates: resolution.candidates },
    )}`;
  }

  /**
   * Every traced callable, as an address that resolves to it.
   * Lets a caller pick from what exists, not recall a name.
   */
  public listAddresses(workspace: LocatedWorkspace): string[] {
    return this.callableAddressService.listAddresses(
      workspace.located.callablesById,
    );
  }

  /**
   * Loads the configuration and traces the workspace, matching nothing yet. A refused
   * command line or configuration file is a rejection, before tracing.
   */
  public async locate(
    options: AddressCommandOptions,
    workingDirectory: string,
  ): Promise<LocateResult> {
    let prepared: PreparedLookup;

    try {
      prepared = await this.configurationService.prepareLookup(
        options,
        workingDirectory,
      );
    } catch (error) {
      const rejection = readRejection(error);

      if (rejection === undefined) {
        throw error;
      }

      return { failed: true, rejection };
    }

    const {
      authoredLimits,
      configuration,
      configurationPath,
      format,
      workspaceRoot,
    } = prepared;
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

    return {
      failed: false,
      workspace: { configuration, format, located, workspaceRoot },
    };
  }

  /**
   * Renders each address's direct callers and callees. Every address that did not
   * match comes back in one rejection.
   */
  public renderBreadth(args: {
    addresses: readonly string[];
    workspace: LocatedWorkspace;
  }): RenderResult {
    return this.rejectProblems(() => this.buildBreadth(args));
  }

  /**
   * Renders every call stack above and below each address. Every address that did
   * not match comes back in one rejection.
   */
  public renderDepth(args: {
    addresses: readonly string[];
    workspace: LocatedWorkspace;
  }): RenderResult {
    return this.rejectProblems(() => this.buildDepth(args));
  }

  /** Matches an address against a workspace already traced. */
  public resolve(
    args: ResolveLocatedAddressArguments,
  ): CallableAddressResolution {
    return this.callableAddressService.resolve({
      address: args.address,
      callablesById: args.workspace.located.callablesById,
      workspaceRoot: args.workspace.workspaceRoot,
    });
  }
}
