set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table meanderaw.meanders add constraint meanders_natural_key unique using index meanders_natural_key;

alter table meanderaw.attribute_expressions
add constraint attribute_expressions_natural_key
unique using index attribute_expressions_natural_key;

comment on table meanderaw.meanders is 'One meander, addressed by its Code';

comment on table meanderaw.attributes is 'One attribute root, field or value';

comment on table meanderaw.attribute_expressions is 'One node of a combined attribute''s expression tree';
