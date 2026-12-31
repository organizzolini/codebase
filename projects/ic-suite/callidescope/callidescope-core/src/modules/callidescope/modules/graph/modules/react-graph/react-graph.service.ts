import { Injectable } from "@nestjs/common";

import { ComponentMeasurementService } from "./modules/component-measurement/component-measurement.service";
import { DomMeasurementService } from "./modules/dom-measurement/dom-measurement.service";

import type { MeasureReactArguments } from "../../graph.types";
import type { ReactResult } from "@callidescope/interface";

/**
 * Measures the component and DOM trees below one group of React roots.
 */
@Injectable()
export class ReactGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly componentMeasurementService: ComponentMeasurementService,
    private readonly domMeasurementService: DomMeasurementService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Measures both trees, listing each root's component findings before its DOM ones. */
  public measureReact(args: MeasureReactArguments): ReactResult[] {
    return [
      ...this.componentMeasurementService.measureComponents(args),
      ...this.domMeasurementService.measureDom(args),
    ].toSorted(
      (left, right) =>
        args.roots.indexOf(left.rootId) - args.roots.indexOf(right.rootId),
    );
  }
}
