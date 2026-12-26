import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { collectComponentTemplate } from "../../../../../../../../../../../testing/component-templates";
import { ANALYSIS_MODULES } from "../../../../../../../../../../../testing/modules";
import { ComponentTemplatesService } from "../../../../../component-templates/component-templates.service";
import { TagsService } from "../../../../../component-templates/modules/tags/tags.service";
import { DomMeasurementService } from "../../dom-measurement.service";

import { DomTreeService } from "./dom-tree.service";

import type { ReactNode } from "../../../../../../graph.types";
import type { ReactNodeKind } from "@callidescope/interface";

function node(kind: ReactNodeKind, tagName: string, line: number): ReactNode {
  return {
    children: [],
    kind,
    location: { column: 1, filePath: "src/example.tsx", line },
    tagName,
    targetId: undefined,
  };
}

describe(DomTreeService, () => {
  let measurementService: DomMeasurementService;
  let templatesService: ComponentTemplatesService;

  beforeAll(async () => {
    ({ instance: measurementService } = await buildTestingModule(
      DomMeasurementService,
      { imports: [...ANALYSIS_MODULES] },
    ));
    ({ instance: templatesService } = await buildTestingModule(
      ComponentTemplatesService,
      { imports: [...ANALYSIS_MODULES], providers: [TagsService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DomTreeService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(DomTreeService);
  });

  it("counts multiple root DOM siblings toward DOM breadth", () => {
    const findings = measurementService.measureDom({
      limits: { maximumDomBreadth: 2 },
      projectName: "example",
      roots: ["App"],
      templates: new Map([
        [
          "App",
          {
            childrenSlot: undefined,
            componentId: "App",
            roots: [
              node("dom-element", "header", 1),
              node("dom-element", "main", 2),
              node("dom-element", "footer", 3),
            ],
          },
        ],
      ]),
    });

    expect(findings).toStrictEqual([
      expect.objectContaining({ limit: 2, metric: "dom-breadth", value: 3 }),
    ]);
  });

  it.each([
    ["conditional", "true ? <A /> : <B />", 1, 2],
    ["logical", "<main>{<A /> || <B />}</main>", 2, 3],
    ["conditional with sibling", "<><Shared />{true ? <A /> : <B />}</>", 1, 2],
  ])(
    "measures %s alternatives without summing mutually exclusive DOM branches",
    (_name, expression, limit, depth) => {
      const { collection, template } = collectComponentTemplate({
        displayName: "App",
        service: templatesService,
        source: `
          function A() { return <div />; }
          function B() { return <section><span /></section>; }
          function Shared() { return <aside />; }
          function App() { return ${expression}; }
        `,
      });

      if (template === undefined) {
        throw new Error("Missing App template");
      }

      const templates = new Map(
        [...collection.byId.values()].flatMap((callable) => {
          const collected = templatesService.collectTemplate({
            callable,
            collection,
          });
          return collected === undefined
            ? []
            : [[collected.componentId, collected] as const];
        }),
      );

      const findings = measurementService.measureDom({
        limits: { maximumDomBreadth: 2, maximumDomDepth: limit },
        projectName: "example",
        roots: [template.componentId],
        templates,
      });

      expect(findings.some(({ metric }) => metric === "dom-breadth")).toBe(
        false,
      );
      expect(findings).toContainEqual(
        expect.objectContaining({ metric: "dom-depth", value: depth }),
      );
    },
  );

  it("keeps fragments out of DOM measurement paths", () => {
    const { collection, template } = collectComponentTemplate({
      displayName: "App",
      service: templatesService,
      source: `
        function Child() { return <i />; }
        function App() { return <><Child /></>; }
      `,
    });

    if (template === undefined) {
      throw new Error("Missing App template");
    }

    const templates = new Map(
      [...collection.byId.values()].flatMap((callable) => {
        const collected = templatesService.collectTemplate({
          callable,
          collection,
        });
        return collected === undefined
          ? []
          : [[collected.componentId, collected] as const];
      }),
    );

    const findings = measurementService.measureDom({
      limits: { maximumDomDepth: 0 },
      projectName: "example",
      roots: [template.componentId],
      templates,
    });

    expect(
      findings.flatMap(({ frames }) => frames.map(({ tagName }) => tagName)),
    ).not.toContain("<>");
  });
});
