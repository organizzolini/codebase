SET LOCAL lock_timeout = '10s';

SET LOCAL statement_timeout = '30min';

SET CONSTRAINTS ALL IMMEDIATE;

SET CONSTRAINTS ALL DEFERRED;

DELETE FROM "calendar_event_attributes" AS link USING "attributes" AS planet, "calendar_event_attributes" AS other, "attributes" AS earth WHERE planet."id" = link."attribute_id" AND planet."key" = 'body-type_planet' AND other."calendar_event_id" = link."calendar_event_id" AND earth."id" = other."attribute_id" AND earth."key" = 'body_earth';

UPDATE "attributes" SET "rank" = "rank" - 1 WHERE starts_with("key", 'body_') AND "rank" > 5 AND EXISTS (SELECT 1 FROM "attributes" AS earth WHERE earth."key" = 'body_earth');

DELETE FROM "attributes" WHERE "key" = 'body_earth';

SET CONSTRAINTS ALL IMMEDIATE;

SET CONSTRAINTS ALL DEFERRED;

REFRESH MATERIALIZED VIEW CONCURRENTLY "attribute_trees";
