-- Candidate database service roles. No login, password, membership or production activation.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

create role ce_kernel_provisioner nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
create role ce_kernel_verifier nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
create role ce_kernel_revoker nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
create role ce_kernel_auditor nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;

grant usage on schema public to ce_kernel_provisioner, ce_kernel_verifier, ce_kernel_revoker, ce_kernel_auditor;
revoke all on kernel_trusted_key, kernel_policy_challenge, kernel_policy_challenge_event from public;

alter table kernel_trusted_key enable row level security;
alter table kernel_policy_challenge enable row level security;
alter table kernel_policy_challenge_event enable row level security;

-- Provisioner: cannot set timestamps or revocation fields, cannot consume a challenge.
grant insert (key_id,public_pem,fingerprint_sha256,actor_id,bundle_id,bundle_sha256,environment,valid_from,valid_until,provisioned_by)
  on kernel_trusted_key to ce_kernel_provisioner;
grant select (key_id) on kernel_trusted_key to ce_kernel_provisioner;
create policy kernel_key_provision_insert on kernel_trusted_key for insert to ce_kernel_provisioner
  with check (revoked_at is null and revoked_by is null and revocation_reason is null and valid_until > statement_timestamp());
create policy kernel_key_provision_return on kernel_trusted_key for select to ce_kernel_provisioner using (true);

-- Verifier: SELECT FOR SHARE requires UPDATE on at least one column AND a
-- matching UPDATE policy. Only key_id is granted; WITH CHECK(false) plus
-- the existing revoke-only trigger prevent actual changes by this role.
grant select on kernel_trusted_key to ce_kernel_verifier;
grant update (key_id) on kernel_trusted_key to ce_kernel_verifier;
create policy kernel_key_verify_read on kernel_trusted_key for select to ce_kernel_verifier
  using (revoked_at is null and valid_from <= statement_timestamp() and valid_until > statement_timestamp());
create policy kernel_key_verify_lock on kernel_trusted_key for update to ce_kernel_verifier
  using (revoked_at is null and valid_from <= statement_timestamp() and valid_until > statement_timestamp())
  with check (false);
grant select (id,owner_id,approver_id,execution_requested,status) on kernel_order to ce_kernel_verifier;
grant select on kernel_policy_challenge to ce_kernel_verifier;
grant insert (nonce,order_id,decision_id,context_sha256,key_id,owner_id,approver_id,issued_at,expires_at)
  on kernel_policy_challenge to ce_kernel_verifier;
create policy kernel_challenge_verify_read on kernel_policy_challenge for select to ce_kernel_verifier using (true);
create policy kernel_challenge_verify_issue on kernel_policy_challenge for insert to ce_kernel_verifier
  with check (expires_at > statement_timestamp());
grant select (nonce) on kernel_policy_challenge_event to ce_kernel_verifier;
grant insert (nonce,kind,actor_id,envelope_sha256,signature_base64,envelope)
  on kernel_policy_challenge_event to ce_kernel_verifier;
create policy kernel_event_verify_read on kernel_policy_challenge_event for select to ce_kernel_verifier using (kind='consumed');
create policy kernel_event_verify_insert on kernel_policy_challenge_event for insert to ce_kernel_verifier with check (kind='consumed');

-- Revoker: only terminal transitions, never provisioning or consumption.
grant select (key_id,revoked_at) on kernel_trusted_key to ce_kernel_revoker;
grant update (revoked_at,revoked_by,revocation_reason) on kernel_trusted_key to ce_kernel_revoker;
create policy kernel_key_revoke_read on kernel_trusted_key for select to ce_kernel_revoker using (true);
create policy kernel_key_revoke_update on kernel_trusted_key for update to ce_kernel_revoker
  using (revoked_at is null) with check (revoked_at is not null);
grant select (nonce) on kernel_policy_challenge to ce_kernel_revoker;
create policy kernel_challenge_revoke_read on kernel_policy_challenge for select to ce_kernel_revoker using (true);
grant select (nonce) on kernel_policy_challenge_event to ce_kernel_revoker;
grant insert (nonce,kind,actor_id) on kernel_policy_challenge_event to ce_kernel_revoker;
create policy kernel_event_revoke_read on kernel_policy_challenge_event for select to ce_kernel_revoker using (kind='revoked');
create policy kernel_event_revoke_insert on kernel_policy_challenge_event for insert to ce_kernel_revoker with check (kind='revoked');

-- Auditor: read-only evidence, not write/approve permissions.
grant select on kernel_trusted_key, kernel_policy_challenge, kernel_policy_challenge_event to ce_kernel_auditor;
create policy kernel_key_audit_read on kernel_trusted_key for select to ce_kernel_auditor using (true);
create policy kernel_challenge_audit_read on kernel_policy_challenge for select to ce_kernel_auditor using (true);
create policy kernel_event_audit_read on kernel_policy_challenge_event for select to ce_kernel_auditor using (true);

-- No FORCE RLS on the existing owner: production owner separation is a
-- deployment prerequisite. Role-based controls do not verify a signature
-- in SQL; the verifier must be a trusted isolated server service.
