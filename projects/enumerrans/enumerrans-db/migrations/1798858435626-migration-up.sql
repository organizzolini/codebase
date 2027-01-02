set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table enumerrans.tags add constraint tags_natural_key unique using index tags_natural_key;

alter table enumerrans.measures add constraint measures_natural_key unique using index measures_natural_key;

alter table enumerrans.metrics add constraint metrics_natural_key unique using index metrics_natural_key;

alter table enumerrans.metric_expressions
add constraint metric_expressions_natural_key
unique using index metric_expressions_natural_key;

comment on table enumerrans.aliquot_edges is 'One next term of an aliquot or quasi-aliquot sequence';

comment on table enumerrans.divisor_edges is 'One link from a divisor to its prime multiple';

comment on table enumerrans.measures is 'One total over a set of numbers';

comment on table enumerrans.metric_expressions is 'One node of a metric''s expression tree';

comment on table enumerrans.metrics is 'One number shown for a set of numbers';

comment on table enumerrans.number_tags is 'One tag a number carries';

comment on table enumerrans.numbers is 'One whole number and its computed fields';

comment on table enumerrans.oeis_sequences is 'One OEIS sequence a tag or field cites';

comment on table enumerrans.tag_oeis_sequences is 'One OEIS sequence a tag cites';

comment on table enumerrans.tags is 'One category a number can carry';
