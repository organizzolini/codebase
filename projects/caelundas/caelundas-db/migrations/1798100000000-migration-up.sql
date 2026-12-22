set local lock_timeout = '10s';

set local statement_timeout = '5min';

-- An open start has no local hour, so the column accepts null, and the API
-- that reads the null ships in the same pull request.
-- The expression is unchanged, so the table is not rewritten.
-- squawk-ignore ban-drop-not-null
alter table calendar_events alter column start_local_hour drop not null;

-- A span the ephemeris limits cut off is open there. A window reaching past a limit kept
-- its own edge, so an edge at or past the limit is open. Instants (start = end) are not.
-- Two windows may have stored one such span at two edges: the earliest row stays.
with open_spans as (
    select
        id,
        row_number() over (
            partition by
                "name",
                latitude,
                longitude,
                case when "start" > '1900-01-01T00:00:00Z' then "start" end,
                case when "end" < '2100-12-31T23:59:00Z' then "end" end
            order by id
        ) as place
    from calendar_events
    where
        "start" < "end"
        and ("start" <= '1900-01-01T00:00:00Z' or "end" >= '2100-12-31T23:59:00Z')
)

delete from calendar_events
where id in (
    select id
    from open_spans
    where place > 1
);

update calendar_events
set "start" = '-infinity'
where "start" <= '1900-01-01T00:00:00Z' and "start" < "end";

update calendar_events
set "end" = 'infinity'
where "end" >= '2100-12-31T23:59:00Z' and "start" < "end";

-- An open span has no length, so it drops the unit of its clipped length.
update calendar_event_tags as link
set tag_id = progressive.id
from calendar_events as e, tags as unit, tags as progressive
where
    e.id = link.calendar_event_id
    and (e."start" = '-infinity' or e."end" = 'infinity')
    and unit.id = link.tag_id
    and unit."key" like 'temporality\_progressive\_%'
    and progressive."key" = 'temporality_progressive';

-- The facts leave an open edge out of the lengths and of the first and last start.
update measures
set predicate = 'isfinite(e."start") and isfinite(e."end")'
where slug = 'duration';

update measures
set predicate = 'isfinite(e."start")'
where slug in ('first-start', 'last-start');

-- The average length divides by the spans that have a length, so an open one does not dilute it.
insert into measures (slug, "name", icon, note, unit) values
    (
        'closed-progressive-events',
        'Closed progressive events',
        'move-horizontal',
        'Progressive events with both a start and an end, the ones that have a length.',
        'count'
    );

update metric_expressions as node
set measure_id = closed.id
from measures as closed, measures as progressive, metrics as average
where
    closed.slug = 'closed-progressive-events'
    and progressive.slug = 'progressive-events'
    and average.slug = 'average-duration'
    and node.parent_id = average.expression_id
    and node.measure_id = progressive.id;

update measures
set note = 'Events that last a while, the ones with an open start or end included.'
where slug = 'progressive-events';

update metrics
set note = 'How many events last a while, the ones with an open start or end included.'
where slug = 'progressive-events';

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
        -- An open edge has no duration: null, never an infinite one.
        case
            when isfinite(c."start") and isfinite(c."end")
                then floor(extract(epoch from c."end" - c."start") / 60)::integer
        end,
        s.tag_ids,
        s.ancestor_tag_ids
    from calendar_events c
    join calendar_event_tag_sets s on s.calendar_event_id = c.id
    where c."start" < p_end and c."end" >= p_start;
end $$;
