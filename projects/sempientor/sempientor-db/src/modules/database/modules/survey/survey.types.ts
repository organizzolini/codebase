import type { surveyKind } from "./survey.constants";

// 🏷️ Types

/** Union of survey kind values. */
export type SurveyKind = (typeof surveyKind)[keyof typeof surveyKind];
