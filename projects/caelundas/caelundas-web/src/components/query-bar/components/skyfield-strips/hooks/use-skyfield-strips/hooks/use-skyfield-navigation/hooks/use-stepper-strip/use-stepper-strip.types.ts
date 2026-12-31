import type { QueryMenuModel, QueryStripModel } from "@codebase/presentation";
import type { LucideIcon } from "lucide-react";

// 🏷️ Types

/** What a stepper strip is built from. */
export interface StepperStripParts {
  icon: LucideIcon;
  /** Sets the value; without one, it only reads. */
  menu: QueryMenuModel | undefined;
  nextIcon: LucideIcon;
  nextLabel: string;
  /** Steps on; undefined at the end. */
  onNext: (() => void) | undefined;
  /** Steps back; undefined at the start. */
  onPrevious: (() => void) | undefined;
  previousIcon: LucideIcon;
  previousLabel: string;
  title: string;
  valueLabel: string;
}

/**
 * What useStepperStrip returns.
 */
export interface UseStepperStripResult {
  /**
   * A strip of a step back, the value, and a step on.
   */
  buildStepperStrip: (spec: Readonly<StepperStripParts>) => QueryStripModel;
}
