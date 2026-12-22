import path from "node:path";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService } from "@codebase/processes";

import {
  BLOCK_END,
  BLOCK_PATTERN,
  BLOCK_START,
  changedFilePagesSchema,
  layoutMessage,
  missingAfterMessage,
  missingScreenshotMessage,
  NOT_POSTED_MESSAGE,
  PULL_REQUEST_UNSET_MESSAGE,
  pullRequestSchema,
  repeatedSideMessage,
  requestFailedMessage,
  SCREENSHOT_LAYOUT_PATTERN,
  SCREENSHOT_NAME_PATTERN,
  SCREENSHOT_PATTERN,
  TESTING_HEADING_PATTERN,
  treeSchema,
  UNSEEN_FILE_PATTERN,
  WEB_FILE_PATTERN,
} from "./pull-request-screenshots.constants";

import type { Environment } from "../../integration.types";
import type {
  Capture,
  ChangedFile,
  PullRequest,
  ScreenshotsMode,
  ScreenshotsOutcome,
  ScreenshotsState,
  ScreenshotView,
} from "./pull-request-screenshots.types";
import type { z } from "zod";

/**
 * Posts a pull request's screenshots at the top of its Testing section, and
 * checks that every web change has one and each screenshots folder is tidy.
 *
 * The changed files decide which captures show. A before and an after pair by
 * name; timestamps only sort them.
 */
