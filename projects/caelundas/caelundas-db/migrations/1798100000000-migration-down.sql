set local lock_timeout = '10s';

set local statement_timeout = '5min';

update measures set predicate = null
where slug in ('duration', 'first-start', 'last-start');

update metric_expressions as node
set measure_id = progressive.id
from measures as closed, measures as progressive
where
    closed.slug = 'closed-progressive-events'
    and progressive.slug = 'progressive-events'
    and node.measure_id = closed.id;

delete from measures
where slug = 'closed-progressive-events';

update measures
set note = 'Events that last a while and have a start and an end.'
where slug = 'progressive-events';

update metrics
set note = 'How many events last a while and have a start and an end.'
where slug = 'progressive-events';

-- A span may start or end past the limit it is closed at, and must still last.
update calendar_events
set "end" = greatest('2100-12-31T23:59:00Z'::timestamptz, "start" + interval '1 minute')
where "end" = 'infinity';

update calendar_events
set "start" = least('1900-01-01T00:00:00Z'::timestamptz, "end" - interval '1 minute')
where "start" = '-infinity';

alter table calendar_events add constraint calendar_events_start_local_hour_not_null check (
    start_local_hour is not null
) not valid;

alter table calendar_events validate constraint calendar_events_start_local_hour_not_null;

alter table calendar_events alter column start_local_hour set not null;

alter table calendar_events drop constraint calendar_events_start_local_hour_not_null;

create or replace function window_events(p_start timestamptz, p_end timestamptz)
returns table (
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
)
language plpgsql
stable
parallel safe
rows 1500
as $$
#variable_conflict use_column
begin
    return query select
        c.id,
        c."name",
        c.note,
        c.timezone,
        c."start",
        c."end",
        c.start_local_day,
        c.end_local_day,
        c.start_local_hour,
        floor(extract(epoch from c."end" - c."start") / 60)::integer,
        s.tag_ids,
        s.ancestor_tag_ids
    from calendar_events c
    join calendar_event_tag_sets s on s.calendar_event_id = c.id
    where c."start" < p_end and c."end" >= p_start;
end $$;
