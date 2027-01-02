# CaelundasDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[attributes (4 tables)](#attributes-4-tables) · [constellation\_edges (4 tables)](#constellation_edges-4-tables) · [metric\_expressions (4 tables)](#metric_expressions-4-tables) · [Standalone tables](#standalone-tables)

## attributes (4 tables)

```mermaid
erDiagram
  direction LR
  attributes ||--o{ AttributeEdge : childEdges
  attributes ||--o{ AttributeEdge : parentEdges
  AttributeEdge }o--|| attributes : source
  AttributeEdge }o--|| attributes : target
  calendar_event_attributes }o--|| attributes : attribute
  calendar_event_attributes }o--|| calendar_events : calendarEvent
  attributes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string icon "nullable"
    boolean isDefaultGroup "not nullable"
    boolean isFilterable "not nullable"
    boolean isGroupable "not nullable"
    boolean isSelectable "not nullable"
    boolean isSortable "not nullable"
    string key "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string section "nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  AttributeEdge {
    string source_node PK "not nullable"
    string target_node PK "not nullable"
  }
  calendar_events {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date end "not nullable"
    date endLocalDay "not nullable"
    float latitude "not nullable"
    float longitude "not nullable"
    string name "not nullable"
    string note "not nullable"
    date start "not nullable"
    date startLocalDay "not nullable"
    int startLocalHour "nullable"
    string timezone "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  calendar_event_attributes {
    string attributeId PK "not nullable"
    string calendarEventId PK "not nullable"
  }
```

## constellation\_edges (4 tables)

```mermaid
erDiagram
  direction LR
  constellations ||--o{ constellation_edges : edges
  constellation_boundaries }o--|| constellations : firstConstellation
  constellation_boundaries }o--|| constellations : secondConstellation
  constellation_edges }o--|| constellations : constellation
  constellation_edges }o--|| stars : source
  constellation_edges }o--|| stars : target
  stars ||--o{ constellation_edges : incomingEdges
  stars ||--o{ constellation_edges : outgoingEdges
  constellations {
    string designation PK "not nullable"
    boolean isZodiac "not nullable"
    string name "not nullable"
  }
  constellation_boundaries {
    string firstConstellationId PK "not nullable"
    string secondConstellationId PK "not nullable"
    int sequence PK "not nullable"
    json points "not nullable"
  }
  constellation_edges {
    string constellationId PK "not nullable"
    int sourceNode PK "not nullable"
    int targetNode PK "not nullable"
  }
  stars {
    int hipparcosNumber PK "not nullable"
    float colorIndex "not nullable"
    float declinationDegrees "not nullable"
    float magnitude "not nullable"
    string name "nullable"
    float rightAscensionHours "not nullable"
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
    string predicate "nullable"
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
  attribute_trees["attribute_trees (materialized view)"] {
    string ancestorId "not nullable"
    string descendantId "not nullable"
  }
```

<!-- postgresql-erd:end -->
