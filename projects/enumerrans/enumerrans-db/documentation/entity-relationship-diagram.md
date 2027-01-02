# EnumerransDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[numbers (3 tables)](#numbers-3-tables) · [metric\_expressions (4 tables)](#metric_expressions-4-tables) · [tags (5 tables)](#tags-5-tables) · [Standalone tables](#standalone-tables)

## numbers (3 tables)

```mermaid
erDiagram
  direction LR
  aliquot_edges }o--|| numbers : sourceNumber
  divisor_edges }o--|| numbers : sourceNumber
  divisor_edges }o--|| numbers : targetNumber
  aliquot_edges {
    string kind PK "not nullable"
    int source PK "not nullable"
    int target "not nullable"
  }
  divisor_edges {
    int source PK "not nullable"
    int target PK "not nullable"
  }
  numbers {
    int value PK "not nullable"
    float abundancy "not nullable"
    int abundancyDenominator "not nullable"
    int abundancyNumerator "not nullable"
    int aliquotLength "nullable"
    int aliquotSum "not nullable"
    int biUnitaryDivisorSum "not nullable"
    int divisorCount "not nullable"
    int divisorSum "not nullable"
    int infinitaryDivisorSum "not nullable"
    int quasiAliquotLength "nullable"
    int quasiAliquotSum "not nullable"
    int unitaryAliquotSum "not nullable"
    int unitaryDivisorCount "not nullable"
    int unitaryDivisorSum "not nullable"
  }
```

## metric\_expressions (4 tables)

```mermaid
erDiagram
  direction LR
  metrics }o--|| metric_expressions : expression
  metric_expressions ||--o{ metric_expressions : children
  metric_expressions }o--|| measures : measure
  metric_expressions }o--|| metrics : metric
  metric_expressions }o--|| metric_expressions : parent
  metric_expressions_closure }o--|| metric_expressions : ancestor_id
  metric_expressions_closure }o--|| metric_expressions : descendant_id
  measures {
    string id PK "not nullable"
    string aggregate "nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string expression "nullable"
    string icon "not nullable"
    string name "not nullable"
    string note "not nullable"
    int rank "not nullable"
    string slug "not nullable"
    string unit "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  metrics {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string expressionId "nullable"
    string icon "not nullable"
    string name "not nullable"
    string note "not nullable"
    int rank "not nullable"
    string slug "not nullable"
    string unit "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  metric_expressions {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string kind "not nullable"
    string measureId "nullable"
    string metricId "nullable"
    string operator "nullable"
    string parentId "nullable"
    string path "not nullable"
    int position "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  metric_expressions_closure {
    string ancestor_id PK "not nullable"
    string descendant_id PK "not nullable"
  }
```

## tags (5 tables)

```mermaid
erDiagram
  direction LR
  number_tags }o--|| tags : tag
  tags ||--o{ TagEdge : childEdges
  tags ||--o{ TagEdge : parentEdges
  TagEdge }o--|| tags : source
  TagEdge }o--|| tags : target
  tag_oeis_sequences }o--|| oeis_sequences : oeisSequence
  tag_oeis_sequences }o--|| tags : tag
  number_tags {
    string tagId PK "not nullable"
    int value PK "not nullable"
  }
  oeis_sequences {
    string id PK "not nullable"
    string name "not nullable"
    string note "not nullable"
    int rank "not nullable"
  }
  tags {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    boolean isDisabled "not nullable"
    boolean isFilterable "not nullable"
    boolean isGroupable "not nullable"
    boolean isSelectable "not nullable"
    boolean isSortable "not nullable"
    string name "not nullable"
    string note "not nullable"
    int rank "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  TagEdge {
    string source_node PK "not nullable"
    string target_node PK "not nullable"
  }
  tag_oeis_sequences {
    string oeisSequenceId PK "not nullable"
    string tagId PK "not nullable"
  }
```

## Standalone tables

```mermaid
erDiagram
  direction LR
  tag_trees["tag_trees (view)"] {
    string ancestorId "not nullable"
    string descendantId "not nullable"
  }
```

<!-- postgresql-erd:end -->
