set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop trigger if exists mark_analytical_change on meanderaw.meanders;

drop trigger if exists mark_analytical_change on meanderaw.meander_attributes;

drop trigger if exists mark_analytical_change on meanderaw.attributes;

drop trigger if exists mark_analytical_change on meanderaw.attribute_expressions;

drop table if exists meanderaw_analytical.ingest_changes;

drop table if exists meanderaw_analytical.meanders;

drop table if exists meanderaw_analytical.meander_attributes;

drop table if exists meanderaw_analytical.attributes;

drop table if exists meanderaw_analytical.attribute_expressions;

call ducklake.set_option('parquet_version', 1);

call ducklake.set_option('parquet_compression', 'snappy');

alter table meanderaw.attribute_expressions_closure drop constraint "FK_374f86c48d9072c1c3bd39787e8";

alter table meanderaw.attribute_expressions_closure drop constraint "FK_993c332aad7f6c95a516d824f1d";

alter table meanderaw.meander_attributes drop constraint "FK_da0cb35ee4019b7cc8256b6d989";

alter table meanderaw.meander_attributes drop constraint "FK_f7dc01230ff00f8bbec34ade0be";

alter table meanderaw.attribute_expressions drop constraint "FK_8f3f2d1ad2f0f2e2d5737cf3828";

alter table meanderaw.attribute_expressions drop constraint "FK_4bcb57d9ba3e3a241fee4e91877";

alter table meanderaw.attributes drop constraint "FK_0702649871193d82dcd49ee358d";

alter table meanderaw.attributes drop constraint "FK_2c77e1833671241eac14c044ca4";

drop index meanderaw."IDX_374f86c48d9072c1c3bd39787e";

drop index meanderaw."IDX_993c332aad7f6c95a516d824f1";

drop table meanderaw.attribute_expressions_closure;

drop index meanderaw."IDX_da0cb35ee4019b7cc8256b6d98";

drop index meanderaw."IDX_f7dc01230ff00f8bbec34ade0b";

drop table meanderaw.meander_attributes;

drop index meanderaw.attribute_expressions_parent_position;

drop index meanderaw.attribute_expressions_natural_key;

drop table meanderaw.attribute_expressions;

drop index meanderaw.attributes_expression_id;

drop index meanderaw.attributes_parent_id;

drop table meanderaw.attributes;
