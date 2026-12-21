import { Injectable } from "@nestjs/common";

import {
  DIAGRAM_NODE_PREFIX,
  MAXIMUM_DIAGRAM_NODES,
  MERMAID_FLOWCHART_HEADER,
  MERMAID_LABEL_ESCAPES,
} from "./mermaid-report.constants";

import type { FramedStack } from "../../report.types";
import type { MermaidDiagram } from "./mermaid-report.types";
import type {
  ReactFrame,
  ReactResult,
  StackFrame,
} from "@callidescope/interface";

/**
 * Draws a set of call stacks as one mermaid flowchart.
 *
 * One diagram for all stacks, because shared tails converge there and that convergence is what a
 * picture shows and an indented tree cannot.
 *
 * Labels carry only the callable's name. Signatures and docs belong to the tree rendering.
 */
@Injectable()
export class MermaidReportService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Draws one frame, or returns the identifier it already has. */
  private addFrame(args: {
    diagram: MermaidDiagram;
    frame: StackFrame;
    isEntryPoint: boolean;
  }): string {
    const existing = args.diagram.identifiersByCallable.get(args.frame.id);

    if (existing !== undefined) {
      return existing;
    }

    const identifier = `${DIAGRAM_NODE_PREFIX}${String(args.diagram.identifiersByCallable.size)}`;
    const label = this.renderLabel(args.frame);

    args.diagram.identifiersByCallable.set(args.frame.id, identifier);
    // A stadium for an entry point, a box for everything below it. Shape
    // rather than color: a diagram is read in whichever theme the reader has,
    // and only one of those is the one it was authored in.
    args.diagram.nodes.push(
      args.isEntryPoint
        ? `  ${identifier}(["${label}"])`
        : `  ${identifier}["${label}"]`,
    );

    return identifier;
  }

  /** Draws one stack into the diagram, reusing whatever it already holds. */
  private addStack(args: {
    diagram: MermaidDiagram;
    stack: FramedStack;
  }): void {
    const { diagram } = args;
    let previous: string | undefined;

    for (const [index, frame] of args.stack.frames.entries()) {
      const identifier = this.addFrame({
        diagram,
        frame,
        isEntryPoint: index === 0,
      });

      if (previous !== undefined && previous !== identifier) {
        diagram.edges.add(`  ${previous} --> ${identifier}`);
      }

      previous = identifier;
    }
  }

  /** Counts the callables a stack would add that the diagram lacks. */
  private countNewCallables(args: {
    diagram: MermaidDiagram;
    stack: FramedStack;
  }): number {
    const fresh = new Set(
      args.stack.frames
        .map((frame) => frame.id)
        .filter((id) => !args.diagram.identifiersByCallable.has(id)),
    );

    return fresh.size;
  }

  /** Renders a frame's label, escaping what mermaid would read as syntax. */
  private renderLabel(frame: StackFrame): string {
    let label = frame.displayName;

    for (const [character, escape] of MERMAID_LABEL_ESCAPES) {
      label = label.replaceAll(character, escape);
    }

    return frame.isCycle ? `${label} (cycle)` : label;
  }

  /** Turns one render path into the stack shape the diagram already draws. */
  private renderReactResultAsStack(finding: ReactResult): FramedStack {
    return {
      frames: finding.frames.map((frame) =>
        this.renderReactResultFrame({
          finding,
          frame,
        }),
      ),
    };
  }

  /** Gives a render node a stable diagram identity and a source-bearing label. */
  private renderReactResultFrame(args: {
    finding: ReactResult;
    frame: ReactFrame;
  }): StackFrame {
    const { finding, frame } = args;
    const { filePath, line } = frame.location;

    return {
      displayName: `${frame.kind} <${frame.tagName}> [${filePath}:${String(line)}]`,
      documentation: undefined,
      id: `${finding.rootId}#${finding.metric}#${frame.kind}#${filePath}:${String(line)}#${frame.tagName}`,
      isCycle: false,
      location: frame.location,
      signature: undefined,
    };
  }

  // 🌎 Public Methods

  /** Wraps a built diagram in its fence, or says why there is none. */
  public renderDiagram(args: {
    diagram: MermaidDiagram;
    omitted: number;
  }): string {
    if (args.diagram.nodes.length === 0) {
      return "None.";
    }

    const fence = [
      "```mermaid",
      MERMAID_FLOWCHART_HEADER,
      ...args.diagram.nodes,
      ...args.diagram.edges,
      "```",
    ].join("\n");

    return args.omitted === 0
      ? fence
      : `${fence}\n\n_${String(args.omitted)} further call stacks are not drawn: the diagram is at its ${String(MAXIMUM_DIAGRAM_NODES)}-callable limit._`;
  }

  /** Draws each React result as a stack, sharing nodes at the same source location. */
  public renderReactResults(args: { results: readonly ReactResult[] }): string {
    return this.renderStacks({
      stacks: args.results.map((finding) =>
        this.renderReactResultAsStack(finding),
      ),
    });
  }

  /** Draws every stack that fits, deepest first, and says what did not. */
  public renderStacks(args: { stacks: readonly FramedStack[] }): string {
    const diagram: MermaidDiagram = {
      edges: new Set<string>(),
      identifiersByCallable: new Map<string, string>(),
      nodes: [],
    };
    let omitted = 0;

    for (const stack of args.stacks) {
      const total =
        diagram.identifiersByCallable.size +
        this.countNewCallables({ diagram, stack });

      if (total > MAXIMUM_DIAGRAM_NODES) {
        omitted += 1;
        continue;
      }

      this.addStack({ diagram, stack });
    }

    return this.renderDiagram({ diagram, omitted });
  }
}
