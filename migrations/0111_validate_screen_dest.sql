-- Forward-only: validate the final constraint created NOT VALID in 0108.
-- Separate transaction from its creation. No change to allowed destinations.
-- Invalid historical rows cause failure; never silently delete or rewrite them.
set local lock_timeout = '3s';
set local statement_timeout = '15s';

alter table screen_dest validate constraint screen_dest_shape_check;

insert into file_binding (path, kind, alvo, canonico, anterior_ds) values
  ('docs/versionamento/0.1.0-candidate.8.md', 'arquivo', 'docs', false, false),
  ('migrations/0111_validate_screen_dest.sql', 'arquivo', 'migrations', false, false),
  ('pgtap/screen_dest_validation.sql', 'arquivo', 'pgtap', false, false)
on conflict (path) do nothing;
