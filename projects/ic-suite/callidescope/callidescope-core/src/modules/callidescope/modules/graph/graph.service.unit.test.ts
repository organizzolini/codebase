import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../../../testing/modules";
import {
  buildFixtureProgram,
  buildFixtureServices,
  collectFixtureCallables,
  FIXTURE_ROOT,
} from "../../../../../testing/programs";

import { GraphService } from "./graph.service";
import { CallableBreadthService } from "./modules/callable-breadth/callable-breadth.service";
import { CallableGraphService } from "./modules/callable-graph/callable-graph.service";
import { ComponentTemplatesService } from "./modules/component-templates/component-templates.service";
import { EdgesModule } from "./modules/edges/edges.module";
import { EdgesService } from "./modules/edges/edges.service";
import { CallSitesService } from "./modules/edges/modules/call-sites/call-sites.service";
import { SymbolResolutionService } from "./modules/edges/modules/symbol-resolution/symbol-resolution.service";
import { GraphDepthService } from "./modules/graph-depth/graph-depth.service";
import { ComponentChildrenService } from "./modules/react-graph/modules/component-children/component-children.service";
import { ComponentGraphService } from "./modules/react-graph/modules/component-graph/component-graph.service";
import { ComponentMeasurementService } from "./modules/react-graph/modules/component-measurement/component-measurement.service";
import { ComponentTreeService } from "./modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service";
import { DomGraphService } from "./modules/react-graph/modules/dom-graph/dom-graph.service";
import { DomMeasurementService } from "./modules/react-graph/modules/dom-measurement/dom-measurement.service";
import { DomTreeService } from "./modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service";
import { ReactGraphService } from "./modules/react-graph/react-graph.service";
import { StronglyConnectedComponentsService } from "./modules/strongly-connected-components/strongly-connected-components.service";

import type {
  CallableCollection,
  DiscoveredCallable,
} from "../../../callables/callables.types";
import type { ReactNode, ReactTemplate } from "./graph.types";
import type { AssembledCallableGraph } from "./modules/callable-graph/callable-graph.types";

/** Assembles the callable graph for a set of in-memory files. */
function assemble(files: Record<string, string>): AssembledCallableGraph {
  const projectProgram = buildFixtureProgram(files);
  const fixture = buildFixtureServices({ projectProgram });
  const collection = collectFixtureCallables({
    projectProgram,
    services: fixture,
  });
  const stronglyConnectedComponentsService =
    new StronglyConnectedComponentsService();
  const depthService = new GraphDepthService();
  const childrenService = new ComponentChildrenService();
  const componentGraphService = new ComponentGraphService(
    depthService,
    stronglyConnectedComponentsService,
  );
  const domGraphService = new DomGraphService(
    stronglyConnectedComponentsService,
  );
  const subject = new GraphService(
    new CallableGraphService(
      new CallableBreadthService(),
      depthService,
      stronglyConnectedComponentsService,
    ),
    createMock<ComponentTemplatesService>(),
    fixture.edges,
    new ReactGraphService(
      componentGraphService,
      new ComponentMeasurementService(
        componentGraphService,
        new ComponentTreeService(childrenService),
      ),
      domGraphService,
      new DomMeasurementService(
        domGraphService,
        new DomTreeService(childrenService),
      ),
    ),
  );

  return subject.assembleCallables({
    callablesById: collection.byId,
    excludeCallees: [],
    includeConstructorEdges: true,
    workspaceRoot: FIXTURE_ROOT,
  });
}

const EDGE_PROVIDERS = [
  EdgesService,
  CallSitesService,
  SymbolResolutionService,
];

