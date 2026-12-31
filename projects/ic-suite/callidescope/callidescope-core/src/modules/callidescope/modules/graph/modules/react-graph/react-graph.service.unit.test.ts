import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  buildReactNode,
  buildReactTemplates,
} from "../../../../../../../testing/component-templates";
import { ANALYSIS_MODULES } from "../../../../../../../testing/modules";

import { ReactGraphService } from "./react-graph.service";

describe(ReactGraphService, () => {
  let service: ReactGraphService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ReactGraphService, {
      imports: [...ANALYSIS_MODULES],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReactGraphService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(ReactGraphService);
  });

  it("lists each root's component findings before its DOM ones", () => {
    const roots = [buildReactNode("dom-element", "div")];
    const templates = buildReactTemplates({
      Card: { roots },
      Panel: { roots },
    });

    const findings = service.measureReact({
      limits: { maximumComponentDepth: 0, maximumDomDepth: 0 },
      projectName: "alpha",
      roots: ["Panel", "Card"],
      templates,
    });

    expect(
      findings.map(({ metric, rootId }) => [rootId, metric]),
    ).toStrictEqual([
      ["Panel", "component-depth"],
      ["Panel", "dom-depth"],
      ["Card", "component-depth"],
      ["Card", "dom-depth"],
    ]);
  });
});
