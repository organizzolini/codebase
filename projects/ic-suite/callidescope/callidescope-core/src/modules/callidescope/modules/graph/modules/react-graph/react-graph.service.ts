import { Injectable } from "@nestjs/common";

import { ComponentGraphService } from "./modules/component-graph/component-graph.service";
import { ComponentMeasurementService } from "./modules/component-measurement/component-measurement.service";
import { DomGraphService } from "./modules/dom-graph/dom-graph.service";
import { DomMeasurementService } from "./modules/dom-measurement/dom-measurement.service";

import type { ReactRootGroup, ReactTemplate } from "../../graph.types";
import type { CallableId, ReactResult } from "@callidescope/interface";

/**
 * Builds shared component and DOM contexts and measures React root groups.
 */
@Injectable()
export class ReactGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly componentGraphService: ComponentGraphService,
    private readonly componentMeasurementService: ComponentMeasurementService,
    private readonly domGraphService: DomGraphService,
    private readonly domMeasurementService: DomMeasurementService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Builds shared component and DOM contexts once and evaluates each root group. */
  public measureGroups(args: {
    readonly rootGroups: readonly ReactRootGroup[];
    readonly templates: ReadonlyMap<CallableId, ReactTemplate>;
  }): ReactResult[] {
    const componentContext = this.componentGraphService.buildContext({
      templates: args.templates,
    });
    const domContext = this.domGraphService.buildContext({
      templates: args.templates,
    });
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
