set local lock_timeout = '10s';

set local statement_timeout = '5min';

call ducklake.set_option('parquet_version', 2, 'enumerrans_analytical'::regnamespace);

call ducklake.set_option('parquet_compression', 'uncompressed', 'enumerrans_analytical'::regnamespace);

insert into enumerrans_analytical.ingest_changes default values;
