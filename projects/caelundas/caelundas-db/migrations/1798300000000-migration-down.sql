set local lock_timeout = '10s';

set local statement_timeout = '5min';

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
