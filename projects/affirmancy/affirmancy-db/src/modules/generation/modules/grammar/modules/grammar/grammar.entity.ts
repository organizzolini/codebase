import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import {
  EMOJI_CHECK_EXPRESSION,
  EMOJI_CHECK_NAME,
  SLUG_CHECK_EXPRESSION,
  SLUG_CHECK_NAME,
} from "../../../../../database/database.constants";

import type { GrammaticalDeixis } from "../clausal-axes/modules/grammatical-deixis/grammatical-deixis.entity";
import type { GrammaticalNumber } from "../clausal-axes/modules/grammatical-number/grammatical-number.entity";
import type { GrammaticalPerson } from "../clausal-axes/modules/grammatical-person/grammatical-person.entity";
import type { GrammaticalPolarity } from "../clausal-axes/modules/grammatical-polarity/grammatical-polarity.entity";
import type { GrammaticalAspect } from "../verbal-axes/modules/grammatical-aspect/grammatical-aspect.entity";
import type { GrammaticalForm } from "../verbal-axes/modules/grammatical-form/grammatical-form.entity";
import type { GrammaticalMood } from "../verbal-axes/modules/grammatical-mood/grammatical-mood.entity";
import type { GrammaticalTense } from "../verbal-axes/modules/grammatical-tense/grammatical-tense.entity";
import type { GrammaticalVoice } from "../verbal-axes/modules/grammatical-voice/grammatical-voice.entity";
import type { Relation } from "typeorm";

/**
 * One affirmation grammar: a value on each axis, or none. The seed builds its
 * name and slug from the values. No two rows choose the same values; the
 * migration adds `NULLS NOT DISTINCT`.
 */
@Check(EMOJI_CHECK_NAME, EMOJI_CHECK_EXPRESSION)
@Check(SLUG_CHECK_NAME, SLUG_CHECK_EXPRESSION)
@Entity({
  comment: "An affirmation grammar: one value, or none, on each axis",
  name: "grammars",
})
@Unique([
  "aspect",
  "deixis",
  "form",
  "mood",
  "number",
  "person",
  "polarity",
  "tense",
  "voice",
])
export class Grammar extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "aspect_id" })
  @ManyToOne("GrammaticalAspect", { nullable: true, onDelete: "RESTRICT" })
  aspect?: null | Relation<GrammaticalAspect>;

  @JoinColumn({ name: "deixis_id" })
  @ManyToOne("GrammaticalDeixis", { nullable: true, onDelete: "RESTRICT" })
  deixis?: null | Relation<GrammaticalDeixis>;

  @Column("varchar", {
    comment: "The emoji that prefixes the derived name",
    length: 16,
  })
  emoji!: string;

  @JoinColumn({ name: "form_id" })
  @ManyToOne("GrammaticalForm", { nullable: true, onDelete: "RESTRICT" })
  form?: null | Relation<GrammaticalForm>;

  @JoinColumn({ name: "mood_id" })
  @ManyToOne("GrammaticalMood", { nullable: true, onDelete: "RESTRICT" })
  mood?: null | Relation<GrammaticalMood>;

  @Column("varchar", {
    comment:
      "The grammar's Title Case display name, built from its values (e.g. 'First Person Singular Present Simple Active Indicative')",
    length: 128,
    unique: true,
  })
  name!: string;

  @Column("text", {
    comment: "What this grammar asserts, in a sentence",
  })
  note!: string;

  @JoinColumn({ name: "number_id" })
  @ManyToOne("GrammaticalNumber", { nullable: true, onDelete: "RESTRICT" })
  number?: null | Relation<GrammaticalNumber>;

  @JoinColumn({ name: "person_id" })
  @ManyToOne("GrammaticalPerson", { nullable: true, onDelete: "RESTRICT" })
  person?: null | Relation<GrammaticalPerson>;

  @JoinColumn({ name: "polarity_id" })
  @ManyToOne("GrammaticalPolarity", { nullable: true, onDelete: "RESTRICT" })
  polarity?: null | Relation<GrammaticalPolarity>;

  @Column("varchar", {
    comment: "The grammar's identifier, lower kebab case, built from its name",
    length: 128,
    unique: true,
  })
  slug!: string;

  @JoinColumn({ name: "tense_id" })
  @ManyToOne("GrammaticalTense", { nullable: true, onDelete: "RESTRICT" })
  tense?: null | Relation<GrammaticalTense>;

  @JoinColumn({ name: "voice_id" })
  @ManyToOne("GrammaticalVoice", { nullable: true, onDelete: "RESTRICT" })
  voice?: null | Relation<GrammaticalVoice>;
}