describe(GraphService, () => {
  let service: GraphService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(GraphService, {
      imports: [...ANALYSIS_MODULES],
      providers: EDGE_PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GraphService, {
      imports: [...ANALYSIS_MODULES],
      providers: EDGE_PROVIDERS,
    });

    expect(instance).toBeInstanceOf(GraphService);
  });

  it("assembles the call graph from the resolved edges", () => {
    const { graph } = assemble({
      "packages/example/src/index.ts": `
        function helper(): void {}
        export function entry(): void { helper(); }
      `,
    });

    expect(graph.edges).toHaveLength(1);
  });

  it("condenses a cycle into one component", () => {
    const { condensed } = assemble({
      "packages/example/src/index.ts": `
        export function ping(): void { pong(); }
        export function pong(): void { ping(); }
      `,
    });

    expect(
      condensed.memberIdsByComponent.some((members) => members.length > 1),
    ).toBe(true);
  });

  it("measures the breadth of the assembled graph", () => {
    const { breadthMeasurement } = assemble({
      "packages/example/src/index.ts": `
        function first(): void {}
        function second(): void {}
        export function entry(): void { first(); second(); }
      `,
    });

    const widest = Math.max(
      0,
      ...[...breadthMeasurement.byCallable.values()].map(
        (measured) => measured.breadth,
      ),
    );

    expect(widest).toBe(2);
  });

  it("measures the depth of the assembled graph", () => {
    const { measurement } = assemble({
      "packages/example/src/index.ts": `
        function three(): void {}
        function two(): void { three(); }
        export function one(): void { two(); }
      `,
    });

    const deepest = measurement.byComponent.reduce(
      (maximum, entry) => Math.max(maximum, entry.depth),
      0,
    );

    expect(deepest).toBe(3);
  });

  it("measures component and DOM findings together for React templates", () => {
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

    const findings = service.measureReact({
      limits: { maximumComponentDepth: 0, maximumDomDepth: 0 },
      projectName: "example",
      roots: ["Card"],
      templates: new Map([["Card", cardTemplate]]),
    });

    expect(findings.map(({ metric }) => metric)).toStrictEqual([
      "component-depth",
      "dom-depth",
    ]);
  });

  it("collects component templates once and measures grouped React roots", async () => {
    const callable = createMock<DiscoveredCallable>();
    const callableWithoutTemplate = createMock<DiscoveredCallable>();
    const rootTemplate: ReactTemplate = {
      childrenSlot: undefined,
      componentId: "Root",
      roots: [
        {
          children: [],
          kind: "component",
          location: { column: 1, filePath: "src/example.tsx", line: 2 },
          tagName: "Child",
          targetId: "Child",
        },
      ],
    };
    const templatesService = createMock<ComponentTemplatesService>();
    templatesService.collectTemplate.mockImplementation(
      ({ callable: candidate }) =>
        candidate === callable ? rootTemplate : undefined,
    );
    const built = await buildTestingModule(GraphService, {
      imports: [EdgesModule],
      providers: [
        CallableBreadthService,
        CallableGraphService,
        ComponentChildrenService,
        ComponentGraphService,
        ComponentMeasurementService,
        ComponentTreeService,
        DomGraphService,
        DomMeasurementService,
        DomTreeService,
        GraphDepthService,
        ReactGraphService,
        StronglyConnectedComponentsService,
        { provide: ComponentTemplatesService, useValue: templatesService },
      ],
    });
    const collection: CallableCollection = {
      byId: new Map([
        ["Root", callable],
        ["Unused", callableWithoutTemplate],
      ]),
      fileCount: 1,
      fileCountByProject: new Map([["example", 1]]),
    };

    const findings = built.instance.measureReactCollection({
      collection,
      rootGroups: [
        {
          limits: { maximumComponentDepth: 0 },
          projectName: "example",
          roots: ["Root"],
        },
        {
          limits: { maximumComponentDepth: 2 },
          projectName: "example",
          roots: ["Root"],
        },
      ],
    });

    expect(findings).toStrictEqual([
      expect.objectContaining({
        limit: 0,
        metric: "component-depth",
        projectName: "example",
        rootId: "Root",
        value: 2,
      }),
    ]);
  });
});
