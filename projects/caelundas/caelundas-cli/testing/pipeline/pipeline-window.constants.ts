// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Sweep timeout, 480s: the slowest sweep took 239s on a 4 vCPU CI runner, so
 * this leaves twice that. Resize from a passing CI run, not local.
 */
export const PIPELINE_TEST_TIMEOUT_MILLISECONDS = 480_000;
