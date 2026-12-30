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

  it("measures component and DOM findings across grouped roots", () => {
    const div: ReactNode = {
      children: [],
      kind: "dom-element",
      location: { column: 1, filePath: "src/example.tsx", line: 1 },
      tagName: "div",
      targetId: undefined,
    };
    const cardTemplate: ReactTemplate = {
      childrenSlot: undefined,
      componentId: "Card",
      roots: [div],
    };

    const findings = service.measureGroups({
      rootGroups: [
        {
          limits: { maximumComponentDepth: 0, maximumDomDepth: 0 },
          projectName: "alpha",
          roots: ["Card"],
        },
        {
          limits: { maximumComponentDepth: 2, maximumDomDepth: 2 },
          projectName: "beta",
          roots: ["Card"],
        },
      ],
      templates: new Map([["Card", cardTemplate]]),
    });

    expect(
      findings.map(({ metric, projectName }) => [projectName, metric]),
    ).toStrictEqual([
      ["alpha", "component-depth"],
      ["alpha", "dom-depth"],
    ]);
  });
});
