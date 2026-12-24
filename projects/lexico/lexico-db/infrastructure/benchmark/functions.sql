-- Postgres parses a statement before DuckDB runs it, so each DuckDB function a
-- query calls needs a Postgres declaration on its search path. Its body never runs.

create function lexico_analytical.damerau_levenshtein(source text, target text) returns integer
language plpgsql as $function$
begin
    raise exception 'damerau_levenshtein runs only in DuckDB';
end
$function$;
