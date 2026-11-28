-- Candidate only. No authenticating session, trust provisioning, grants or admission.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

create table work_order_approval_candidate (
 approval_id text primary key check (length(approval_id) between 1 and 200 and approval_id ~ '^[A-Za-z0-9][A-Za-z0-9._:/@-]*$'),
 pmo_id text not null,
 wo_version bigint not null,
 wo_sha256 text not null,
 kernel_id text not null references kernel_order(id),
 manifest_version bigint not null,
 manifest_sha256 text not null,
 package_id text not null,
 bundle_version bigint not null,
 composition_sha256 text not null,
 maker_id text not null references "user"(id),
 checker_id text not null references "user"(id),
 decision text not null check (decision in ('RECOMMEND','HOLD','REJECT')),
 key_fingerprint text not null check (key_fingerprint ~ '^[a-f0-9]{64}$'),
 envelope bytea not null check (octet_length(envelope) between 1 and 16384),
 envelope_sha256 text generated always as (encode(sha256(envelope),'hex')) stored,
 signature bytea not null check (octet_length(signature)=64),
 recorded_at timestamptz not null default statement_timestamp(),
 unique(approval_id,envelope_sha256),
 unique(pmo_id,wo_version,kernel_id,manifest_version),
 foreign key(pmo_id,wo_version,wo_sha256) references work_order_candidate_version(pmo_id,version,sha256_hex),
 foreign key(kernel_id,manifest_version) references kernel_manifest_bundle_binding(order_id,manifest_version),
 foreign key(package_id,bundle_version,composition_sha256) references policy_bundle_version(package_id,version,composition_sha256),
 check (maker_id<>checker_id and lower(maker_id) not in ('kernel','dev-user') and lower(checker_id) not in ('kernel','dev-user'))
);

create function work_order_approval_candidate_guard() returns trigger language plpgsql as $$
begin
 -- Check declared identities and snapshot relationships; not an authenticated approval.
 if not exists(select 1 from work_order_identity_candidate i join kernel_order o on o.id=i.kernel_id
   join kernel_manifest_bundle_binding b on b.order_id=o.id and b.manifest_version=new.manifest_version
   join member m on m.user_id=new.checker_id and m.role='admin'
   where i.pmo_id=new.pmo_id and i.kernel_id=new.kernel_id
   and o.owner_id=new.maker_id and o.approver_id=new.checker_id
   and o.status in ('aberta','em_espera') and o.execution_requested=false
   and b.manifest_sha256=new.manifest_sha256 and b.package_id=new.package_id
   and b.bundle_version=new.bundle_version and b.composition_sha256=new.composition_sha256
   and not exists(select 1 from work_order_candidate_version v where v.pmo_id=new.pmo_id and v.version>new.wo_version)
   and not exists(select 1 from kernel_manifest_version v where v.order_id=new.kernel_id and v.version>new.manifest_version))
 then raise exception 'APPROVAL_CONTEXT_MISMATCH' using errcode='23514'; end if;
 if convert_from(new.envelope,'UTF8')::jsonb is distinct from jsonb_build_object(
   'schemaVersion',1,'purpose','wo-approval-candidate','approvalId',new.approval_id,'pmoId',new.pmo_id,
   'woVersion',new.wo_version::text,'woSha256',new.wo_sha256,'kernelId',new.kernel_id,
   'manifestVersion',new.manifest_version::text,'manifestSha256',new.manifest_sha256,
   'packageId',new.package_id,'bundleVersion',new.bundle_version::text,'compositionSha256',new.composition_sha256,
   'makerId',new.maker_id,'checkerId',new.checker_id,'decision',new.decision,'keyFingerprint',new.key_fingerprint,
   'authority','NOT_VERIFIED')
 then raise exception 'APPROVAL_ENVELOPE_MISMATCH' using errcode='23514'; end if;
 return new;
end $$;
create trigger work_order_approval_candidate_guard before insert on work_order_approval_candidate
 for each row execute function work_order_approval_candidate_guard();

