import {
  buildReactResult,
  buildSourceLocation,
} from "@callidescope/interface/testing";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  buildEmptyCallGraphResult,
  buildProjectLimitsLookup,
  buildStackFrame,
} from "../../../testing/mocks";
import { ANALYSIS_MODULES } from "../../../testing/modules";

import { MarkdownReportService } from "./markdown-report.service";
import {
  MARKDOWN_DEEP_STACKS_HEADING,
  MARKDOWN_PROJECT_LIMITS_HEADING,
  MARKDOWN_PROJECT_LIMITS_SUMMARY,
  MARKDOWN_WIDE_CALLABLES_HEADING,
  NO_LIMIT_LABEL,
} from "./report.constants";

import type {
  ProjectLimits,
  ProjectLimitsLookup,
} from "../project-reports/project-reports.types";
import type {
  CallableBreadthReport,
  CallStack,
  ProjectReport,
} from "@callidescope/interface";

/** A callable with the given breadth and no callees, named uniquely. */
function callableBreadth(args: {
  breadth?: number;
  name: string;
}): CallableBreadthReport {
  return {
    breadth: args.breadth ?? 1,
    callees: [],
    displayName: args.name,
    id: args.name,
    location: buildSourceLocation({ filePath: `${args.name}.ts` }),
    signature: undefined,
  };
}

/** A lookup whose only project is the one `report` names, holding `limits`. */
function limitsLookup(limits: ProjectLimits): ProjectLimitsLookup {
  return {
    byProject: new Map([["example", limits]]),
    workspace: limits,
  };
}

/** A project report carrying the given stacks and nothing else. */
function report(stacks: CallStack[]): ProjectReport {
  return {
    callableBreadths: [],
    projectName: "example",
    stacks,
    summary: {
      callableCount: 4,
      cyclicComponentCount: 0,
      edgeCount: 3,
      entryPointCount: stacks.length,
      fileCount: 2,
      maximumDepth: 2,
      projectCount: 1,
      unresolvedCallCount: 0,
    },
  };
}

/** A stack of `depth` frames rooted at a named entry point. */
function stack(args: { depth?: number; entry: string }): CallStack {
  const depth = args.depth ?? 2;

  return {
    depth,
    entryPointKind: "decorated-method",
    frames: Array.from({ length: depth }, (_, index) =>
      buildStackFrame({
        displayName: index === 0 ? args.entry : `Frame${String(index)}`,
        location: buildSourceLocation({ filePath: `${args.entry}.ts` }),
      }),
    ),
    isLowerBound: false,
  };
}

