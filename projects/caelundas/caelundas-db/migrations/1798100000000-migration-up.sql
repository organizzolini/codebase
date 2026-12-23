set local lock_timeout = '10s';

set local statement_timeout = '5min';

-- An open start has no hour, and the API that reads the null ships with this.
-- squawk-ignore ban-drop-not-null
alter table calendar_events alter column start_local_hour drop not null;

with open_spans as (
    select
        id,
        row_number()
            over (
                partition by
                    "name",
                    latitude,
                    longitude,
                    case when "start" > '1900-01-01T00:00:00Z' then "start" end,
                    case when "end" < '2100-12-31T23:59:00Z' then "end" end
                order by id
            )
            as place
    from calendar_events
    where "start" < "end" and ("start" <= '1900-01-01T00:00:00Z' or "end" >= '2100-12-31T23:59:00Z')
)

delete from calendar_events
where id in (
    select id from open_spans
    where place > 1
);

update calendar_events set "start" = '-infinity'
where "start" <= '1900-01-01T00:00:00Z' and "start" < "end";

update calendar_events set "end" = 'infinity'
where "end" >= '2100-12-31T23:59:00Z' and "start" < "end";

update calendar_event_tags as link set tag_id = progressive.id
from calendar_events as e, tags as unit, tags as progressive
where
    e.id = link.calendar_event_id
    and (e."start" = '-infinity' or e."end" = 'infinity')
    and unit.id = link.tag_id
    and starts_with(unit."key", 'temporality_progressive_')
    and progressive."key" = 'temporality_progressive';

update measures set predicate = 'isfinite(e."start") and isfinite(e."end")'
where slug = 'duration';

update measures set predicate = 'e."start" < e."end" and isfinite(e."start") and isfinite(e."end")'
where slug = 'progressive-events';

update measures set predicate = 'isfinite(e."start")'
where slug in ('first-start', 'last-start');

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
CASE WHEN isfinite(c."start") AND isfinite(c."end")
THEN floor(extract(epoch from c."end" - c."start") / 60)::integer END,
s.tag_ids, s.ancestor_tag_ids
FROM calendar_events c
JOIN calendar_event_tag_sets s ON s.calendar_event_id = c.id
WHERE c."start" < p_end AND c."end" >= p_start;
END $$;