create table work_order_approval_review (
 review_id text primary key check (length(review_id) between 1 and 200 and review_id ~ '^[A-Za-z0-9][A-Za-z0-9._:/@-]*$'),
 approval_id text not null unique,
 approval_sha256 text not null,
 auditor_id text not null references "user"(id),
 outcome text not null check (outcome in ('CONSISTENT','HOLD','REJECT')),
 key_fingerprint text not null check (key_fingerprint ~ '^[a-f0-9]{64}$'),
 envelope bytea not null check (octet_length(envelope) between 1 and 16384),
 envelope_sha256 text generated always as (encode(sha256(envelope),'hex')) stored,
 signature bytea not null check (octet_length(signature)=64),
 recorded_at timestamptz not null default statement_timestamp(),
 foreign key(approval_id,approval_sha256) references work_order_approval_candidate(approval_id,envelope_sha256),
 check (lower(auditor_id) not in ('kernel','dev-user'))
);
create function work_order_approval_review_guard() returns trigger language plpgsql as $$
begin
 if not exists(select 1 from work_order_approval_candidate a join member m on m.user_id=new.auditor_id and m.role='admin'
  where a.approval_id=new.approval_id and a.envelope_sha256=new.approval_sha256
  and new.auditor_id<>a.maker_id and new.auditor_id<>a.checker_id and new.key_fingerprint<>a.key_fingerprint)
 then raise exception 'APPROVAL_REVIEW_INDEPENDENCE_MISMATCH' using errcode='23514'; end if;
 if convert_from(new.envelope,'UTF8')::jsonb is distinct from jsonb_build_object(
  'schemaVersion',1,'purpose','wo-approval-review-candidate','reviewId',new.review_id,
  'approvalId',new.approval_id,'approvalSha256',new.approval_sha256,'auditorId',new.auditor_id,
  'outcome',new.outcome,'keyFingerprint',new.key_fingerprint,'authority','NOT_VERIFIED')
 then raise exception 'APPROVAL_REVIEW_ENVELOPE_MISMATCH' using errcode='23514'; end if;
 return new;
end $$;
create trigger work_order_approval_review_guard before insert on work_order_approval_review
 for each row execute function work_order_approval_review_guard();

create trigger work_order_approval_candidate_no_mutation before update or delete on work_order_approval_candidate for each row execute function kernel_challenge_append_only();
create trigger work_order_approval_candidate_no_truncate before truncate on work_order_approval_candidate for each statement execute function kernel_challenge_append_only();
alter table work_order_approval_candidate enable row level security;
revoke all on work_order_approval_candidate from public;
create trigger work_order_approval_review_no_mutation before update or delete on work_order_approval_review for each row execute function kernel_challenge_append_only();
create trigger work_order_approval_review_no_truncate before truncate on work_order_approval_review for each statement execute function kernel_challenge_append_only();
alter table work_order_approval_review enable row level security;
revoke all on work_order_approval_review from public;
insert into schema_entity (name,layer_id,primary_key,purpose,links) values
 ('work_order_approval_candidate','processo','approval_id','Decisão candidata declarada, ligada a contexto imutável; não admite.','pmo_id + wo_version + wo_sha256 → work_order_candidate_version; kernel_id + manifest_version → kernel_manifest_bundle_binding'),
 ('work_order_approval_review','processo','review_id','Revisão candidata independente da decisão, não homologação.','approval_id + approval_sha256 → work_order_approval_candidate')