describe(MarkdownReportService, () => {
  let service: MarkdownReportService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(MarkdownReportService, {
      imports: [...ANALYSIS_MODULES],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MarkdownReportService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(MarkdownReportService);
  });

  // 📚 Stacks

  it("numbers each stack and labels it with its entry point and depth", () => {
    const rendered = service.renderStacks({
      previewCount: 3,
      stacks: [stack({ entry: "Resolver.read" })],
    });

    expect(rendered).toContain("**1. `Resolver.read`** — depth 2");
    expect(rendered).toContain("decorated-method");
  });

  it("labels a stack with no frames as unknown", () => {
    const rendered = service.renderStacks({
      previewCount: 3,
      stacks: [{ ...stack({ entry: "Resolver.read" }), frames: [] }],
    });

    expect(rendered).toContain("**1. `unknown`**");
  });

  it("draws a mermaid diagram instead of a tree when asked to", () => {
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "diagram",
      report: report([stack({ entry: "Resolver.read" })]),
    });

    expect(rendered).toContain("flowchart LR");
  });

  it("marks an under-reported depth rather than stating it as fact", () => {
    const rendered = service.renderStacks({
      previewCount: 3,
      stacks: [{ ...stack({ entry: "Resolver.read" }), isLowerBound: true }],
    });

    expect(rendered).toContain("depth ≥ 2");
  });

  it("puts each stack tree in a fence so indentation survives", () => {
    expect(
      service.renderStacks({
        previewCount: 3,
        stacks: [stack({ entry: "Resolver.read" })],
      }),
    ).toContain("```text");
  });

  it("says plainly when there is nothing to show", () => {
    expect(service.renderStacks({ previewCount: 3, stacks: [] })).toBe("None.");
  });

  // 🪗 The disclosure

  it("shows every stack openly while they fit in the preview", () => {
    const rendered = service.renderStacks({
      previewCount: 3,
      stacks: [stack({ entry: "First" }), stack({ entry: "Second" })],
    });

    expect(rendered).not.toContain("<details>");
    expect(rendered).toContain("Second");
  });

  it("hides the stacks past the preview behind a disclosure", () => {
    const rendered = service.renderStacks({
      previewCount: 1,
      stacks: [
        stack({ entry: "First" }),
        stack({ entry: "Second" }),
        stack({ entry: "Third" }),
      ],
    });

    expect(rendered).toContain("<summary>2 more call stacks</summary>");
    expect(rendered).toContain("</details>");
  });

  it("still publishes the hidden stacks in full", () => {
    const rendered = service.renderStacks({
      previewCount: 1,
      stacks: [stack({ entry: "First" }), stack({ entry: "Second" })],
    });

    expect(rendered).toContain("**2. `Second`**");
  });

  // 📄 Sections and runs

  it("opens a project section with the configured heading", () => {
    expect(
      service.renderProjectSection({
        heading: "## 🔬 Callidescope",
        limits: buildProjectLimitsLookup(),
        previewCount: 3,
        rendering: "tree",
        report: report([stack({ entry: "Resolver.read" })]),
      }),
    ).toContain("## 🔬 Callidescope");
  });

  it("names the project a section describes", () => {
    expect(
      service.renderProjectSection({
        heading: "## 🔬 Callidescope",
        limits: buildProjectLimitsLookup(),
        previewCount: 3,
        rendering: "tree",
        report: report([]),
      }),
    ).toContain("`example`");
  });

  it("reports a project's counts and breadth", () => {
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      report: report([]),
    });

    expect(rendered).toContain("| Callables | 4 |");
    expect(rendered).toContain("### Breadth");
    expect(rendered).not.toContain("### Module spread");
    expect(rendered).not.toContain("### Possibly misplaced");
  });

  it("names the call-stacks section as depth, distinct from breadth", () => {
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      report: report([]),
    });

    expect(rendered).toContain("### Call stacks (depth)");
  });

  it("heads a whole run and counts the stacks over the depth limit", () => {
    const rendered = service.renderRun({
      description: undefined,
      heading: "# 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      result: buildEmptyCallGraphResult({
        deepStacks: [
          {
            ...stack({ entry: "Resolver.read" }),
            limit: 1,
            metric: "depth",
            value: 2,
          },
        ],
      }),
    });

    expect(rendered).toContain("# 🔬 Callidescope");
    expect(rendered).toContain("## Call stacks over the depth limit (1)");
  });

  it("heads a run's wide-callable section with its count", () => {
    const rendered = service.renderRun({
      description: undefined,
      heading: "# 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      result: buildEmptyCallGraphResult({
        wideCallables: [
          {
            breadth: 5,
            callees: [],
            displayName: "Orchestrator.run",
            id: "orchestrator",
            isLowerBound: false,
            limit: 3,
            location: buildSourceLocation(),
            metric: "breadth",
            signature: undefined,
            value: 5,
          },
        ],
      }),
    });

    expect(rendered).toContain("## Callables over the breadth limit (1)");
  });

  it("places a destination's description under the heading", () => {
    const rendered = service.renderRun({
      description: "Traced on every release.",
      heading: "# 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      result: buildEmptyCallGraphResult(),
    });

    expect(rendered).toContain("# 🔬 Callidescope\n\nTraced on every release.");
  });

  it("writes its subsections one level below the heading it was given", () => {
    const rendered = service.renderRun({
      description: undefined,
      heading: "## 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      result: buildEmptyCallGraphResult(),
    });

    expect(rendered).toContain("\n### Projects\n");
    expect(rendered).not.toContain("\n## Projects\n");
  });

  it("falls back to second-level subsections for a heading with no hashes", () => {
    const rendered = service.renderRun({
      description: undefined,
      heading: "**Callidescope**",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      result: buildEmptyCallGraphResult(),
    });

    expect(rendered).toContain("\n## Projects\n");
  });

  it("renders a run that found nothing without failing", () => {
    expect(
      service.renderRun({
        description: undefined,
        heading: "# 🔬 Callidescope",
        limits: buildProjectLimitsLookup(),
        previewCount: 3,
        rendering: "tree",
        result: buildEmptyCallGraphResult(),
      }),
    ).toContain("None.");
  });

  // 🚦 Gate findings

  it("renders the two findings a gate weighs and nothing else", () => {
    const rendered = service.renderFindings({
      deepStacks: [],
      previewCount: 3,
      wideCallables: [],
    });

    expect(rendered).toBe(
      [
        "## Call stacks over the depth limit (0)",
        "",
        "None.",
        "",
        "## Callables over the breadth limit (0)",
        "",
        "None.",
      ].join("\n"),
    );
  });

  it("heads a gate's sections with the same headings a whole run uses", () => {
    const deepStacks = [
      {
        ...stack({ entry: "Resolver.read" }),
        limit: 1,
        metric: "depth" as const,
        value: 2,
      },
    ];
    const run = service.renderRun({
      description: undefined,
      heading: "# 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      result: buildEmptyCallGraphResult({ deepStacks }),
    });

    // The headings live in one constant each, so a reader grepping a failed
    // pipeline for a run's heading finds a gate's, and vice versa.
    expect(run).toContain(`## ${MARKDOWN_DEEP_STACKS_HEADING} (1)`);
    expect(
      service.renderFindings({
        deepStacks,
        previewCount: 3,
        wideCallables: [],
      }),
    ).toContain(`## ${MARKDOWN_DEEP_STACKS_HEADING} (1)`);
  });

  it("names a wide callable with the limit it broke and where it lives", () => {
    const rendered = service.renderFindings({
      deepStacks: [],
      previewCount: 3,
      wideCallables: [
        {
          breadth: 12,
          callees: [],
          displayName: "AlphaService.orchestrate",
          id: "orchestrate",
          isLowerBound: false,
          limit: 8,
          location: buildSourceLocation({ filePath: "alpha.service.ts" }),
          metric: "breadth",
          signature: undefined,
          value: 12,
        },
      ],
    });

    // The limit is per project, so it cannot be inferred from the run and has
    // to be printed beside the breadth that broke it.
    expect(rendered).toContain(`## ${MARKDOWN_WIDE_CALLABLES_HEADING} (1)`);
    expect(rendered).toContain(
      "- `AlphaService.orchestrate` — 12 direct callees, limit 8 (alpha.service.ts)",
    );
  });

  it("prints a gate's deep stacks as trees rather than as a table", () => {
    const rendered = service.renderFindings({
      deepStacks: [
        {
          ...stack({ entry: "Resolver.read" }),
          limit: 1,
          metric: "depth",
          value: 2,
        },
      ],
      previewCount: 3,
      wideCallables: [],
    });

    expect(rendered).toContain("**1. `Resolver.read`** — depth 2");
  });

  it("prints a React result's metric, limit, and frames", () => {
    const rendered = service.renderFindings({
      deepStacks: [],
      previewCount: 3,
      reactResults: [
        buildReactResult({
          frames: [
            {
              kind: "component",
              location: buildSourceLocation({
                filePath: "src/app.tsx",
                line: 4,
              }),
              tagName: "App",
            },
            {
              kind: "component",
              location: buildSourceLocation({
                filePath: "src/card.tsx",
                line: 9,
              }),
              tagName: "Card",
            },
          ],
        }),
        buildReactResult({
          frames: [
            {
              kind: "vendored-component",
              location: buildSourceLocation({
                filePath: "src/app.tsx",
                line: 7,
              }),
              tagName: "LegacyPanel",
            },
            {
              kind: "dom-element",
              location: buildSourceLocation({
                filePath: "src/app.tsx",
                line: 8,
              }),
              tagName: "main",
            },
          ],
          isLowerBound: true,
          limit: 2,
          metric: "dom-depth",
          value: 3,
        }),
      ],
      wideCallables: [],
    });

    expect(rendered).toBe(
      [
        "## Call stacks over the depth limit (0)",
        "",
        "None.",
        "",
        "## Callables over the breadth limit (0)",
        "",
        "None.",
        "",
        "## React results (2)",
        "",
        "**1. `component-depth` — 2 > 1**",
        "",
        "```text",
        "🚀 component <App> [src/app.tsx:4]",
        "  └─> component <Card> [src/card.tsx:9]",
        "```",
        "",
        "**2. `dom-depth` — ≥ 3 > 2**",
        "",
        "```text",
        "🚀 vendored-component <LegacyPanel> [src/app.tsx:7]",
        "  └─> dom-element <main> [src/app.tsx:8]",
        "```",
      ].join("\n"),
    );
    expect(rendered).toContain("component-depth");
    expect(rendered).toContain("2 > 1");
    expect(rendered).toContain("component <App> [src/app.tsx:4]");
    expect(rendered).toContain("component <Card> [src/card.tsx:9]");
    expect(rendered).toContain("dom-depth");
    expect(rendered).toContain("≥ 3 > 2");
    expect(rendered).toContain("vendored-component <LegacyPanel>");
  });

  it("marks a lower-bound React result as a floor", () => {
    const rendered = service.renderFindings({
      deepStacks: [],
      previewCount: 3,
      reactResults: [
        buildReactResult({
          isLowerBound: true,
          metric: "dom-depth",
          value: 3,
        }),
      ],
      wideCallables: [],
    });

    expect(rendered).toContain("dom-depth");
    expect(rendered).toContain("≥ 3 > 1");
  });

  it("identifies the root of a React result without frames", () => {
    const rendered = service.renderFindings({
      deepStacks: [],
      previewCount: 3,
      reactResults: [
        buildReactResult({
          frames: [],
          metric: "dom-breadth",
          rootId: "src/routes/home.tsx#42",
        }),
      ],
      wideCallables: [],
    });

    expect(rendered).toContain("src/routes/home.tsx#42");
  });

  it("labels unresolved vendor output without claiming it broke a limit", () => {
    const rendered = service.renderFindings({
      deepStacks: [],
      previewCount: 3,
      reactResults: [
        buildReactResult({
          isLowerBound: true,
          isUnresolved: true,
          limit: 10,
          metric: "dom-depth",
          value: 0,
        }),
      ],
      wideCallables: [],
    });

    expect(rendered).toContain("unresolved");
    expect(rendered).not.toContain("> 10");
  });

  it("leaves whole-run output unchanged when there are no React results", () => {
    const args = {
      description: undefined,
      heading: "# 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree" as const,
      result: buildEmptyCallGraphResult(),
    };

    expect(service.renderRun(args)).toBe(
      [
        "# 🔬 Callidescope",
        "",
        "| Measure | Value |",
        "| --- | --- |",
        "| Callables | 0 |",
        "| Files | 0 |",
        "| Calls traced | 0 |",
        "| Call stacks | 0 |",
        "| Deepest stack | 0 |",
        "| Stacks through recursion | 0 |",
        "| Unfollowable calls | 0 |",
        "",
        "## Projects",
        "",
        "None.",
        "",
        "## Depth headroom",
        "",
        "| Headroom | Projects |",
        "| --- | --- |",
        "| over limit | 0 |",
        "| 0 — at limit | 0 |",
        "| 1 | 0 |",
        "| 2–3 | 0 |",
        "| 4+ | 0 |",
        "| no stacks | 0 |",
        "",
        "## Call stacks over the depth limit (0)",
        "",
        "None.",
        "",
        "## Callables over the breadth limit (0)",
        "",
        "None.",
        "",
      ].join("\n"),
    );
  });

  it("includes React results in a whole-run diagram", () => {
    const rendered = service.renderRun({
      description: undefined,
      heading: "# 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "diagram",
      result: buildEmptyCallGraphResult({
        reactResults: [
          buildReactResult({
            frames: [
              {
                kind: "component",
                location: buildSourceLocation({
                  filePath: "src/app.tsx",
                  line: 4,
                }),
                tagName: "App",
              },
            ],
          }),
          buildReactResult({
            frames: [
              {
                kind: "vendored-component",
                location: buildSourceLocation({
                  filePath: "src/legacy.tsx",
                  line: 8,
                }),
                tagName: "LegacyPanel",
              },
              {
                kind: "dom-element",
                location: buildSourceLocation({
                  filePath: "src/legacy.tsx",
                  line: 9,
                }),
                tagName: "main",
              },
            ],
            isLowerBound: true,
            limit: 2,
            metric: "dom-depth",
            value: 3,
          }),
        ],
      }),
    });

    expect(rendered).toBe(
      [
        "# 🔬 Callidescope",
        "",
        "| Measure | Value |",
        "| --- | --- |",
        "| Callables | 0 |",
        "| Files | 0 |",
        "| Calls traced | 0 |",
        "| Call stacks | 0 |",
        "| Deepest stack | 0 |",
        "| Stacks through recursion | 0 |",
        "| Unfollowable calls | 0 |",
        "",
        "## Projects",
        "",
        "None.",
        "",
        "## Depth headroom",
        "",
        "| Headroom | Projects |",
        "| --- | --- |",
        "| over limit | 0 |",
        "| 0 — at limit | 0 |",
        "| 1 | 0 |",
        "| 2–3 | 0 |",
        "| 4+ | 0 |",
        "| no stacks | 0 |",
        "",
        "## Call stacks over the depth limit (0)",
        "",
        "None.",
        "",
        "## Callables over the breadth limit (0)",
        "",
        "None.",
        "",
        "## React results (2)",
        "",
        "**1. `component-depth` — 2 > 1**",
        "",
        "**2. `dom-depth` — ≥ 3 > 2**",
        "",
        "```mermaid",
        "flowchart LR",
        '  n0(["component #lt;App#gt; [src/app.tsx:4]"])',
        '  n1(["vendored-component #lt;LegacyPanel#gt; [src/legacy.tsx:8]"])',
        '  n2["dom-element #lt;main#gt; [src/legacy.tsx:9]"]',
        "  n1 --> n2",
        "```",
        "",
      ].join("\n"),
    );
    expect(rendered).toContain("React results (2)");
    expect(rendered).toContain("flowchart LR");
    expect(rendered).toContain("component #lt;App#gt;");
    expect(rendered).toContain("dom-depth");
    expect(rendered).toContain("≥ 3 > 2");
  });

  // 🔬 A project's own limits

  it("states both limits a project declared for itself", () => {
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: limitsLookup({
        maximumCallableBreadth: 7,
        maximumCallableDepth: 4,
      }),
      previewCount: 3,
      rendering: "tree",
      report: report([]),
    });

    expect(rendered).toContain(`### ${MARKDOWN_PROJECT_LIMITS_HEADING}`);
    expect(rendered).toContain(MARKDOWN_PROJECT_LIMITS_SUMMARY);
    expect(rendered).toContain("| `maximumCallableDepth` | 4 |");
    expect(rendered).toContain("| `maximumCallableBreadth` | 7 |");
  });

  it("says a limit the project does not declare is none rather than a number", () => {
    // Breadth's usual case. Printing the workspace's number, or any number,
    // would claim a gate this project does not have.
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: limitsLookup({
        maximumCallableBreadth: undefined,
        maximumCallableDepth: 4,
      }),
      previewCount: 3,
      rendering: "tree",
      report: report([]),
    });

    expect(rendered).toContain(
      `| \`maximumCallableBreadth\` | ${NO_LIMIT_LABEL} |`,
    );
    expect(rendered).toContain("| `maximumCallableDepth` | 4 |");
  });

  it("reads the row for the project the section is about", () => {
    // Through the same `limitsFor` the index and the gate read, so a project's
    // own block cannot disagree with the workspace's view of that project.
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: buildProjectLimitsLookup({
        byProject: { example: 3 },
        maximumDepth: 17,
      }),
      previewCount: 3,
      rendering: "tree",
      report: report([]),
    });

    expect(rendered).toContain("| `maximumCallableDepth` | 3 |");
  });

  // 📊 Finding tables

  it("gives a wide callable a row naming its breadth and direct callees", () => {
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      report: {
        ...report([]),
        callableBreadths: [
          {
            breadth: 2,
            callees: [
              { displayName: "First.helper", id: "first" },
              { displayName: "Second.helper", id: "second" },
            ],
            displayName: "Orchestrator.run",
            id: "orchestrator",
            location: buildSourceLocation({
              filePath: "orchestrator.ts",
              line: 12,
            }),
            signature: undefined,
          },
        ],
      },
    });

    expect(rendered).toContain("| `Orchestrator.run` | 2 |");
    expect(rendered).toContain("`First.helper`");
    expect(rendered).toContain("`Second.helper`");
    expect(rendered).toContain("`orchestrator.ts:12`");
  });

  it("shows every breadth row openly while they fit in the preview", () => {
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      report: {
        ...report([]),
        callableBreadths: [
          callableBreadth({ name: "First" }),
          callableBreadth({ name: "Second" }),
        ],
      },
    });

    expect(rendered).not.toContain("<details>");
    expect(rendered).toContain("`Second`");
  });

  it("keeps multiline callable names and pipes within their table cells", () => {
    const callable = callableBreadth({ name: "each([\n  a | b\n])" });
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 3,
      rendering: "tree",
      report: {
        ...report([]),
        callableBreadths: [
          {
            ...callable,
            callees: [{ displayName: "callee(\n a | b)", id: "callee" }],
            location: buildSourceLocation({ filePath: "test.ts" }),
          },
        ],
      },
    });

    expect(rendered).toContain(
      "| `each([ a \\| b ])` | 1 | `callee( a \\| b)` | `test.ts:1` |",
    );
  });

  it("fences a name holding backticks wherever it prints one", () => {
    const callable = callableBreadth({ name: "each([`a`])" });
    const rendered = service.renderFindings({
      deepStacks: [
        {
          ...stack({ entry: "each([`a`])" }),
          limit: 1,
          metric: "depth",
          value: 2,
        },
      ],
      previewCount: 3,
      wideCallables: [
        {
          ...callable,
          isLowerBound: false,
          limit: 8,
          metric: "breadth",
          value: 12,
        },
      ],
    });

    expect(rendered).toContain("**1. ``each([`a`])``** — depth 2");
    expect(rendered).toContain("- ``each([`a`])`` — 1 direct callees, limit 8");
  });

  it("hides the breadth rows past the preview behind a disclosure", () => {
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 1,
      rendering: "tree",
      report: {
        ...report([]),
        callableBreadths: [
          callableBreadth({ name: "First" }),
          callableBreadth({ name: "Second" }),
          callableBreadth({ name: "Third" }),
        ],
      },
    });

    expect(rendered).toContain("<summary>2 more callables</summary>");
    expect(rendered).toContain("</details>");
  });

  it("still publishes the hidden breadth rows in full", () => {
    const rendered = service.renderProjectSection({
      heading: "## 🔬 Callidescope",
      limits: buildProjectLimitsLookup(),
      previewCount: 1,
      rendering: "tree",
      report: {
        ...report([]),
        callableBreadths: [
          callableBreadth({ name: "First" }),
          callableBreadth({ name: "Second" }),
        ],
      },
    });

    expect(rendered).toContain("| `Second` |");
  });
});
