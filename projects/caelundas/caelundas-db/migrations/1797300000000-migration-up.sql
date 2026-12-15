set local lock_timeout = '10s';

set local statement_timeout = '5min';

do $$
begin
    if exists (
        select 1 from information_schema.columns
        where table_schema = current_schema()
            and table_name = 'filters'
            and column_name = 'period'
    ) then
        alter table filters rename column "period" to "date";
    end if;
end
$$;