on conflict(name) do nothing;
insert into schema_column (entity,name,data_type,required,key_part,ref_entity,definition,syntax,unit) values
 ('work_order_approval_candidate','approval_id','texto',true,true,null,'Identificador da decisão candidata','texto',null),
 ('work_order_approval_candidate','pmo_id','texto',true,false,'work_order_candidate_version','Identidade PMO','texto',null),
 ('work_order_approval_candidate','wo_version','bigint',true,false,'work_order_candidate_version','Versão exata da WO','bigint',null),
 ('work_order_approval_candidate','wo_sha256','texto',true,false,'work_order_candidate_version','Digest exato da WO','texto',null),
 ('work_order_approval_candidate','kernel_id','texto',true,false,'kernel_order','Ordem Kernel','texto',null),
 ('work_order_approval_candidate','manifest_version','bigint',true,false,'kernel_manifest_bundle_binding','Versão exata do manifesto','bigint',null),
 ('work_order_approval_candidate','manifest_sha256','texto',true,false,'kernel_manifest_bundle_binding','Digest do manifesto','texto',null),
 ('work_order_approval_candidate','package_id','texto',true,false,'policy_bundle_version','Pacote de política','texto',null),
 ('work_order_approval_candidate','bundle_version','bigint',true,false,'policy_bundle_version','Versão da composição','bigint',null),
 ('work_order_approval_candidate','composition_sha256','texto',true,false,'policy_bundle_version','Digest da composição, não OPA','texto',null),
 ('work_order_approval_candidate','maker_id','texto',true,false,'user','Owner referenciado','texto',null),
 ('work_order_approval_candidate','checker_id','texto',true,false,'user','Approver referenciado','texto',null),
 ('work_order_approval_candidate','decision','texto',true,false,null,'RECOMMEND, HOLD ou REJECT, sem admissão','texto',null),
 ('work_order_approval_candidate','key_fingerprint','texto',true,false,null,'Fingerprint declarado da chave de decisão','texto',null),
 ('work_order_approval_candidate','envelope','bytea',true,false,null,'Envelope JSON UTF8 exato','bytea',null),
 ('work_order_approval_candidate','envelope_sha256','texto',true,false,null,'Digest gerado do envelope','texto',null),
 ('work_order_approval_candidate','signature','bytea',true,false,null,'Assinatura declarada de 64 bytes, não verificada em SQL','bytea',null),
 ('work_order_approval_candidate','recorded_at','timestamptz',true,false,null,'Registro pelo banco, não autenticação','timestamptz',null),
 ('work_order_approval_review','review_id','texto',true,true,null,'Identidade da revisão','texto',null),
 ('work_order_approval_review','approval_id','texto',true,false,'work_order_approval_candidate','Decisão revisada','texto',null),
 ('work_order_approval_review','approval_sha256','texto',true,false,'work_order_approval_candidate','Digest do envelope revisado','texto',null),
 ('work_order_approval_review','auditor_id','texto',true,false,'user','Auditor distinto de maker e checker','texto',null),
 ('work_order_approval_review','outcome','texto',true,false,null,'CONSISTENT, HOLD ou REJECT','texto',null),
 ('work_order_approval_review','key_fingerprint','texto',true,false,null,'Fingerprint declarado da chave de revisão','texto',null),
 ('work_order_approval_review','envelope','bytea',true,false,null,'Envelope JSON UTF8 exato','bytea',null),
 ('work_order_approval_review','envelope_sha256','texto',true,false,null,'Digest gerado','texto',null),
 ('work_order_approval_review','signature','bytea',true,false,null,'Assinatura declarada de 64 bytes','bytea',null),
 ('work_order_approval_review','recorded_at','timestamptz',true,false,null,'Registro pelo banco','timestamptz',null)
on conflict(entity,name) do nothing;
insert into data_specification (id,entity,characteristic,definition,syntax,unit,required,owner_role,source)
select 'spec-'||entity||'-'||name,entity,name,definition,syntax,unit,required,'administrador',entity||'.'||name
from schema_column where entity in ('work_order_approval_candidate','work_order_approval_review')
on conflict(entity,characteristic) do nothing;
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('migrations/0140_work_order_approval_candidate.sql','arquivo','migrations',false,false),
 ('pgtap/work_order_approval_candidate.sql','arquivo','pgtap',false,false),
 ('docs/versionamento/0.1.0-candidate.32.md','arquivo','docs',false,false),
 ('src/core/kernel/approval-proof.server.ts','arquivo','src',false,false),
 ('scripts/kernel-approval-proof.test.mjs','arquivo','scripts',false,false)
on conflict(path) do nothing;
