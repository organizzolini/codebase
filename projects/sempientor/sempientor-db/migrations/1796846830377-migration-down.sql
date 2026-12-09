set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table model_verdicts drop constraint "FK_d42f91be982f6d103bf685d79e1";

comment on table model_verdicts is null;

drop index sempientor.model_verdicts_assay_model;

drop table model_verdicts;

drop type sempientor.model_assay;
