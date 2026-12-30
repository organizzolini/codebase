import { Injectable } from "@nestjs/common";

import { CallableGraphService } from "./modules/callable-graph/callable-graph.service";
import { ComponentTemplatesService } from "./modules/component-templates/component-templates.service";
import { EdgesService } from "./modules/edges/edges.service";
import { ReactGraphService } from "./modules/react-graph/react-graph.service";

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
    private readonly componentTemplatesService: ComponentTemplatesService,
    private readonly edgesService: EdgesService,
    private readonly reactGraphService: ReactGraphService,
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
    return this.reactGraphService.measureGroups({
      rootGroups: [
        {
          limits: args.limits,
          projectName: args.projectName,
          roots: args.roots,
        },
      ],
      templates: args.templates,
    });
  }

  /** Collects component templates once and measures each group's React roots. */
  public measureReactCollection(
    args: MeasureReactCollectionArguments,
  ): ReactResult[] {
    // No group to measure, so no template is worth collecting.
    if (args.rootGroups.length === 0) return [];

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

    return this.reactGraphService.measureGroups({
      rootGroups: args.rootGroups,
      templates,
    });
  }
}
