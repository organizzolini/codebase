set lock_timeout = '10s';

set statement_timeout = '5min';

drop index affirmancy."IDX_aa067da0ab3105ff88107559ba";

create unique index "IDX_bdb61ee585f683e3e6e57ef00b" on subjects (category_id, "name");

create unique index subject_category_order on subjects (category_id, "order");

alter table subjects
add constraint subject_category_order
unique using index subject_category_order deferrable initially deferred;
