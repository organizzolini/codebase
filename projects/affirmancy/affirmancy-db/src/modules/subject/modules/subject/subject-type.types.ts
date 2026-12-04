// 🏷️ Types

import type { SUBJECT_ENTITIES, SUBJECT_TYPES } from "../../subject.constants";

/** The concrete entity of one kind of subject. */
export type SubjectEntity = (typeof SUBJECT_ENTITIES)[number];

/** One subject: a row of the table its type names. */
export interface SubjectReference {
  readonly subjectId: string;
  readonly subjectType: SubjectType;
}

/** The type of a subject: the kind of subject, so its table. */
export type SubjectType = (typeof SUBJECT_TYPES)[number];
