import path from "node:path";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService } from "@codebase/processes";

import {
  BLOCK_END,
  BLOCK_PATTERN,
  BLOCK_START,
  changedFilePagesSchema,
  comparisonSchema,
  duplicateMessage,
  FORMAT_PATTERN,
  layoutMessage,
  missingAfterMessage,
  missingScreenshotMessage,
  NOT_POSTED_MESSAGE,
  PULL_REQUEST_UNSET_MESSAGE,
  pullRequestSchema,
  requestFailedMessage,
  SCREENSHOT_LAYOUT_PATTERN,
  SCREENSHOT_NAME_PATTERN,
  SCREENSHOT_PATTERN,
  SIDE_PATTERN,
  TESTING_HEADING_PATTERN,
  treeSchema,
  UNSEEN_FILE_PATTERN,
  WEB_FILE_PATTERN,
} from "./pull-request-screenshots.constants";

import type { Environment } from "../../integration.types";
import type {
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
 * The changed files decide which views show. An overwritten one's before is
 * the same file where the branch left `main`.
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

  /** Where GitHub serves one file, as an image, at one commit. */
  private addressOf(pull: PullRequest, sha: string, file: string): string {
    return `${pull.base.repo.html_url}/blob/${sha}/${file}?raw=true`;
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

  /** Groups the changed screenshots into views, in the order GitHub lists them. */
  private collectViews(
    files: readonly ChangedFile[],
    pull: PullRequest,
  ): ScreenshotView[] {
    const views = new Map<string, ScreenshotView>();
    const overwritten = files.filter((file) => file.status === "modified");
    const mergeBase = overwritten.length === 0 ? "" : this.readMergeBase(pull);

    for (const { filename, status } of files) {
      const { slug, stage } =
        SCREENSHOT_NAME_PATTERN.exec(path.posix.basename(filename))?.groups ??
        {};

      if (slug === undefined) continue;

      const viewPath = path.posix.join(path.posix.dirname(filename), slug);
      const view = views.get(viewPath) ?? {
        name: this.nameOf(slug),
        path: viewPath,
      };

      views.set(viewPath, view);

      view[stage === "before" ? "before" : "after"] = this.addressOf(
        pull,
        pull.head.sha,
        filename,
      );

      if (status === "modified" && stage !== "before") {
        view.previous = this.addressOf(pull, mergeBase, filename);
      }
    }

    return [...views.values()];
  }

  /** How many screenshots the pull request shows, in words. */
  private countOf({ shown }: ScreenshotsState): string {
    return `${String(shown.length)} screenshot${shown.length === 1 ? "" : "s"}`;
  }

  /** Everything about the files themselves that no edit to the body can fix. */
  private findFileProblems(state: ScreenshotsState): string[] {
    return [
      ...this.findUnseenProjects(state).map((project) =>
        missingScreenshotMessage(project),
      ),
      ...this.findLayoutProblems(state.tree),
    ];
  }

  /** Files out of place, sharing an image, or a before with no after. */
  private findLayoutProblems(tree: readonly string[]): string[] {
    const problems = tree
      .filter((file) => !SCREENSHOT_LAYOUT_PATTERN.test(file))
      .map((file) => layoutMessage(file));
    // An after's own name and its view's name stand for the same image.
    const images = tree.map((file) =>
      file.replace(FORMAT_PATTERN, "").replace(/_after$/u, ""),
    );

    for (const [index, image] of images.entries()) {
      const view = image.replace(SIDE_PATTERN, "");

      if (images.indexOf(image) !== index) {
        problems.push(duplicateMessage(image));
      }

      if (!images.includes(view)) problems.push(missingAfterMessage(view));
    }

    return problems;
  }

  /** The unchanged halves of the pairs a pull request changes. */
  private findOtherHalves(
    screenshots: readonly ChangedFile[],
    tree: readonly string[],
  ): ChangedFile[] {
    const changed = new Set(screenshots.map((file) => file.filename));
    const pairs = new Set([...changed].map((file) => this.pairOf(file)));

    return tree
      .filter((file) => !changed.has(file) && pairs.has(this.pairOf(file)))
      .map((filename) => ({ filename, status: "unchanged" }));
  }

  /** Web applications the pull request changes without showing the result. */
  private findUnseenProjects({
    files,
    screenshots,
  }: ScreenshotsState): string[] {
    const projects = files
      .filter((file) => !UNSEEN_FILE_PATTERN.test(file.filename))
      .map((file) => WEB_FILE_PATTERN.exec(file.filename)?.groups?.["project"])
      .filter((project) => project !== undefined);

    // A renamed file is an old capture, so it shows nothing about this change.
    const captured = screenshots.filter((file) => file.status !== "renamed");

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

  /** The path both halves of a pair share. */
  private pairOf(file: string): string {
    return file.replace(FORMAT_PATTERN, "").replace(SIDE_PATTERN, "");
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

  /** The commit where the pull request's branch left its base. */
  private readMergeBase(pull: PullRequest): string {
    return this.request(comparisonSchema, [
      `repos/{owner}/{repo}/compare/${pull.base.sha}...${pull.head.sha}`,
    ]).merge_base_commit.sha;
  }

  /** Reads the pull request, its screenshots, and the description they need. */
  private readState(endpoint: string): ScreenshotsState {
    const pull = this.request(pullRequestSchema, [endpoint]);
    const files = this.request(changedFilePagesSchema, [
      "--paginate",
      "--slurp",
      `${endpoint}/files?per_page=100`,
    ]).flat();
    const screenshots = files.filter(
      (file) =>
        file.status !== "removed" && SCREENSHOT_PATTERN.test(file.filename),
    );
    const tree = this.readTree(pull);
    const shown = this.collectViews(
      [...screenshots, ...this.findOtherHalves(screenshots, tree)],
      pull,
    ).filter((view) => view.after !== undefined);
    // GitHub's editor saves Windows line endings.
    const body = (pull.body ?? "").replaceAll("\r\n", "\n");
    const rewritten = this.rewriteBody(body, shown);

    return { body, endpoint, files, rewritten, screenshots, shown, tree };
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
    const before = view.before ?? view.previous;
    const images =
      before === undefined
        ? [`![${view.name}](${view.after ?? ""})`]
        : [
            "| Before | After |",
            "| --- | --- |",
            `| ![${view.name} before](${before}) | ![${view.name} after](${view.after ?? ""}) |`,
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
