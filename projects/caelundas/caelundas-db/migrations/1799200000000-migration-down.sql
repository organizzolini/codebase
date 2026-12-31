set local lock_timeout = '10s';

set local statement_timeout = '5min';

update attributes set "key" = 'event-type', "name" = 'Event Type', slug = 'event-type'
where "key" = 'kind';

update attributes set "key" = replace("key", 'kind_', 'event-type_')
where starts_with("key", 'kind_');
