import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../../../../../../../testing/modules";
import { GraphDepthService } from "../../../graph-depth/graph-depth.service";
import { StronglyConnectedComponentsService } from "../../../strongly-connected-components/strongly-connected-components.service";

import { ComponentGraphService } from "./component-graph.service";

import type {
  CondensedGraph,
  DepthMeasurement,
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

describe(ComponentGraphService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComponentGraphService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(ComponentGraphService);
  });

  it("marks self-recursive and mutually recursive components as cyclic", () => {
    const service = new ComponentGraphService(
      new GraphDepthService(),
      new StronglyConnectedComponentsService(),
    );
    const context = service.buildContext({
      templates: new Map([
        [
          "First",
          buildTemplate("First", [
            buildNode({
              kind: "component",
              tagName: "Second",
              targetId: "Second",
            }),
          ]),
        ],
        ["Leaf", buildTemplate("Leaf")],
        [
          "Second",
          buildTemplate("Second", [
            buildNode({
              kind: "component",
              tagName: "First",
              targetId: "First",
            }),
          ]),
        ],
        [
          "Self",
          buildTemplate("Self", [
            buildNode({ kind: "component", tagName: "Self", targetId: "Self" }),
          ]),
        ],
      ]),
    });

    expect(context.cyclicCallableIds.has("Self")).toBe(true);
    expect(context.cyclicCallableIds.has("First")).toBe(true);
    expect(context.cyclicCallableIds.has("Second")).toBe(true);
    expect(context.cyclicCallableIds.has("Leaf")).toBe(false);
    expect(context.componentDepthByCallable.get("First")).toBe(2);
  });

  it("counts vendored, unresolved, and fragment-wrapped component leaves without treating DOM targetIds as components", () => {
    const service = new ComponentGraphService(
      new GraphDepthService(),
      new StronglyConnectedComponentsService(),
    );
    const context = service.buildContext({
      templates: new Map([
        [
          "Recursive",
          buildTemplate("Recursive", [
            buildNode({
              kind: "component",
              tagName: "Recursive",
              targetId: "Recursive",
            }),
            buildNode({
              children: [
                buildNode({
                  children: [
                    buildNode({
                      kind: "vendored-component",
                      tagName: "VendorLeaf",
                    }),
                  ],
                  kind: "fragment",
                  tagName: "<>",
                }),
              ],
              kind: "dom-element",
              tagName: "div",
              targetId: "Unrelated",
            }),
          ]),
        ],
      ]),
    });

    expect(context.componentDepthByCallable.get("Recursive")).toBe(2);
    expect(context.componentIdByCallable.has("Unrelated")).toBe(false);
  });

  it("skips missing condensed entries and incomplete depth tables", () => {
    const stronglyConnectedComponentsService =
      createMock<StronglyConnectedComponentsService>();
    const depthService = createMock<GraphDepthService>();
    const condensed: CondensedGraph<string | symbol> = {
      componentIdByNode: new Map([["Present", 0]]),
      memberIdsByComponent: [["Present"]],
      successorsByComponent: [new Set()],
    };
    const emptyDepths: DepthMeasurement = { byComponent: [] };
    stronglyConnectedComponentsService.condense.mockReturnValue(condensed);
    depthService.measure.mockReturnValue(emptyDepths);

    const context = new ComponentGraphService(
      depthService,
      stronglyConnectedComponentsService,
    ).buildContext({
      templates: new Map([
        ["Missing", buildTemplate("Missing")],
        ["Present", buildTemplate("Present")],
      ]),
    });

    expect(context.componentIdByCallable.get("Present")).toBe(0);
    expect(context.componentIdByCallable.get("Missing")).toBeUndefined();
    expect(context.componentDepthByCallable.get("Present")).toBeUndefined();
  });
});
