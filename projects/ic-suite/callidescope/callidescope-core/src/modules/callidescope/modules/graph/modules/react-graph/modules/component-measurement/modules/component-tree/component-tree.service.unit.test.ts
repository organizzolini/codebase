import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { collectComponentTemplate } from "../../../../../../../../../../../testing/component-templates";
import { ANALYSIS_MODULES } from "../../../../../../../../../../../testing/modules";
import { ComponentTemplatesService } from "../../../../../component-templates/component-templates.service";
import { TagsService } from "../../../../../component-templates/modules/tags/tags.service";
import { ComponentMeasurementService } from "../../component-measurement.service";

import { ComponentTreeService } from "./component-tree.service";

describe(ComponentTreeService, () => {
  let measurementService: ComponentMeasurementService;
  let templatesService: ComponentTemplatesService;

  beforeAll(async () => {
    ({ instance: measurementService } = await buildTestingModule(
      ComponentMeasurementService,
      { imports: [...ANALYSIS_MODULES] },
    ));
    ({ instance: templatesService } = await buildTestingModule(
      ComponentTemplatesService,
      { imports: [...ANALYSIS_MODULES], providers: [TagsService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComponentTreeService, {
      imports: [...ANALYSIS_MODULES],
    });

    expect(instance).toBeInstanceOf(ComponentTreeService);
  });

  it.each([
    ["conditional", "true ? <A /> : <B />", 1],
    ["logical", "<main>{<A /> || <B />}</main>", 1],
    ["conditional with sibling", "<><Shared />{true ? <A /> : <B />}</>", 2],
  ])(
    "measures %s alternatives without summing mutually exclusive component branches",
    (_name, expression, breadth) => {
      const { collection, template } = collectComponentTemplate({
        displayName: "App",
        service: templatesService,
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

      const findings = measurementService.measureComponents({
        limits: { maximumComponentBreadth: breadth },
        projectName: "example",
        roots: [template.componentId],
        templates,
      });

      expect(findings).toStrictEqual([]);
    },
  );

  it("keeps fragments out of component measurement paths", () => {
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

    const findings = measurementService.measureComponents({
      limits: { maximumComponentDepth: 0 },
      projectName: "example",
      roots: [template.componentId],
      templates,
    });

    expect(
      findings.flatMap(({ frames }) => frames.map(({ tagName }) => tagName)),
    ).not.toContain("<>");
  });
});
