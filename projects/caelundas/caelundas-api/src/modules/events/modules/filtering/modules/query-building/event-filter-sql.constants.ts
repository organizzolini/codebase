// ♟️ Constants

/** SQL for each derived field, in each event's own zone. */
export const CALENDAR_FIELD_SQL = {
  durationMinutes: "e.duration_minutes",
  endLocalDay: "e.end_local_day",
  hour: "e.start_local_hour",
  startLocalDay: "e.start_local_day",
  temporality: "e.temporality",
  weekday: "extract(dow from e.start_local_day::date)::integer",
} as const;

/** Tags in `{tags}` the event carries, ancestors included. */
export const EVENT_TAGS_MATCHING_SQL = `
  select c.ancestor_id as tag_id
  from calendar_event_tags et
  join tag_trees c on c.descendant_id = et.tag_id
  where et.calendar_event_id = e.id and c.ancestor_id = any({tags}::uuid[])
`;

/** Tags beneath `{root}` the event carries, whose number meets `{condition}`. */
export const EVENT_TAG_NUMBERS_SQL = `
  select 1
  from calendar_event_tags et
  join tag_trees c on c.descendant_id = et.tag_id
  join tag_info t on t.tag_id = c.ancestor_id
  where et.calendar_event_id = e.id
    and t.tag_root_id::text = {root}::text
    and {condition}
`;

/** A tag name's trailing number, such as 6 for Harmonic 6. */
export const TAG_NUMBER_SQL = `(case when t.tag_name ~ '[0-9]$' then replace(t.tag_name, rtrim(t.tag_name, '0123456789'), '')::numeric end)`;

/** How Postgres writes a bound number in SQL. */
export const PLACEHOLDER_PREFIX = "$";

// The stored local day and hour, its whole minutes and whether it is an
// instant, in place of a view. Postgres folds the subquery in.
/** The events with the local-time fields the API reads, days as text. */
export const EVENTS_LOCAL_SQL = `(
    select c.id, c."name", c.note, c."start", c."end", c.timezone,
      c.start_local_day::text as start_local_day,
      c.end_local_day::text as end_local_day,
      c.start_local_hour::integer as start_local_hour,
      floor(extract(epoch from c."end" - c."start") / 60)::integer as duration_minutes,
      case when c."start" = c."end" then 'Instant' else 'Duration' end as temporality
    from calendar_events c
  )`;
