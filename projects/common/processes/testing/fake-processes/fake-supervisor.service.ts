import { SupervisorService } from "../../src/index";

/**
 * A supervisor that runs through the given execution service, so its commands
 * are recorded there, and that waits without sleeping.
 */
export class FakeSupervisorService extends SupervisorService {
  /** Resolves at once, so a test never waits on a clock. */
  public override async wait(): Promise<void> {}
}
