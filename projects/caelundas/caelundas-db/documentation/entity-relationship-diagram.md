# CaelundasDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[Attribute (4 tables)](#attribute-4-tables) · [ConstellationEdge (4 tables)](#constellationedge-4-tables) · [MetricExpression (4 tables)](#metricexpression-4-tables) · [Standalone tables](#standalone-tables)

## Attribute (4 tables)

```mermaid
erDiagram
  direction LR
  Attribute ||--o{ AttributeEdge : childEdges
  Attribute ||--o{ AttributeEdge : parentEdges
  AttributeEdge }o--|| Attribute : source
  AttributeEdge }o--|| Attribute : target
  CalendarEventAttribute }o--|| Attribute : attribute
  CalendarEventAttribute }o--|| CalendarEvent : calendarEvent
  Attribute {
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
  CalendarEvent {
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
  CalendarEventAttribute {
    string attributeId PK "not nullable"
    string calendarEventId PK "not nullable"
  }
```

## ConstellationEdge (4 tables)

```mermaid
erDiagram
  direction LR
  Constellation ||--o{ ConstellationEdge : edges
  ConstellationBoundary }o--|| Constellation : firstConstellation
  ConstellationBoundary }o--|| Constellation : secondConstellation
  ConstellationEdge }o--|| Constellation : constellation
  ConstellationEdge }o--|| Star : source
  ConstellationEdge }o--|| Star : target
  Star ||--o{ ConstellationEdge : incomingEdges
  Star ||--o{ ConstellationEdge : outgoingEdges
  Constellation {
    string designation PK "not nullable"
    boolean isZodiac "not nullable"
    string name "not nullable"
  }
  ConstellationBoundary {
    string firstConstellationId PK "not nullable"
    string secondConstellationId PK "not nullable"
    int sequence PK "not nullable"
    json points "not nullable"
  }
  ConstellationEdge {
    string constellationId PK "not nullable"
    int sourceNode PK "not nullable"
    int targetNode PK "not nullable"
  }
  Star {
    int hipparcosNumber PK "not nullable"
    float colorIndex "not nullable"
    float declinationDegrees "not nullable"
    float magnitude "not nullable"
    string name "nullable"
    float rightAscensionHours "not nullable"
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
    string predicate "nullable"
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
  PushSubscription {
    string id PK "not nullable"
    string authenticationSecret "not nullable"
    date checkedUntil "not nullable"
    date claimedUntil "nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string endpoint "not nullable"
    json filtering "not nullable"
    date firstDay "nullable"
    date lastDay "nullable"
    string link "not nullable"
    string moments "not nullable"
    string publicKey "not nullable"
    string summaryTime "nullable"
    string summaryZone "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

<!-- postgresql-erd:end -->
