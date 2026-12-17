import { Injectable } from "@nestjs/common";

import { CallableGraphService } from "./modules/callable-graph/callable-graph.service";
import { ComponentGraphService } from "./modules/component-graph/component-graph.service";
import { ComponentMeasurementService } from "./modules/component-measurement/component-measurement.service";
import { ComponentTemplatesService } from "./modules/component-templates/component-templates.service";
import { DomGraphService } from "./modules/dom-graph/dom-graph.service";
import { DomMeasurementService } from "./modules/dom-measurement/dom-measurement.service";
import { EdgesService } from "./modules/edges/edges.service";

import type {
  AssembleCallableGraphArguments,
  MeasureReactArguments,
  MeasureReactCollectionArguments,
  ReactTemplate,
} from "./graph.types";
import type { AssembledCallableGraph } from "./modules/callable-graph/callable-graph.types";
import type { CallableId, ReactResult } from "@callidescope/interface";

/**
 * Orchestrates graph assembly and measurement across callables, components, and DOM.
 */
@Injectable()
export class GraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callableGraphService: CallableGraphService,
    private readonly componentGraphService: ComponentGraphService,
    private readonly componentMeasurementService: ComponentMeasurementService,
    private readonly componentTemplatesService: ComponentTemplatesService,
    private readonly domGraphService: DomGraphService,
    private readonly domMeasurementService: DomMeasurementService,
    private readonly edgesService: EdgesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Builds the callable graph and everything derived from it. */
  public assembleCallables(
    args: AssembleCallableGraphArguments,
  ): AssembledCallableGraph {
    return this.callableGraphService.assemble({
      callableIds: args.callablesById.keys(),
      edges: this.edgesService.build({
        callablesById: args.callablesById,
        excludeCallees: args.excludeCallees,
        includeConstructorEdges: args.includeConstructorEdges,
        workspaceRoot: args.workspaceRoot,
      }),
    });
  }

  /** Measures component and DOM findings below the supplied React roots. */
  public measureReact(args: MeasureReactArguments): ReactResult[] {
    const componentContext = this.componentGraphService.buildContext({
      templates: args.templates,
    });
    const domContext = this.domGraphService.buildContext({
      templates: args.templates,
    });
    const findings: ReactResult[] = [];

    for (const rootId of args.roots) {
      findings.push(
        ...this.componentMeasurementService.measureRoot({
          context: componentContext,
          limits: args.limits,
          projectName: args.projectName,
          rootId,
        }),
        ...this.domMeasurementService.measureRoot({
          context: domContext,
          limits: args.limits,
          projectName: args.projectName,
          rootId,
        }),
      );
    }

    return findings;
  }

  /** Collects component templates once and measures each group's React roots. */
  public measureReactCollection(
    args: MeasureReactCollectionArguments,
  ): ReactResult[] {
    const templates = new Map<CallableId, ReactTemplate>();

    for (const callable of args.collection.byId.values()) {
      const template = this.componentTemplatesService.collectTemplate({
        callable,
        collection: args.collection,
      });

      if (template !== undefined) {
        templates.set(template.componentId, template);
      }
    }

    const componentContext = this.componentGraphService.buildContext({
      templates,
    });
    const domContext = this.domGraphService.buildContext({ templates });
    const findings: ReactResult[] = [];

    for (const rootGroup of args.rootGroups) {
      for (const rootId of rootGroup.roots) {
        findings.push(
          ...this.componentMeasurementService.measureRoot({
            context: componentContext,
            limits: rootGroup.limits,
            projectName: rootGroup.projectName,
            rootId,
          }),
          ...this.domMeasurementService.measureRoot({
            context: domContext,
            limits: rootGroup.limits,
            projectName: rootGroup.projectName,
            rootId,
          }),
        );
      }
    }

    return findings;
  }
}
