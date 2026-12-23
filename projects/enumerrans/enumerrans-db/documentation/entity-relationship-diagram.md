# EnumerransDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[numbers (3 tables)](#numbers-3-tables) · [Tag (9 tables)](#tag-9-tables) · [MetricExpression (4 tables)](#metricexpression-4-tables) · [Standalone tables](#standalone-tables)

## numbers (3 tables)

```mermaid
erDiagram
  direction LR
  AliquotEdge }o--|| numbers : sourceNumber
  DivisorEdge }o--|| numbers : sourceNumber
  DivisorEdge }o--|| numbers : targetNumber
  AliquotEdge {
    string kind PK "not nullable"
    int source PK "not nullable"
    int target "not nullable"
  }
  DivisorEdge {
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

## Tag (9 tables)

```mermaid
erDiagram
  direction LR
  Filter }o--|| Group : group
  Filter }o--|| Tag : tag
  Group ||--o{ GroupEdge : coarserEdges
  Group ||--o{ GroupEdge : finerEdges
  Group }o--|| Tag : tag
  GroupEdge }o--|| Group : source
  GroupEdge }o--|| Group : target
  GroupOeisSequence }o--|| Group : group
  GroupOeisSequence }o--|| OeisSequence : oeisSequence
  NumberTag }o--|| Tag : tag
  Tag ||--o{ TagEdge : childEdges
  Tag ||--o{ TagEdge : parentEdges
  TagEdge }o--|| Tag : source
  TagEdge }o--|| Tag : target
  TagOeisSequence }o--|| OeisSequence : oeisSequence
  TagOeisSequence }o--|| Tag : tag
  Filter {
    string id PK "not nullable"
    int count "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    float end "nullable"
    string groupId "not nullable"
    boolean isHeading "not nullable"
    roaringbitmap numbers "not nullable"
    string slug "not nullable"
    float start "nullable"
    string tagId "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    float value "nullable"
  }
  Group {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string field "nullable"
    boolean isFilterable "not nullable"
    boolean isGroupable "not nullable"
    boolean isSelectable "not nullable"
    boolean isSortable "not nullable"
    string kind "not nullable"
    string name "not nullable"
    string note "not nullable"
    int rank "not nullable"
    string slug "not nullable"
    string tagId "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    float width "nullable"
  }
  GroupEdge {
    string source_node PK "not nullable"
    string target_node PK "not nullable"
  }
  GroupOeisSequence {
    string groupId PK "not nullable"
    string oeisSequenceId PK "not nullable"
  }
  NumberTag {
    string tagId PK "not nullable"
    int value PK "not nullable"
  }
  OeisSequence {
    string id PK "not nullable"
    string name "not nullable"
    string note "not nullable"
    int rank "not nullable"
  }
  Tag {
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
  TagOeisSequence {
    string oeisSequenceId PK "not nullable"
    string tagId PK "not nullable"
  }
```

## MetricExpression (4 tables)

```mermaid
erDiagram
  direction LR
  Metric }o--|| MetricExpression : expression
  MetricExpression ||--o{ MetricExpression : children
  MetricExpression }o--|| Measure : measure
  MetricExpression }o--|| Metric : metric
  MetricExpression }o--|| MetricExpression : parent
  metric_expressions_closure }o--|| MetricExpression : ancestor_id
  metric_expressions_closure }o--|| MetricExpression : descendant_id
  Measure {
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
  Metric {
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
  MetricExpression {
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
