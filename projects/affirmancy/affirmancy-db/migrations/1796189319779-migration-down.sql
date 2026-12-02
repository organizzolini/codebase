set lock_timeout = '10s';

set statement_timeout = '5min';

alter table numbers drop constraint "FK_fe2e603996c3c7df741cb9e6eac";

alter table metals drop constraint "FK_127f3cd2ab3b8e9f04a8eaf501d";

alter table kabbalah_worlds drop constraint "FK_545ca854d8cab41c89a5962606b";

alter table gemstones drop constraint "FK_90020a8c81f8c28683f825b24ad";

alter table gemstones drop constraint "FK_798553243bf8a0da9bdb7288b50";

alter table elements drop constraint "FK_e0c33dcf44c4faa9b6c87cf02d9";

alter table elements drop constraint "FK_ffb5ce3acc1693f529613fa012e";

alter table elements drop constraint "FK_98b8057eab7c17f78302eaaddc5";

alter table elements drop constraint "FK_ef82f596baff0afffc73d348fe5";

alter table elements drop constraint "FK_2ea88eb1c6a0d40407962b683b6";

alter table elements drop constraint "FK_ff52a1f66fa8fdcc3f38739021a";

alter table element_compositions drop constraint "FK_a5991c61dfd1238e837adb1e92c";

alter table element_compositions drop constraint "FK_e4330a32b5be0a9e1d1e042be3f";

alter table element_compositions drop constraint "FK_3ec83a2c11cf19293cec396b863";

alter table element_compositions drop constraint "FK_040be74c13a1814bf2955427d5e";

alter table colors drop constraint "FK_9e78bc8135deddb6e3cdceebc13";

alter table astrology_signs drop constraint "FK_92fad699452df2d74d06728dc08";

alter table astrology_planets drop constraint "FK_f3918cf355f1581a05c546b8038";

comment on column astrology_signs.element_id is 'Primary key, a uuidv7 the database assigns on insert';

alter table astrology_signs drop column element_id;

comment on column astrology_planets.metal_id is 'Primary key, a uuidv7 the database assigns on insert';

alter table astrology_planets drop column metal_id;

comment on table time_of_days is null;

drop table time_of_days;

comment on table seasons is null;

drop table seasons;

comment on table numbers is null;

drop table numbers;

comment on table metals is null;

drop table metals;

comment on table kabbalah_worlds is null;

drop table kabbalah_worlds;

comment on table gemstones is null;

drop table gemstones;

comment on table elements is null;

drop table elements;

comment on table element_operators is null;

drop table element_operators;

comment on table element_compositions is null;

drop table element_compositions;

comment on table directions is null;

drop table directions;

comment on table colors is null;

drop table colors;
