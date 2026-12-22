set local lock_timeout = '10s';

set local statement_timeout = '5min';

-- An open start has no local hour, so the column accepts null, and the API
-- that reads the null ships in the same pull request.
-- The expression is unchanged, so the table is not rewritten.
-- squawk-ignore ban-drop-not-null
alter table calendar_events alter column start_local_hour drop not null;

-- A span that starts at the ephemeris lower limit or ends at the upper limit is open.
-- Instants (start = end) are never opened. Each limit maps to one infinity, so no two rows can collide.
update calendar_events
set "start" = '-infinity'
where "start" = '1900-01-01T00:00:00Z' and "start" < "end";

update calendar_events
set "end" = 'infinity'
where "end" = '2100-12-31T23:59:00Z' and "start" < "end";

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
