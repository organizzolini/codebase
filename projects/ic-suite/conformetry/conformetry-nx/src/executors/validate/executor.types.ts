// 🏷️ Types

/** Options accepted by the conformetry validate executor. */
export interface ValidateExecutorOptions {
  /** The configuration to check against, which inference takes from the plugin's registration. */
  readonly configurationPath?: string;
  /** Language names to restrict the run to; every language when absent. */
  readonly languages?: string[];
  /**
   * Lowest passing score, 0 to 1. The run-level value is the weakest: a
   * generator's or group's threshold overrides it. Text from a command line.
   */
  readonly threshold?: number | string;
}
