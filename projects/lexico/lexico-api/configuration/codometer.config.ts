import {
  codometerConfiguration,
  commentBudgetLimits,
  directoryLimitsFor,
} from "@codebase/configuration/codometer.config";

export default {
  ...codometerConfiguration,
  limits: [
    ...commentBudgetLimits,
    ...directoryLimitsFor({ broadDirectories: 11 }),
  ],
};
