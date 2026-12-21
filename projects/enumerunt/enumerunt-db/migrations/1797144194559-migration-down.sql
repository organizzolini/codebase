set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop trigger group_edges_guard on group_edges;

drop trigger tags_root_guard on tags;

drop trigger tag_edges_guard on tag_edges;

drop function group_edges_guard();

drop function tags_root_guard();

drop function tag_edges_guard();

alter table metric_expressions_closure drop constraint "FK_4c8cc112ad12a06cebe2d12f45e";

alter table metric_expressions_closure drop constraint "FK_4dd9ee9dd9e246b4cbe04f14e7c";

alter table aliquot_edges drop constraint "FK_28ad62c576da1dafc1b4f609aee";

alter table divisor_edges drop constraint "FK_5a596d080e3552c08ce0c55050e";

alter table divisor_edges drop constraint "FK_58059bef8c15e0f1fed8fa6d6bc";

alter table metric_expressions drop constraint "FK_eebfca0101b6bb9b9f3ec2cc108";

alter table metric_expressions drop constraint "FK_99e1eaba42385dcb9548092b6a8";

alter table metric_expressions drop constraint "FK_d6378a0ab39be61f7ef0066c09a";

alter table metrics drop constraint "FK_8661e41337b8db4934b3a1e62ec";

alter table filters drop constraint "FK_28625f33a212f5719317e3e1c46";

alter table filters drop constraint "FK_c2d12bbd0b40be55bb870aa49e4";

alter table tag_oeis_sequences drop constraint "FK_6292a57509b7edc7c7ea2e80168";

alter table tag_oeis_sequences drop constraint "FK_e197c3292a2716ae179a2a230c2";

alter table tag_edges drop constraint "FK_4ebc4574b20762da23f596a8303";

alter table tag_edges drop constraint "FK_57008c88a60a908ca4b8bbf5807";

alter table group_oeis_sequences drop constraint "FK_f734a7ef828cb19f4c88e2141db";

alter table group_oeis_sequences drop constraint "FK_c7e4657a1359eba37f78d665169";

alter table "groups" drop constraint "FK_2647b9d272be5e2c06318131d19";

alter table group_edges drop constraint "FK_b7dfff75fb663ea471c0b9ca7e9";

alter table group_edges drop constraint "FK_d69d5b0bdab9b7246c7c5dee058";

drop index enumerunt."IDX_4c8cc112ad12a06cebe2d12f45";

drop index enumerunt."IDX_4dd9ee9dd9e246b4cbe04f14e7";

drop table metric_expressions_closure;

drop index enumerunt.aliquot_edges_target;

drop table aliquot_edges;

drop index enumerunt.divisor_edges_target;

drop table divisor_edges;

drop table numbers;

drop index enumerunt.metric_expressions_parent_position;

drop index enumerunt.metric_expressions_natural_key;

drop table metric_expressions;

drop index enumerunt.metrics_natural_key;

drop index enumerunt.metrics_expression_id;

drop table metrics;

drop index enumerunt.measures_natural_key;

drop table measures;

drop index enumerunt.filters_natural_key;

drop index enumerunt.filters_group_slug;

drop table filters;

drop table tag_oeis_sequences;

drop index enumerunt.tags_natural_key;

drop table tags;

drop index enumerunt.tag_edges_target_node;

drop index enumerunt.tag_edges_source_node;

drop table tag_edges;

drop table group_oeis_sequences;

drop table oeis_sequences;

drop index enumerunt.groups_natural_key;

drop table "groups";

drop index enumerunt.group_edges_target_node;

drop index enumerunt.group_edges_source_node;

drop table group_edges;
