set search_path to tap, public;
begin;
select plan(15);
insert into kernel_order(id,title) values ('tap-manifest-22','Manifest candidate test'),('tap-manifest-22-other','Other candidate');
insert into kernel_manifest(order_id) values ('tap-manifest-22'),('tap-manifest-22-other');
select lives_ok($q$insert into kernel_manifest_version(order_id,version,payload) values ('tap-manifest-22',1,decode('616263','hex'))$q$,'first version');
select is((select sha256_hex from kernel_manifest_version where order_id='tap-manifest-22' and version=1),
 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'::text,'SHA256 of exact abc bytes');
select is((select manifest_id from kernel_manifest_version where order_id='tap-manifest-22' and version=1),
 'urn:ce:kernel:manifest:tap-manifest-22'::text,'derived identity');
select lives_ok($q$insert into kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256)
 select order_id,2,decode('646566','hex'),1,sha256_hex from kernel_manifest_version where order_id='tap-manifest-22' and version=1$q$,'append successor');
select throws_ok($q$insert into kernel_manifest_version(order_id,version,payload) values ('tap-manifest-22',1,decode('61','hex'))$q$,'23505',null,'same version cannot be replaced');
select throws_ok($q$insert into kernel_manifest_version(order_id,version,payload) values ('tap-manifest-22',3,decode('61','hex'))$q$,'23514',null,'lineage cannot be omitted');
select throws_ok($q$insert into kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256) values ('tap-manifest-22',3,decode('61','hex'),2,repeat('0',64))$q$,'23503',null,'incorrect predecessor digest rejected');
select throws_ok($q$insert into kernel_manifest_version(order_id,version,payload,previous_version,previous_sha256) values ('tap-manifest-22-other',2,decode('61','hex'),1,'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')$q$,'23503',null,'predecessor from another order rejected');
select throws_ok($q$insert into kernel_manifest_version(order_id,version,payload) values ('tap-no-manifest-22',1,decode('61','hex'))$q$,'23503',null,'legacy root required');
select throws_ok($q$update kernel_manifest_version set payload=decode('00','hex') where order_id='tap-manifest-22'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','update rejected');
select throws_ok($q$delete from kernel_manifest_version where order_id='tap-manifest-22'$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','delete rejected');
select throws_ok($q$truncate kernel_manifest_version$q$,'0A000',null,'truncate root alone blocked by FK');
select throws_ok($q$truncate kernel_manifest_version, kernel_manifest_bundle_binding, kernel_validator_run_evidence, kernel_validator_attestation_candidate, work_order_approval_candidate, work_order_approval_review$q$,'55000','KERNEL_CHALLENGE_APPEND_ONLY','truncate complete dependent set blocked by trigger');
select ok(not has_table_privilege('ce_kernel_verifier','kernel_manifest_version','INSERT'),'verifier has no write grant');
select is((select status from kernel_manifest where order_id='tap-manifest-22'),'rascunho'::text,'versions do not approve legacy manifest');
select * from finish();
rollback;
