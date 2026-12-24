# MeanderawDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[attributes (7 tables)](#attributes-7-tables) · [Standalone tables](#standalone-tables)

## attributes (7 tables)

```mermaid
erDiagram
  direction LR
  attributes ||--o{ attributes : children
  attributes }o--|| attribute_expressions : expression
  attributes }o--o{ meanders : meanders
  attributes }o--|| attributes : parent
  attribute_expressions }o--|| attributes : attribute
  attribute_expressions ||--o{ attribute_expressions : children
  attribute_expressions }o--|| attribute_expressions : parent
  meanders }o--o{ attributes : attributes
  meander_characteristics }o--|| characteristics : characteristic
  meander_characteristics }o--|| meanders : meander
  attribute_expressions_closure }o--|| attribute_expressions : ancestor_id
  attribute_expressions_closure }o--|| attribute_expressions : descendant_id
  meander_attributes }o--|| meanders : meander_id
  meander_attributes }o--|| attributes : attribute_id
  attributes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string expressionId "nullable"
    string icon "nullable"
    boolean isFilterable "not nullable"
    boolean isFilterRequired "not nullable"
    boolean isGroupable "not nullable"
    boolean isGroupDefault "not nullable"
    boolean isSelectable "not nullable"
    boolean isSelectedDefault "not nullable"
    boolean isSortable "not nullable"
    boolean isSortedDefault "not nullable"
    string link "nullable"
    string name "not nullable"
    string note "nullable"
    string parentId "nullable"
    int rank "not nullable"
    string section "nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    float value "nullable"
  }
  attribute_expressions {
    string id PK "not nullable"
    string attributeId "nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string kind "not nullable"
    string operator "nullable"
    string parentId "nullable"
    int position "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
    float value "nullable"
  }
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
  attribute_expressions_closure {
    string ancestor_id PK "not nullable"
    string descendant_id PK "not nullable"
  }
  meander_attributes {
    string meander_id PK "not nullable"
    string attribute_id PK "not nullable"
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
  shape_counts {
    int columns PK "not nullable"
    int rows PK "not nullable"
    int meanderCount "not nullable"
  }
```

<!-- postgresql-erd:end -->
