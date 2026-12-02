set lock_timeout = '10s';

set statement_timeout = '5min';

alter table subjects drop constraint "FK_e99f9a3bce8b07c96010346fee4";

comment on table subjects is null;

drop index affirmancy."IDX_4d2d9d6792bc8fe0bf8d9f84aa";

drop index affirmancy."IDX_aa067da0ab3105ff88107559ba";

drop table subjects;

comment on table subject_categories is null;

drop table subject_categories;
