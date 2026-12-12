# SempientorDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[candidates (18 tables)](#candidates-18-tables) · [Standalone tables](#standalone-tables)

## candidates (18 tables)

```mermaid
erDiagram
  direction LR
  candidates ||--o{ candidate_parts : parts
  candidates }o--|| surveys : survey
  candidate_parts }o--|| affixes : affix
  candidate_parts }o--|| candidates : candidate
  candidate_parts }o--|| morphemes : root
  candidate_parts }o--|| morpheme_senses : sense
  coinages }o--|| candidates : candidate
  model_verdicts }o--|| candidates : candidate
  morpheme_senses }o--|| affixes : affix
  morpheme_sense_members }o--|| morpheme_senses : sense
  morpheme_sense_members }o--|| word_affixes : wordAffix
  morpheme_sense_members }o--|| senses : wordSense
  morphemizations ||--o{ morphemization_parts : parts
  morphemizations }o--|| words : word
  morphemization_parts }o--|| affixes : affix
  morphemization_parts }o--|| morphemizations : morphemization
  morphemization_parts }o--|| morphemes : root
  occupancies }o--|| candidates : candidate
  occupancies }o--|| words : word
  pronunciations }o--|| words : word
  review_decisions }o--|| candidates : candidate
  semantic_cells }o--|| candidates : candidate
  senses }o--|| words : word
  words ||--o{ pronunciations : pronunciations
  words ||--o{ senses : senses
  word_affixes }o--|| affixes : affix
  word_affixes }o--|| words : stemWord
  word_affixes }o--|| words : word
  affixes {
    string id PK "not nullable"
    boolean attested "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string form "not nullable"
    enum kind "not nullable"
    string language "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    int wordCount "not nullable"
  }
  candidates {
    string id PK "not nullable"
    enum attestationSource "nullable"
    enum attestationVerdict "nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string form "not nullable"
    enum formVerdict "nullable"
    string surveyId "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  candidate_parts {
    string id PK "not nullable"
    string affixId "nullable"
    string candidateId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int position "not nullable"
    string rootId "nullable"
    string senseId "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  coinages {
    string id PK "not nullable"
    string candidateId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string definition "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  model_verdicts {
    string id PK "not nullable"
    enum assay "not nullable"
    string candidateId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string inputHash "not nullable"
    string model "not nullable"
    string modelVersion "not nullable"
    enum verdict "not nullable"
  }
  morphemes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string form "not nullable"
    enum kind "not nullable"
    string language "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  morpheme_senses {
    string id PK "not nullable"
    string affixId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string definition "nullable"
    halfvec embedding "nullable"
    string embeddingModel "nullable"
    string inducedModel "nullable"
    string inducedVersion "nullable"
    int position "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  morpheme_sense_members {
    string id PK "not nullable"
    string affixId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string senseId "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordAffixId "not nullable"
    string wordSenseId "nullable"
  }
  morphemizations {
    string id PK "not nullable"
    int alternative "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    enum status "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
  }
  morphemization_parts {
    string id PK "not nullable"
    string affixId "nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string morphemizationId "not nullable"
    int position "not nullable"
    string rootId "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  occupancies {
    string id PK "not nullable"
    string candidateId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
  }
  pronunciations {
    string id PK "not nullable"
    string accent "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string ipa "not nullable"
    enum source "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
  }
  review_decisions {
    string id PK "not nullable"
    string candidateId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    enum decision "not nullable"
    string definition "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  semantic_cells {
    string id PK "not nullable"
    string candidateId "not nullable"
    json cell "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int occupiedNeighbors "not nullable"
    int rank "not nullable"
  }
  senses {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    halfvec embedding "nullable"
    int embeddingDimensions "nullable"
    string embeddingModel "nullable"
    string embeddingVersion "nullable"
    string examples "not nullable"
    string gloss "not nullable"
    int position "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
  }
  surveys {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    enum kind "not nullable"
    json parameters "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  words {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string etymology "nullable"
    int etymologyNumber "not nullable"
    string hyphenation "nullable"
    string language "not nullable"
    string lemma "not nullable"
    string partOfSpeech "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  word_affixes {
    string id PK "not nullable"
    string affixId "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string stem "not nullable"
    string stemWordId "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
  }
```

## Standalone tables

```mermaid
erDiagram
  direction LR
  corpus_frequencies {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string language "not nullable"
    int occurrences "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string word "not nullable"
  }
  ingestion_checkpoints {
    string id PK "not nullable"
    int committedLines "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string source "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  phonotactic_biphones {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string following "not nullable"
    int occurrences "not nullable"
    string preceding "not nullable"
    float probability "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  phonotactic_segments {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int occurrences "not nullable"
    float probability "not nullable"
    string segment "not nullable"
    enum slot "not nullable"
    int slotIndex "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

<!-- postgresql-erd:end -->
