set local lock_timeout = '10s';

set local statement_timeout = '5min';

select from enumerrans.migrations
where "name" = 'Migration1797144194559';

drop table if exists filters,
group_oeis_sequences,
group_edges,
"groups",
aliquot_edges,
divisor_edges,
numbers,
metric_expressions_closure,
metric_expressions,
metrics,
measures,
tag_oeis_sequences,
tag_edges,
tags,
oeis_sequences;
