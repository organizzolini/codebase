set local lock_timeout = '10s';

set local statement_timeout = '5min';

update attributes set "key" = 'kind', "name" = 'Kind', slug = 'kind'
where "key" = 'event-type';

update attributes set "key" = replace("key", 'event-type_', 'kind_')
where starts_with("key", 'event-type_');
