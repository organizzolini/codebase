import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../../../../../testing/modules";

import { ReactGraphService } from "./react-graph.service";

import type { ReactNode, ReactTemplate } from "../../graph.types";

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
    const div: ReactNode = {
      children: [],
      kind: "dom-element",
      location: { column: 1, filePath: "src/example.tsx", line: 1 },
      tagName: "div",
      targetId: undefined,
    };
    const templates = new Map(
      ["Card", "Panel"].map((componentId): [string, ReactTemplate] => [
        componentId,
        { childrenSlot: undefined, componentId, roots: [div] },
      ]),
    );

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
