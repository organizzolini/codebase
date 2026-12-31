import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  buildReactNode,
  buildReactTemplates,
} from "../../../../../../../../../testing/component-templates";
import { ANALYSIS_MODULES } from "../../../../../../../../../testing/modules";
import { GraphDepthService } from "../../../graph-depth/graph-depth.service";
import { StronglyConnectedComponentsService } from "../../../strongly-connected-components/strongly-connected-components.service";

import { ComponentGraphService } from "./component-graph.service";

import type { CondensedGraph, DepthMeasurement } from "../../../../graph.types";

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
      templates: buildReactTemplates({
        First: {
          roots: [
            buildReactNode("dom-element", "div", [
              buildReactNode("component", "Second"),
            ]),
          ],
        },
        Leaf: {},
        Second: { roots: [buildReactNode("component", "First")] },
        Self: { roots: [buildReactNode("component", "Self")] },
      }),
    });

    expect(context.cyclicCallableIds.has("Self")).toBe(true);
    expect(context.cyclicCallableIds.has("First")).toBe(true);
    expect(context.cyclicCallableIds.has("Second")).toBe(true);
    expect(context.cyclicCallableIds.has("Leaf")).toBe(false);
    expect(context.componentDepthByCallable.get("First")).toBe(2);
    expect(context.componentIdByCallable.get("First")).toBe(
      context.componentIdByCallable.get("Second"),
    );
  });

  it("counts vendored, unresolved, and fragment-wrapped component leaves without treating DOM targetIds as components", () => {
    const service = new ComponentGraphService(
      new GraphDepthService(),
      new StronglyConnectedComponentsService(),
    );
    const context = service.buildContext({
      templates: buildReactTemplates({
        Recursive: {
          roots: [
            buildReactNode("component", "Recursive"),
            buildReactNode(
              "dom-element",
              "div",
              [
                buildReactNode("fragment", "<>", [
                  buildReactNode("vendored-component", "VendorLeaf"),
                ]),
              ],
              "Unrelated",
            ),
          ],
        },
      }),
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
      templates: buildReactTemplates({ Missing: {}, Present: {} }),
    });

    expect(context.componentIdByCallable.get("Present")).toBe(0);
    expect(context.componentIdByCallable.get("Missing")).toBeUndefined();
    expect(context.componentDepthByCallable.get("Present")).toBeUndefined();
  });
});
