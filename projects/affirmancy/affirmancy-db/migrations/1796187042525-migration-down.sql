set lock_timeout = '10s';

set statement_timeout = '5min';

alter table grammatical_combination_examples drop constraint "FK_135f12b6dd8d89c21a7b1fe689d";

alter table grammatical_combinations drop constraint "FK_2fe3b5f727c70999d807392996b";

alter table grammatical_combinations drop constraint "FK_e7d6ca3cbc5e97296ea3e861064";

alter table grammatical_combinations drop constraint "FK_df72a93fcdfc745182b95e3358f";

alter table grammatical_combinations drop constraint "FK_b86094938f6837706c01cf98dfc";

alter table grammatical_combinations drop constraint "FK_7e1c2a21305506870b4262f1ffa";

alter table grammatical_combinations drop constraint "FK_1747c125f5d1cbeaf43a5788300";

alter table grammatical_combinations drop constraint "FK_3e4bf95d5cc43252e18249a5d31";

alter table grammatical_combinations drop constraint "FK_c9496429e1df92377172a6c25aa";

alter table grammatical_combinations drop constraint "FK_0ae921ed457ce8341a107e14869";

alter table grammatical_voice_examples drop constraint "FK_9e2c8b9397ef68fcd17b7bd9a80";

alter table grammatical_tense_examples drop constraint "FK_4f1bc916ce964ab9792fcf7b2d3";

alter table grammatical_polarity_examples drop constraint "FK_b4d2fe89116c6334e22306b7c96";

alter table grammatical_person_examples drop constraint "FK_947e8d500cc06db5a9e598994ce";

alter table grammatical_number_examples drop constraint "FK_ffee9484b451c15459e643ad4cb";

alter table grammatical_mood_examples drop constraint "FK_83c1b979760d5815c184680c292";

alter table grammatical_form_examples drop constraint "FK_4773c6eaa49ac5e8ba7b5348609";

alter table grammatical_deixis_examples drop constraint "FK_29a9dbf69ca64d5d46b06ec965d";

alter table grammatical_aspect_examples drop constraint "FK_010ec5b1b2318bcf1640ccaaf26";

comment on table grammatical_combination_examples is null;

drop index affirmancy."IDX_9a65055318e59e6a1e94d2be96";

drop table grammatical_combination_examples;

comment on table grammatical_combinations is null;

drop table grammatical_combinations;

comment on table grammatical_voice_examples is null;

drop index affirmancy."IDX_20c0a6fc45f865a7641a58a34e";

drop table grammatical_voice_examples;

comment on table grammatical_voices is null;

drop table grammatical_voices;

comment on table grammatical_tense_examples is null;

drop index affirmancy."IDX_701dfa0727b63dd87bf83095ea";

drop table grammatical_tense_examples;

comment on table grammatical_tenses is null;

drop table grammatical_tenses;

comment on table grammatical_polarity_examples is null;

drop index affirmancy."IDX_4cbb364c4c7317773a463d9831";

drop table grammatical_polarity_examples;

comment on table grammatical_polarities is null;

drop table grammatical_polarities;

comment on table grammatical_person_examples is null;

drop index affirmancy."IDX_5ecdc9fac1186f51a224a8a64e";

drop table grammatical_person_examples;

comment on table grammatical_persons is null;

drop table grammatical_persons;

comment on table grammatical_number_examples is null;

drop index affirmancy."IDX_57c5162fa83c76c16b0eea1a97";

drop table grammatical_number_examples;

comment on table grammatical_numbers is null;

drop table grammatical_numbers;

comment on table grammatical_mood_examples is null;

drop index affirmancy."IDX_abff1841fa55ac39d76f89b757";

drop table grammatical_mood_examples;

comment on table grammatical_moods is null;

drop table grammatical_moods;

comment on table grammatical_form_examples is null;

drop index affirmancy."IDX_e530bc74fd308fbead76ee2ef2";

drop table grammatical_form_examples;

comment on table grammatical_forms is null;

drop table grammatical_forms;

comment on table grammatical_deixis_examples is null;

drop index affirmancy."IDX_4eae792264fec610f71c3d0a27";

drop table grammatical_deixis_examples;

comment on table grammatical_deixis is null;

drop table grammatical_deixis;

comment on table grammatical_aspect_examples is null;

drop index affirmancy."IDX_d0fdf9ddbb86d702875f2949f5";

drop table grammatical_aspect_examples;

comment on table grammatical_aspects is null;

drop table grammatical_aspects;
