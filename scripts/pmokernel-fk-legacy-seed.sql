-- Only before 0117 in a fresh CI-only database; reproduce actual legacy gap.
insert into public.kernel_order(id,title) values ('fk-legacy-fixture','Synthetic orphan before 0117');
insert into public.kernel_policy_challenge(nonce,order_id,decision_id,context_sha256,key_id,owner_id,approver_id,issued_at,expires_at)
values (repeat('a',64),'fk-legacy-fixture','fk-legacy-decision',repeat('b',64),'fk-legacy-missing-key','fixture-owner','fixture-reviewer','2026-01-01 00:00:00+00','2026-01-01 00:01:00+00');
