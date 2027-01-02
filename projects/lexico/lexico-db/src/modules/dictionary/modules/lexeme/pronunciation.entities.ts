import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import { pronunciationVariants } from "../../dictionary.constants";

import type { PronunciationVariant } from "../../dictionary.types";
import type { Lexeme } from "./lexeme.entities";

// 🧬 Entities

/**
 * A pronunciation record for a lexeme and pronunciation tradition.
 */
@Entity({
  comment:
    "A pronunciation variant (classical, ecclesiastical, or vulgar) for a Latin lexeme",
  name: "pronunciations",
})
@Index("pronunciations_natural_key", ["lexeme", "variant"], { unique: true })
export class Pronunciation extends PostgresqlDeletableEntity {
  @Index()
  @JoinColumn()
  @ManyToOne("Lexeme", "pronunciations", {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
    orphanedRowAction: "delete",
  })
  lexeme!: Lexeme;

  @Column("text", {
    comment: "Phonemic segmentation (e.g. a.moː)",
    nullable: true,
  })
  @Index()
  phonemes?: null | string;

  @Column("text", {
    comment: "Phonemic IPA transcription (e.g. /ˈaː.moː/)",
    nullable: true,
  })
  @Index()
  phonemic?: null | string;

  @Column("text", {
    comment: "Phonetic IPA transcription (e.g. [ˈäː.moː])",
    nullable: true,
  })
  phonetic?: null | string;

  @Column({
    comment: "Pronunciation tradition (classical, ecclesiastical, or vulgar)",
    enum: pronunciationVariants,
    type: "enum",
  })
  @Index()
  variant!: PronunciationVariant;
}
