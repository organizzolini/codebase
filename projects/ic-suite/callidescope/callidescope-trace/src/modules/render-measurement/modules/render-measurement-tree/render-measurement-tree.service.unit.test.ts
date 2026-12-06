import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { collectRenderTemplate } from "../../../../../testing/render-sites";
import { CallablesModule } from "../../../callables/callables.module";
import { GraphModule } from "../../../graph/graph.module";
import { RenderSitesModule } from "../../../render-sites/render-sites.module";
import { RenderSitesService } from "../../../render-sites/render-sites.service";
import { TagsModule } from "../../../tags/tags.module";
import { RenderMeasurementContextService } from "../../render-measurement-context.service";
import { RenderMeasurementService } from "../../render-measurement.service";

import { TreeAttachmentModule } from "./modules/tree-attachment/tree-attachment.module";
import { RenderMeasurementTreeModule } from "./render-measurement-tree.module";
import { RenderMeasurementTreeService } from "./render-measurement-tree.service";

import type { ReactNode, ReactNodeKind } from "@callidescope/core";

describe(RenderMeasurementTreeService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      RenderMeasurementTreeService,
      {
        imports: [TreeAttachmentModule],
      },
    );

    expect(instance).toBeInstanceOf(RenderMeasurementTreeService);
  });

  describe(RenderMeasurementService, () => {
    let service: RenderMeasurementService;
    let sites: RenderSitesService;

    beforeAll(async () => {
      ({ instance: service } = await buildTestingModule(
        RenderMeasurementService,
        {
          imports: [
            GraphModule,
            RenderMeasurementTreeModule,
            RenderSitesModule,
          ],
          providers: [RenderMeasurementContextService],
        },
      ));
      ({ instance: sites } = await buildTestingModule(RenderSitesService, {
        imports: [CallablesModule, RenderSitesModule, TagsModule],
      }));
    });

    function node(
      kind: ReactNodeKind,
      tagName: string,
      line: number,
    ): ReactNode {
      return {
        children: [],
        kind,
        location: { column: 1, filePath: "src/example.tsx", line },
        tagName,
        targetId: undefined,
      };
    }

    it("counts multiple root DOM siblings toward DOM breadth", () => {
      const findings = service.measureRender({
        limits: { maximumDomBreadth: 2 },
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

      expect(findings).toContainEqual(
        expect.objectContaining({ limit: 2, metric: "dom-breadth", value: 3 }),
      );
    });

    it("reports opaque vendor output even below a DOM limit", () => {
      const findings = service.measureRender({
        limits: { maximumDomDepth: 10 },
        roots: ["App"],
        templates: new Map([
          [
            "App",
            {
              childrenSlot: undefined,
              componentId: "App",
              roots: [node("vendored-component", "VendorWidget", 1)],
            },
          ],
        ]),
      });

      expect(findings).toContainEqual(
        expect.objectContaining({
          frames: [
            expect.objectContaining({
              kind: "vendored-component",
              tagName: "VendorWidget",
            }),
          ],
          isLowerBound: true,
          isUnresolved: true,
          limit: 10,
          metric: "dom-depth",
          value: 0,
        }),
      );
    });

    it("retains an opaque path when a different branch has greater DOM depth", () => {
      const findings = service.measureRender({
        limits: { maximumDomDepth: 10 },
        roots: ["App"],
        templates: new Map([
          [
            "App",
            {
              childrenSlot: undefined,
              componentId: "App",
              roots: [
                node("dom-element", "main", 1),
                node("vendored-component", "VendorWidget", 2),
              ],
            },
          ],
        ]),
      });

      expect(findings).toContainEqual(
        expect.objectContaining({
          frames: [expect.objectContaining({ tagName: "VendorWidget" })],
          isUnresolved: true,
        }),
      );
    });

    it.each([
      ["conditional", "true ? <A /> : <B />", 1, 2, 1],
      ["logical", "<main>{<A /> || <B />}</main>", 2, 3, 1],
      [
        "conditional with sibling",
        "<><Shared />{true ? <A /> : <B />}</>",
        1,
        2,
        2,
      ],
    ])(
      "measures %s alternatives without counting them as siblings",
      (_name, expression, limit, depth, breadth) => {
        const { collection, template } = collectRenderTemplate({
          displayName: "App",
          service: sites,
          source: `
          function A() { return <div />; }
          function B() { return <section><span /></section>; }
          function Shared() { return null; }
          function App() { return ${expression}; }
        `,
        });
        if (template === undefined) {
          throw new Error("Missing App template");
        }

        const findings = service.measureCollection({
          collection,
          rootGroups: [
            {
              limits: {
                maximumComponentBreadth: breadth,
                maximumDomDepth: limit,
              },
              roots: [template.componentId],
            },
          ],
        });

        expect(
          findings.some(({ metric }) => metric === "component-breadth"),
        ).toBe(false);
        expect(findings).toContainEqual(
          expect.objectContaining({ metric: "dom-depth", value: depth }),
        );
      },
    );
  });
});
