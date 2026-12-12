set local lock_timeout = '10s';

set local statement_timeout = '5min';

create type sempientor.assay_verdict as enum ('failed', 'passed');

alter table candidates add attestation_verdict sempientor.assay_verdict;

comment on column candidates.attestation_verdict is 'Attestation assay verdict, null until assayed';

alter table candidates add form_verdict sempientor.assay_verdict;

comment on column candidates.form_verdict is 'Form blocking verdict, failed if a word occupies it, null until assayed';

create index candidates_survey_verdicts on candidates (survey_id, form_verdict, attestation_verdict, form);