@Injectable()
export class PullRequestScreenshotsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Where GitHub serves one file, as an image, on the branch. */
  private addressOf(pull: PullRequest, file: string): string {
    return `${pull.base.repo.html_url}/blob/${pull.head.sha}/${file}?raw=true`;
  }

  /** Reports everything wrong with the files and with what is posted. */
  private check(state: ScreenshotsState): ScreenshotsOutcome {
    const problems = [
      ...this.findFileProblems(state),
      ...(this.isPosted(state) ? [] : [NOT_POSTED_MESSAGE]),
    ];

    if (problems.length > 0) {
      return {
        exitCode: 1,
        lines: problems.map((problem) => `::error::${problem}`),
      };
    }

    return {
      exitCode: 0,
      lines: [
        state.shown.length === 0
          ? "✅ Pull request needs no screenshots"
          : `✅ Pull request shows its ${this.countOf(state)}`,
      ],
    };
  }

  /** Every capture to show, an after beside the before of the same name. */
  private collectViews(
    captures: readonly Capture[],
    pull: PullRequest,
  ): ScreenshotView[] {
    return captures
      .filter((capture) => capture.side !== "before")
      .map((capture) => {
        const before = captures.find(
          (other) =>
            capture.side === "after" &&
            other.side === "before" &&
            other.view === capture.view,
        );

        return {
          after: this.addressOf(pull, capture.path),
          before: before && this.addressOf(pull, before.path),
          name: capture.name,
        };
      });
  }

  /** How many screenshots the pull request shows, in words. */
  private countOf({ shown }: ScreenshotsState): string {
    return `${String(shown.length)} screenshot${shown.length === 1 ? "" : "s"}`;
  }

  /** Everything about the files themselves that no edit to the body can fix. */
  private findFileProblems(state: ScreenshotsState): string[] {
    const { captures, tree } = state;

    return [
      ...new Set([
        ...this.findUnseenProjects(state.files).map((project) =>
          missingScreenshotMessage(project),
        ),
        ...this.findFolderProblems(tree),
        ...this.findLoneHalves(captures),
        ...this.findRepeatedSides(captures),
      ]),
    ];
  }

  /** Files that break the layout, and each before with no after. */
  private findFolderProblems(tree: readonly string[]): string[] {
    const captures = this.readCaptures(tree);
    const placed = new Set(captures.map((capture) => capture.path));

    return [
      ...tree
        .filter((file) => !placed.has(file))
        .map((file) => layoutMessage(file)),
      ...this.findLoneHalves(captures),
    ];
  }

  /** Each before with no after of the same name. */
  private findLoneHalves(captures: readonly Capture[]): string[] {
    return captures
      .filter(
        (capture) =>
          capture.side === "before" &&
          !captures.some(
            (other) => other.side === "after" && other.view === capture.view,
          ),
      )
      .map((capture) => missingAfterMessage(capture.path));
  }

  /** Halves a pull request adds twice, so their names pair no two files. */
  private findRepeatedSides(captures: readonly Capture[]): string[] {
    return captures
      .filter((capture, index) =>
        captures
          .slice(0, index)
          .some(
            (other) =>
              capture.side !== undefined &&
              other.side === capture.side &&
              other.view === capture.view,
          ),
      )
      .map((capture) => repeatedSideMessage(capture.path));
  }

  /** Web applications the pull request changes without showing the result. */
  private findUnseenProjects(files: readonly ChangedFile[]): string[] {
    const projects = files
      .filter((file) => !UNSEEN_FILE_PATTERN.test(file.filename))
      .map((file) => WEB_FILE_PATTERN.exec(file.filename)?.groups?.["project"])
      .filter((project) => project !== undefined);

    // A renamed or edited file is an old capture, so it shows nothing new.
    const captured = files.filter(
      (file) =>
        file.status === "added" && SCREENSHOT_PATTERN.test(file.filename),
    );

    return [...new Set(projects)].filter(
      (project) =>
        !captured.some((file) => file.filename.startsWith(`${project}/`)),
    );
  }

  /** Whether the description already shows every screenshot. */
  private isPosted({ body, rewritten, shown }: ScreenshotsState): boolean {
    return (
      rewritten === body &&
      (shown.length === 0 || body.search(BLOCK_PATTERN) !== -1)
    );
  }

  /** A slug in sentence case: `focus-menu` is "Focus menu". */
  private nameOf(slug: string): string {
    const words = slug.replaceAll("-", " ");

    return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
  }

  /** Posts the block when the description lacks it or holds an old one. */
  private post(state: ScreenshotsState): ScreenshotsOutcome {
    if (state.rewritten === state.body) {
      return { exitCode: 0, lines: ["✅ No screenshots to post"] };
    }

    this.runGithub(
      ["--method=PATCH", state.endpoint, "--input=-", "--silent"],
      JSON.stringify({ body: state.rewritten }),
    );

    return { exitCode: 0, lines: [`📸 Posted ${this.countOf(state)}`] };
  }

  /** Reads the well-named files as captures, sorted by their timestamps. */
  private readCaptures(files: readonly string[]): Capture[] {
    return files
      .filter((file) => SCREENSHOT_LAYOUT_PATTERN.test(file))
      .toSorted((left, right) =>
        path.posix.basename(left) < path.posix.basename(right) ? -1 : 1,
      )
      .flatMap((file) => {
        const { side, slug } =
          SCREENSHOT_NAME_PATTERN.exec(path.posix.basename(file))?.groups ?? {};

        return slug === undefined
          ? []
          : [
              {
                name: this.nameOf(slug),
                path: file,
                side,
                view: path.posix.join(path.posix.dirname(file), slug),
              },
            ];
      });
  }

  /** Reads the pull request, its screenshots, and the description they need. */
  private readState(endpoint: string): ScreenshotsState {
    const pull = this.request(pullRequestSchema, [endpoint]);
    const files = this.request(changedFilePagesSchema, [
      "--paginate",
      "--slurp",
      `${endpoint}/files?per_page=100`,
    ]).flat();
    const captures = this.readCaptures(
      files
        .filter((file) => file.status !== "removed")
        .map((file) => file.filename),
    );
    const tree = this.readTree(pull);
    const shown = this.collectViews(captures, pull);
    // GitHub's editor saves Windows line endings.
    const body = (pull.body ?? "").replaceAll("\r\n", "\n");
    const rewritten = this.rewriteBody(body, shown);

    return { body, captures, endpoint, files, rewritten, shown, tree };
  }

  /**
   * Lists every screenshots folder's files as they will be on `main`, so a
   * branch behind it is not blamed for what `main` already fixed.
   */
  private readTree(pull: PullRequest): string[] {
    return this.request(treeSchema, [
      `repos/{owner}/{repo}/git/trees/${pull.merge_commit_sha ?? pull.head.sha}?recursive=1`,
      '--jq=[.tree[] | select(.type == "blob").path]',
    ]).filter((file) => SCREENSHOT_PATTERN.test(file));
  }

  /** One view's name, and its image, or its two side by side. */
  private renderView(view: ScreenshotView): string {
    const images =
      view.before === undefined
        ? [`![${view.name}](${view.after})`]
        : [
            "| Before | After |",
            "| --- | --- |",
            `| ![${view.name} before](${view.before}) | ![${view.name} after](${view.after}) |`,
          ];

    return [`**${view.name}**`, "", ...images].join("\n");
  }

  /** Reads one GitHub REST response; `gh` fills in the repository. */
  private request<Schema extends z.ZodType>(
    schema: Schema,
    commandArguments: readonly string[],
  ): z.infer<Schema> {
    return schema.parse(JSON.parse(this.runGithub(commandArguments)));
  }

  /** The description with the block these views call for, or with none. */
  private rewriteBody(body: string, views: readonly ScreenshotView[]): string {
    const bare = body.replaceAll(BLOCK_PATTERN, "");
    const heading = TESTING_HEADING_PATTERN.exec(bare);

    if (heading === null || views.length === 0) return bare;

    const headingEnd = heading.index + heading[0].length;

    return [
      bare.slice(0, headingEnd),
      BLOCK_START,
      ...views.map((view) => this.renderView(view)),
      BLOCK_END,
      bare.slice(headingEnd).replace(/^\n+/u, ""),
    ].join("\n\n");
  }

  /** Runs one `gh api` request, or throws with what it said. */
  private runGithub(
    commandArguments: readonly string[],
    input?: string,
  ): string {
    const result = this.execution.execute(
      ["gh", "api", ...commandArguments],
      input === undefined ? {} : { input },
    );

    if (result.status !== 0) {
      throw new Error(
        requestFailedMessage(
          commandArguments.join(" "),
          this.execution.stderrOf(result).trim(),
        ),
      );
    }

    return result.stdout;
  }

  // 🌎 Public Methods

  /**
   * Posts the screenshots in `write`, or reports every problem in `check`.
   * @returns Lines to print, and the exit code.
   */
  public synchronize(mode: ScreenshotsMode): ScreenshotsOutcome {
    const number = this.configService.get("PULL_REQUEST", { infer: true });

    if (number === undefined || number === "") {
      return { exitCode: 1, lines: [PULL_REQUEST_UNSET_MESSAGE] };
    }

    const state = this.readState(`repos/{owner}/{repo}/pulls/${number}`);

    return mode === "write" ? this.post(state) : this.check(state);
  }
}
