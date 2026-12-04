// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Sweep timeout, 240s: the slowest sweep took 101s on a 4 vCPU CI runner, so
 * this leaves more than twice that. Resize from a passing CI run, not local.
 */
export const PIPELINE_TEST_TIMEOUT_MILLISECONDS = 240_000;
