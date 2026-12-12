set local lock_timeout = '10s';

set local statement_timeout = '5min';

comment on column candidates.attestation_source is 'Where attestation found the form used, null unless it failed';

drop index sempientor.candidates_survey_attestation_pending;

alter table candidates drop column attestation_source;

drop type sempientor.attestation_source;

comment on table corpus_frequencies is null;

drop table corpus_frequencies;
