# MeanderawDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[meander\_characteristics (3 tables)](#meander_characteristics-3-tables) · [tags (2 tables)](#tags-2-tables) · [Standalone tables](#standalone-tables)

## meander\_characteristics (3 tables)

```mermaid
erDiagram
  direction LR
  meander_characteristics }o--|| characteristics : characteristic
  meander_characteristics }o--|| meanders : meander
  characteristics {
    int id PK "not nullable"
    string category "not nullable"
    string description "not nullable"
    string documentationUrl "nullable"
    string formula "nullable"
    boolean isPattern "not nullable"
    string key "not nullable"
    int meanderCount "not nullable"
    string name "not nullable"
    string valueType "not nullable"
  }
  meanders {
    string id PK "not nullable"
    string code "not nullable"
    int columns "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    boolean isHardcoded "not nullable"
    string lattice "not nullable"
    int number "not nullable"
    int repeats "not nullable"
    int rows "not nullable"
    simple-array symmetricalCodes "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  meander_characteristics {
    int characteristicId PK "not nullable"
    string meanderId PK "not nullable"
    float value "not nullable"
  }
```

## tags (2 tables)

```mermaid
erDiagram
  direction LR
  tags ||--o{ TagEdge : childEdges
  tags ||--o{ TagEdge : parentEdges
  TagEdge }o--|| tags : source
  TagEdge }o--|| tags : target
  tags {
    int id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string documentationUrl "nullable"
    string formula "nullable"
    string icon "nullable"
    boolean isDefaultGroup "not nullable"
    boolean isFilterable "not nullable"
    boolean isGroupable "not nullable"
    boolean isRequired "not nullable"
    boolean isSelectable "not nullable"
    boolean isSortable "not nullable"
    string key "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    float value "nullable"
  }
  TagEdge {
    int source_node PK "not nullable"
    int target_node PK "not nullable"
  }
```

## Standalone tables

```mermaid
erDiagram
  direction LR
  aggregate_markers {
    int id PK "not nullable"
    int meanderCount "not nullable"
  }
  characteristic_pair_counts {
    int characteristicId PK "not nullable"
    int otherCharacteristicId PK "not nullable"
    float otherValue PK "not nullable"
    float value PK "not nullable"
    int meanderCount "not nullable"
  }
  characteristic_shape_counts {
    int characteristicId PK "not nullable"
    int columns PK "not nullable"
    int rows PK "not nullable"
    float value PK "not nullable"
    int meanderCount "not nullable"
  }
  characteristic_value_counts {
    int characteristicId PK "not nullable"
    float value PK "not nullable"
    int meanderCount "not nullable"
  }
  meander_tags {
    int meanderNumber PK "not nullable"
    int tagId PK "not nullable"
  }
  shape_counts {
    int columns PK "not nullable"
    int rows PK "not nullable"
    int meanderCount "not nullable"
  }
  tag_trees {
    int ancestorId PK "not nullable"
    int descendantId PK "not nullable"
  }
  views {
    string slug PK "not nullable"
    string name "not nullable"
    string note "not nullable"
    json query "not nullable"
    int rank "not nullable"
  }
```

<!-- postgresql-erd:end -->
