import { projectDefaults } from "../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What meanderaw is held to, measured rather than assumed.
 *
 * Sixteen frames down `DrawCommand.run`, not the fourteen a run pointed at
 * this project alone reports. The gate widens its trace along the Nx
 * dependency graph, and the wider program resolves two more frames behind
 * that command — so the gate's number is the one written down here, because
 * the gate is the thing that enforces it.
 *
 * Measured by a run scoped to this project and its dependency closure, and set
 * **at** what it measured rather than above it: a stack or a callable at either
 * limit passes, so this gate is green the day it arrives and each number is a
 * starting point to ratchet down from rather than a target to grow into.
 *
 * Seven is the widest callable: four read seven collaborators each,
 * `IsForkCharacteristicService.compute` and `DrawRecordService.record` among
 * them. `CorpusService.ingestOne` made twelve calls until it named its steps
 * (`canonical`, `record`), so an eighth callee is a callable to split into
 * named steps.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 7,
    maximumCallableDepth: 16,
  },
};
