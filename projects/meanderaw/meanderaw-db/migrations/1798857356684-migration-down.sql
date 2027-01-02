set local lock_timeout = '10s';

set local statement_timeout = '5min';

comment on table meanderaw.meanders is null;

comment on table meanderaw.attributes is null;

comment on table meanderaw.attribute_expressions is null;

alter table meanderaw.meanders drop constraint "meanders_natural_key";

create unique index meanders_natural_key on meanderaw.meanders (code);

alter table meanderaw.attribute_expressions drop constraint "attribute_expressions_natural_key";

create unique index attribute_expressions_natural_key on meanderaw.attribute_expressions (id);
