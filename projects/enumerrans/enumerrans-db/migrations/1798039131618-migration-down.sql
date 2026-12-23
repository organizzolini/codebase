set local lock_timeout = '10s';

set local statement_timeout = '5min';

call ducklake.set_option('parquet_version', 1);

call ducklake.set_option('parquet_compression', 'snappy');

insert into enumerrans_analytical.ingest_changes default values;
