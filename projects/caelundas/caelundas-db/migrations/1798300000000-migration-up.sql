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
