# SempientorDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[words (3 tables)](#words-3-tables) · [Standalone tables](#standalone-tables)

## words (3 tables)

```mermaid
erDiagram
  direction LR
  pronunciations }o--|| words : word
  senses }o--|| words : word
  words ||--o{ pronunciations : pronunciations
  words ||--o{ senses : senses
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
  senses {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string examples "not nullable"
    string gloss "not nullable"
    int position "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    string wordId "not nullable"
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
```

## Standalone tables

```mermaid
erDiagram
  direction LR
  ingestion_checkpoints {
    string id PK "not nullable"
    int committedLines "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string source "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

<!-- postgresql-erd:end -->
