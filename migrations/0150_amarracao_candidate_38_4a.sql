-- Candidate .38.4a: documentary bindings for deterministic projection preflight only.
set local lock_timeout = '3s';
set local statement_timeout = '15s';
insert into file_binding(path,kind,alvo,canonico,anterior_ds) values
 ('scripts/lib/metamodel-projection.mjs','arquivo','scripts',false,false),
 ('scripts/generate-metamodel-projection.mjs','arquivo','scripts',false,false),
 ('scripts/metamodel-projection.test.mjs','arquivo','scripts',false,false),
 ('docs/versionamento/0.1.0-candidate.38.4a.md','arquivo','docs',false,false),
 ('migrations/0150_amarracao_candidate_38_4a.sql','arquivo','migrations',false,false)
on conflict(path) do nothing;
