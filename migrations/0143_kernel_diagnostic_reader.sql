-- Local candidate role, no LOGIN, membership, credential or remote activation.
-- Only columns referenced by the existing diagnostic SQL. No table-level grants.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
create role ce_kernel_diagnostic_reader nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
grant usage on schema public to ce_kernel_diagnostic_reader;

grant select (user_id,role) on public.member to ce_kernel_diagnostic_reader;
grant select (id,status,owner_id,approver_id,execution_requested) on public.kernel_order to ce_kernel_diagnostic_reader;
grant select (order_id,status) on public.kernel_manifest to ce_kernel_diagnostic_reader;
grant select (order_id,manifest_id,version,sha256_hex) on public.kernel_manifest_version to ce_kernel_diagnostic_reader;
create policy kernel_diag_read_4 on public.kernel_manifest_version for select to ce_kernel_diagnostic_reader using (true);
grant select (order_id,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256) on public.kernel_manifest_bundle_binding to ce_kernel_diagnostic_reader;
create policy kernel_diag_read_5 on public.kernel_manifest_bundle_binding for select to ce_kernel_diagnostic_reader using (true);
grant select (order_id,package_id,rule_id) on public.kernel_order_policy to ce_kernel_diagnostic_reader;
grant select (package_id,bundle_version,rule_id,rule_version,rule_sha256) on public.policy_bundle_version_member to ce_kernel_diagnostic_reader;
create policy kernel_diag_read_7 on public.policy_bundle_version_member for select to ce_kernel_diagnostic_reader using (true);
grant select (order_id,id) on public.kernel_validator to ce_kernel_diagnostic_reader;
grant select (order_id,validator_id,version) on public.kernel_validator_version to ce_kernel_diagnostic_reader;
create policy kernel_diag_read_9 on public.kernel_validator_version for select to ce_kernel_diagnostic_reader using (true);
grant select (run_id,order_id,validator_id,validator_version,manifest_version,manifest_sha256,package_id,bundle_version,composition_sha256,outcome,environment,evidence_sha256) on public.kernel_validator_run_evidence to ce_kernel_diagnostic_reader;
create policy kernel_diag_read_10 on public.kernel_validator_run_evidence for select to ce_kernel_diagnostic_reader using (true);
grant select (run_id,evidence_sha256,attestation_id,outcome,review_sha256) on public.kernel_validator_attestation_candidate to ce_kernel_diagnostic_reader;
create policy kernel_diag_read_11 on public.kernel_validator_attestation_candidate for select to ce_kernel_diagnostic_reader using (true);
-- Row scope is enforced by the fixed resolver query and verified session.
-- RLS on versioned tables allows candidate metadata only; the role is not
-- a per-user credential. No other Kernel service roles are inherited.
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0143_kernel_diagnostic_reader.sql','arquivo','migrations',false,false),
 ('pgtap/kernel_diagnostic_reader.sql','arquivo','pgtap',false,false),
 ('docs/versionamento/0.1.0-candidate.35.md','arquivo','docs',false,false),
 ('src/core/kernel/diagnostic-reader.server.ts','arquivo','src',false,false),
 ('scripts/kernel-diagnostic-reader.test.mjs','arquivo','scripts',false,false),
 ('registers/governance/kernel-diagnostic-reader.candidate.v1.json','arquivo','registers',false,false)
on conflict(path) do nothing;
