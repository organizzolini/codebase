set lock_timeout = '10s';

set statement_timeout = '5min';

alter table weekdays drop constraint "FK_3633a96d5b73771f1caaaab5d71";

alter table weekdays drop constraint "FK_96ffd48fd1e1e32829095be6a56";

alter table polarities drop constraint "FK_aa6800233516fb3fc9731414c4b";

alter table modalities drop constraint "FK_8670f65054018b339e61af6c1a0";

alter table astrology_signs drop constraint "FK_a9ae5a938dda6428080a356caf0";

alter table astrology_signs drop constraint "FK_dfcd96d52b55a698ac95c792554";

alter table astrology_signs drop constraint "FK_947cf8be1ef1274422648360cad";

alter table astrology_signs drop constraint "FK_1c27215be748eb69f5594d29549";

alter table astrology_signs drop constraint "FK_1b6cda2145dc1e80eb69414d702";

alter table astrology_signs drop constraint "FK_bb724c22cab826fa8e9110ed145";

alter table astrology_signs drop constraint "FK_bc74a8a1b6bd8081b0e49f309fd";

alter table astrology_planets drop constraint "FK_9e133060c93759c39cd77e9ca3d";

alter table astrology_nodes drop constraint "FK_7835192e2a7fd0d562cd67c14b6";

alter table astrology_houses drop constraint "FK_af8b419f493415442d297d0a6f2";

alter table astrology_asteroids drop constraint "FK_4e3ff5e2c60df24be38b0c8dd04";

alter table astrology_aspects drop constraint "FK_e957d28a52161550ae8d1ecb25a";

alter table astrology_aspects drop constraint "FK_8d0e56092339bb1df11fce3ebc0";

comment on table weekdays is null;

drop table weekdays;

comment on table polarities is null;

drop table polarities;

comment on table modalities is null;

drop table modalities;

comment on table astrology_signs is null;

drop table astrology_signs;

comment on table astrology_planets is null;

drop table astrology_planets;

comment on table astrology_nodes is null;

drop table astrology_nodes;

comment on table astrology_houses is null;

drop table astrology_houses;

comment on table astrology_asteroids is null;

drop table astrology_asteroids;

comment on table astrology_aspects is null;

drop table astrology_aspects;

comment on table aspect_classes is null;

drop table aspect_classes;
