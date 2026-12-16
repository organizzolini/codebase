import path from "node:path";

import {
  ConfigurationService,
  DEFAULT_PREVIEW_COUNT,
  DEFAULT_RUN_HEADING,
} from "@callidescope/input";
import { DEFAULT_JSON_INDENTATION } from "@callidescope/interface";
import {
  MarkdownReportService,
  OutputJsonService,
  WriteDestinationsService,
} from "@callidescope/output";
import { Injectable } from "@nestjs/common";

import { AddressService } from "../../../callables/address.service";
import { ADDRESS_NOT_FOUND_ADVICE } from "../address-lookup/address-lookup.constants";

import { joinUnresolvedDescriptions } from "./run.constants";

import type { UnresolvedEntryPointAddress } from "../../../entries/entries.types";
import type { TraceArguments } from "../../callidescope.types";
import type {
  PlanTraceArguments,
  PrepareArguments,
  PrepareResult,
  RenderMarkdownArguments,
  RenderResult,
  TracedRunArguments,
} from "./run.types";

/**
 * The whole run behind `callidescope` and the plugin's targets, around the trace.
 *
 * Takes the working directory as an argument, never logs, and hands its host
 * what it found: what to log, what to print, and which destinations are stale.
 * A run is four calls, `prepare`, the trace, `render`, and `sync`, so the host can log
 * between them in the order the run happened. A refusal is a returned
 * rejection, never a throw.
 */
@Injectable()
export class RunService {
  // 🏗 Dependency Injection

  constructor(
    private readonly addressService: AddressService,
    private readonly configurationService: ConfigurationService,
    private readonly markdownReportService: MarkdownReportService,
    private readonly outputJsonService: OutputJsonService,
    private readonly writeDestinationsService: WriteDestinationsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Explains why a declared address failed to resolve, naming its project and field.
   * Candidates are rendered by `AddressService`, as in `depth` and `breadth`.
   */
  private describeUnresolvedAddress(
    unresolvedAddress: UnresolvedEntryPointAddress,
  ): string {
    const label =
      unresolvedAddress.projectName ?? "the workspace configuration";
    const { address, resolution } = unresolvedAddress;

    if (resolution.kind === "not-found") {
      return `${label} declares an entryPoints.addresses entry that resolves to nothing: "${address}". ${ADDRESS_NOT_FOUND_ADVICE}`;
    }

    if (resolution.kind === "invalid") {
      return `${label} declares an invalid entryPoints.addresses entry. ${resolution.reason}`;
    }

    return `${label} declares an entryPoints.addresses entry that matches more than one declaration: "${address}". ${this.addressService.describeCandidates(
      { address, candidates: resolution.candidates },
    )}`;
  }

  // 🌎 Public Methods

  /**
   * Reads a configuration file into the arguments of one trace, resolving a relative
   * path against the workspace root.
   */
  public async plan(args: PlanTraceArguments): Promise<TraceArguments> {
    const loaded = await this.configurationService.loadConfigurationFile({
      configurationPath: path.resolve(
        args.workspaceRoot,
        args.configurationPath,
      ),
    });

    return {
      configuration: loaded.configuration,
      configurationPath: loaded.path,
      directories: args.directories,
      workspaceRoot: args.workspaceRoot,
    };
  }

  /**
   * Reads the command line and its configuration into one run, offering a format when
   * there is a terminal to ask. A refused command line comes back as a rejection.
   */
  public async prepare(args: PrepareArguments): Promise<PrepareResult> {
    const resolvedOptions = await this.configurationService.resolveFormatOption(
      args.options,
    );
    const { errors, run } = await this.configurationService.prepareRun(
      resolvedOptions,
      args.workingDirectory,
    );

    if (run === undefined) {
      return {
        failed: true,
        rejection: { kind: "command-line", reasons: errors },
      };
    }

    return {
      failed: false,
      prepared: {
        configuration: run.configuration,
        format: run.format,
        mode: run.mode,
        requestedFormat: resolvedOptions.format,
        trace: {
          authoredLimits: run.authoredLimits,
          configuration: run.configuration,
          configurationPath: run.configurationPath,
          // Read off the configuration rather than the options: the flag and the
          // configured list were already merged by the one resolver that does
          // that, so choosing between them again here is how they came to
          // disagree.
          directories: run.configuration.directories,
          // Carried past the resolved configuration: a limit is enforced per
          // project, so an override left in the workspace's copy alone would be a
          // flag no gate ever reads.
          limitOverrides: run.limitOverrides,
          workspaceRoot: run.workspaceRoot,
        },
      },
    };
  }

  /**
   * Checks the outcome and renders the report the host prints, in the requested format.
   * Called before `sync`, so the report reads before each destination's log line. A
   * declared address that resolved to nothing comes back as a rejection, rendering nothing.
   */
  public render(args: TracedRunArguments): RenderResult {
    const { outcome, prepared } = args;
    const { configuration, format } = prepared;

    // Checked before anything is rendered or written, like every other refusal.
    if (outcome.unresolvedAddresses.length > 0) {
      return {
        failed: true,
        rejection: {
          kind: "configuration",
          reasons: [
            joinUnresolvedDescriptions(
              outcome.unresolvedAddresses.map((unresolvedAddress) =>
                this.describeUnresolvedAddress(unresolvedAddress),
              ),
            ),
          ],
        },
      };
    }

    const { json } = configuration.write;

    return {
      failed: false,
      report:
        format === "json"
          ? this.outputJsonService.buildReport({
              destination: json ?? {
                indentation: DEFAULT_JSON_INDENTATION,
                path: "",
              },
              result: outcome.result,
            })
          : this.renderMarkdown({
              format,
              projectLimits: outcome.projectLimits,
              result: outcome.result,
            }),
    };
  }

  /**
   * Renders a result as a markdown tree, or as a diagram when asked for mermaid.
   * Markdown unless asked otherwise, since it reads well in a terminal and matches the file destinations.
   */
  public renderMarkdown(args: RenderMarkdownArguments): string {
    return this.markdownReportService.renderRun({
      // Printed rather than spliced, so there is no destination to take a
      // heading or a description from and nothing above it to sit under.
      description: undefined,
      heading: DEFAULT_RUN_HEADING,
      limits: args.projectLimits,
      // The tool's own default rather than a destination's: a printed run
      // lands in a terminal, which is nobody's document to have configured.
      previewCount: DEFAULT_PREVIEW_COUNT,
      rendering: args.format === "mermaid" ? "diagram" : "tree",
      result: args.result,
    });
  }

  /**
   * Brings every destination up to date, or compares it, and returns the stale ones.
   *
   * Reports are produced before either finding is weighed, so a run that
   * writes and gates leaves its reports behind even when the gate trips.
   */
  public sync(args: TracedRunArguments): readonly string[] {
    const { outcome, prepared } = args;
    const { configuration, mode } = prepared;

    return this.configurationService.touchesFiles(mode)
      ? this.writeDestinationsService.syncDestinations({
          check: mode.checksReports,
          configuration,
          projectLimits: outcome.projectLimits,
          result: outcome.result,
          startingProjectRoots: outcome.startingProjectRoots,
          writeByProject: outcome.writeByProject,
        })
      : [];
  }
}
