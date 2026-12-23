import type { SkyfieldParameters } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-parameters/use-skyfield-parameters.types";
import type { SkyfieldOverrides } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/use-skyfield.types";

// 🏷️ Types

/**
 * The settings a slider shows.
 */
export type NumericSkySetting = {
  [Field in keyof SkyfieldOverrides]: SkyfieldOverrides[Field] extends number
    ? Field
    : never;
}[keyof SkyfieldOverrides];

/**
 * A color control: its link key, label, and field.
 */
export interface SkyColorControl {
  field:
    | "backgroundBottomColor"
    | "backgroundTopColor"
    | "boundaryColor"
    | "eclipticColor"
    | "lineColor";
  key: SkyParameterKey;
  label: string;
}

/**
 * A link key the sky menu sets, such as `skyfield.lat`.
 */
export type SkyParameterKey = keyof SkyfieldParameters;

/**
 * Sky key changes: a value to set, or undefined to reset.
 */
export type SkySearchChange = Partial<
  Pick<SkyfieldParameters, SkyParameterKey>
>;

/**
 * A slider control: its link key, field, range, step, and unit.
 */
export interface SkySliderControl {
  field: NumericSkySetting;
  key: SkyParameterKey;
  label: string;
  maximum: number;
  minimum: number;
  step: number;
  unit: string;
}
