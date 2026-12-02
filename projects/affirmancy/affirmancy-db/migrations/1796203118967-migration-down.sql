set lock_timeout = '10s';

set statement_timeout = '5min';

alter table subjects drop constraint "subject_category_order";

drop index affirmancy."IDX_bdb61ee585f683e3e6e57ef00b";

create unique index "IDX_aa067da0ab3105ff88107559ba" on subjects using btree (category_id, "order");
