import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../../../../../../../testing/modules";
import { StronglyConnectedComponentsService } from "../../../strongly-connected-components/strongly-connected-components.service";

import { DomGraphService } from "./dom-graph.service";

import type {
  CondensedGraph,
  ReactNode,
  ReactTemplate,
} from "../../../../graph.types";
import type { ReactNodeKind } from "@callidescope/interface";

function buildNode(args: {
  readonly children?: readonly ReactNode[];
  readonly kind: ReactNodeKind;
  readonly tagName: string;
  readonly targetId?: string;
}): ReactNode {
  return {
    children: args.children ?? [],
    kind: args.kind,
    location: { column: 1, filePath: "src/example.tsx", line: 1 },
    tagName: args.tagName,
    targetId: args.targetId,
  };
}

function buildTemplate(
  componentId: string,
  roots: readonly ReactNode[] = [],
): ReactTemplate {
  return { childrenSlot: undefined, componentId, roots };
}

describe(DomGraphService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DomGraphService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(DomGraphService);
  });

  it("groups mutually recursive components under one component index", () => {
    const context = new DomGraphService(
      new StronglyConnectedComponentsService(),
    ).buildContext({
      templates: new Map([
        [
          "First",
          buildTemplate("First", [
            buildNode({
              children: [
                buildNode({
                  kind: "component",
                  tagName: "Second",
                  targetId: "Second",
                }),
              ],
              kind: "dom-element",
              tagName: "div",
            }),
          ]),
        ],
        [
          "Second",
          buildTemplate("Second", [
            buildNode({
              kind: "component",
              tagName: "First",
              targetId: "First",
            }),
            buildNode({
              kind: "vendored-component",
              tagName: "VendorWidget",
            }),
          ]),
        ],
      ]),
    });

    expect(context.componentIdByCallable.get("First")).toBe(
      context.componentIdByCallable.get("Second"),
    );
  });

  it("skips callables absent from the condensed component map", () => {
    const stronglyConnectedComponentsService =
      createMock<StronglyConnectedComponentsService>();
    const condensed: CondensedGraph = {
      componentIdByNode: new Map([["Present", 0]]),
      memberIdsByComponent: [["Present"]],
      successorsByComponent: [new Set()],
    };
    stronglyConnectedComponentsService.condense.mockReturnValue(condensed);

    const context = new DomGraphService(
      stronglyConnectedComponentsService,
    ).buildContext({
      templates: new Map([
        ["Missing", buildTemplate("Missing")],
        ["Present", buildTemplate("Present")],
      ]),
    });

    expect(context.componentIdByCallable.get("Present")).toBe(0);
    expect(context.componentIdByCallable.get("Missing")).toBeUndefined();
  });
});
