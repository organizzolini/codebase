import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/database.constants";

import type {
  GrammaticalAspect,
  GrammaticalDeixis,
  GrammaticalForm,
  GrammaticalMood,
  GrammaticalNumber,
  GrammaticalPerson,
  GrammaticalPolarity,
  GrammaticalTense,
  GrammaticalVoice,
} from "./grammatical-axis.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The columns every grammatical example table shares; each subclass adds its parent. */
export abstract class GrammaticalExample extends PostgresqlUpdatableEntity {
  /** The row this example belongs to. */
  abstract parent: PostgresqlUpdatableEntity;

  @Column("bigint", {
    comment: "The example's 1-based rank among its parent's examples",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  rank!: number;

  @Column("text", {
    comment: "The example sentence pattern, with {placeholders}",
  })
  text!: string;
}

/** One usage example of a grammatical aspect. */
@Entity({
  comment: "A usage example of a grammatical aspect",
  name: "grammatical_aspect_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalAspectExample extends GrammaticalExample {
  @JoinColumn({ name: "aspect_id" })
  @ManyToOne("GrammaticalAspect", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalAspect>;
}

/** One usage example of a grammatical deixis. */
@Entity({
  comment: "A usage example of a grammatical deixis",
  name: "grammatical_deixis_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalDeixisExample extends GrammaticalExample {
  @JoinColumn({ name: "deixis_id" })
  @ManyToOne("GrammaticalDeixis", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalDeixis>;
}

/** One usage example of a grammatical form. */
@Entity({
  comment: "A usage example of a grammatical form",
  name: "grammatical_form_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalFormExample extends GrammaticalExample {
  @JoinColumn({ name: "form_id" })
  @ManyToOne("GrammaticalForm", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalForm>;
}

/** One usage example of a grammatical mood. */
@Entity({
  comment: "A usage example of a grammatical mood",
  name: "grammatical_mood_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalMoodExample extends GrammaticalExample {
  @JoinColumn({ name: "mood_id" })
  @ManyToOne("GrammaticalMood", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalMood>;
}

/** One usage example of a grammatical number. */
@Entity({
  comment: "A usage example of a grammatical number",
  name: "grammatical_number_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalNumberExample extends GrammaticalExample {
  @JoinColumn({ name: "number_id" })
  @ManyToOne("GrammaticalNumber", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalNumber>;
}

/** One usage example of a grammatical person. */
@Entity({
  comment: "A usage example of a grammatical person",
  name: "grammatical_person_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalPersonExample extends GrammaticalExample {
  @JoinColumn({ name: "person_id" })
  @ManyToOne("GrammaticalPerson", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalPerson>;
}

/** One usage example of a grammatical polarity. */
@Entity({
  comment: "A usage example of a grammatical polarity",
  name: "grammatical_polarity_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalPolarityExample extends GrammaticalExample {
  @JoinColumn({ name: "polarity_id" })
  @ManyToOne("GrammaticalPolarity", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalPolarity>;
}

/** One usage example of a grammatical tense. */
@Entity({
  comment: "A usage example of a grammatical tense",
  name: "grammatical_tense_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalTenseExample extends GrammaticalExample {
  @JoinColumn({ name: "tense_id" })
  @ManyToOne("GrammaticalTense", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalTense>;
}

/** One usage example of a grammatical voice. */
@Entity({
  comment: "A usage example of a grammatical voice",
  name: "grammatical_voice_examples",
})
@Index(["parent", "rank"], { unique: true })
export class GrammaticalVoiceExample extends GrammaticalExample {
  @JoinColumn({ name: "voice_id" })
  @ManyToOne("GrammaticalVoice", { nullable: false, onDelete: "CASCADE" })
  parent!: Relation<GrammaticalVoice>;
}
