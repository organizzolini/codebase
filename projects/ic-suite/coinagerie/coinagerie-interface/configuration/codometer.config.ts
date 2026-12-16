import {
  codometerConfiguration,
  commentBudgetLimits,
  directoryLimitsFor,
} from "../../../../../configuration/ic-suite/codometer.config.js";

export default {
  ...codometerConfiguration,
  limits: [
    ...commentBudgetLimits,
    ...directoryLimitsFor({ broadDirectories: 0 }),
  ],
};
