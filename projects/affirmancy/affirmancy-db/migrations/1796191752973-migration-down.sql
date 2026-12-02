set lock_timeout = '10s';

set statement_timeout = '5min';

alter table palm_lines drop constraint "FK_321a89ffa27ca7c3788cac6c90b";

alter table hand_regions drop constraint "FK_3668e9f77ae52f74093a385d823";

alter table hand_regions drop constraint "FK_340ed7a4c6df53ef7d4bb713448";

alter table hand_regions drop constraint "FK_c15fec7941b113ad5895b4668ed";

alter table hand_phalanxes drop constraint "FK_ded7577fe9c2b022b48bccd0572";

alter table hand_phalanxes drop constraint "FK_22fa4e97596f6603f4c24727491";

alter table virtues drop constraint "FK_debd92fd5b2af68d01a218cbd7b";

alter table sins drop constraint "FK_f82d3067aff0815b5134e524604";

alter table sins drop constraint "FK_16a81950465011de2aa7171f95e";

alter table angelic_choirs drop constraint "FK_aec693c25b18a95fc2f98bdfc1e";

alter table angelic_choirs drop constraint "FK_0bdfbbd2b5e3bf086cdfc544726";

alter table body_regions drop constraint "FK_cb0fc8fdd214f71cdfc1a01ddda";

alter table body_regions drop constraint "FK_0eefaceb30cabc7eb2ef3cc237c";

comment on table palm_lines is null;

drop table palm_lines;

comment on table hand_regions is null;

drop table hand_regions;

comment on table hand_phalanxes is null;

drop table hand_phalanxes;

comment on table hand_fingers is null;

drop table hand_fingers;

comment on table virtues is null;

drop table virtues;

comment on table sins is null;

drop table sins;

comment on table choir_spheres is null;

drop table choir_spheres;

comment on table angelic_choirs is null;

drop table angelic_choirs;

comment on table body_regions is null;

drop table body_regions;
