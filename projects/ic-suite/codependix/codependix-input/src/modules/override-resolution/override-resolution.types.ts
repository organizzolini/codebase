// 🏷️ Types

import type { ResolvedCodependixConfiguration } from "../configuration/configuration.types";
import type {
  CodependixConfiguration,
  CodependixConfigurationOverrides,
} from "@codependix/interface";

/** Arguments accepted when applying `--include`/`--exclude` overrides. */
export interface ApplyOverridesArguments {
  /** The configuration exactly as parsed, before any default is applied. */
  authored: CodependixConfiguration;
  overrides: CodependixConfigurationOverrides | undefined;
  /** The configuration with every default already applied. */
  resolved: ResolvedCodependixConfiguration;
}
