set local lock_timeout = '10s';

set local statement_timeout = '5min';

update measures set predicate = NULL
where slug in ('duration', 'first-start', 'last-start');

update measures set predicate = 'e."start" < e."end"'
where slug = 'progressive-events';

update calendar_events set "end" = greatest('2100-12-31T23:59:00Z'::timestamptz, "start" + interval '1 minute')
where "end" = 'infinity';

update calendar_events set "start" = least('1900-01-01T00:00:00Z'::timestamptz, "end" - interval '1 minute')
where "start" = '-infinity';

alter table calendar_events add constraint calendar_events_start_local_hour_not_null check (
    start_local_hour is not NULL
) not valid;

alter table calendar_events validate constraint "calendar_events_start_local_hour_not_null";

alter table calendar_events alter column start_local_hour set not null;

alter table calendar_events drop constraint "calendar_events_start_local_hour_not_null";

create or replace function window_events(p_start timestamptz, p_end timestamptz) returns table (
    calendar_event_id uuid,
    "name" text,
    note text,
    timezone text,
    "start" timestamptz,
    "end" timestamptz,
    "day" date,
    end_local_day date,
    "hour" smallint,
    duration_minutes integer,
    tag_ids uuid[],
    ancestor_tag_ids uuid[]
) language plpgsql stable parallel safe rows 1500 as $$
#variable_conflict use_column
BEGIN
RETURN QUERY SELECT c.id, c."name", c.note, c.timezone, c."start", c."end", c.start_local_day, c.end_local_day, c.start_local_hour,
floor(extract(epoch from c."end" - c."start") / 60)::integer,
s.tag_ids, s.ancestor_tag_ids
FROM calendar_events c
JOIN calendar_event_tag_sets s ON s.calendar_event_id = c.id
WHERE c."start" < p_end AND c."end" >= p_start;
END $$;
