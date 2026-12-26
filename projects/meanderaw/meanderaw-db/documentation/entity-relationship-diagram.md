# MeanderawDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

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
  attribute_expressions_closure }o--|| attribute_expressions : ancestor_id
  attribute_expressions_closure }o--|| attribute_expressions : descendant_id
  meander_attributes }o--|| meanders : meander_id
  meander_attributes }o--|| attributes : attribute_id
  attributes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    float defaultValue "nullable"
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
    string valueType "nullable"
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
  attribute_expressions_closure {
    string ancestor_id PK "not nullable"
    string descendant_id PK "not nullable"
  }
  meander_attributes {
    string meander_id PK "not nullable"
    string attribute_id PK "not nullable"
  }
```

<!-- postgresql-erd:end -->
