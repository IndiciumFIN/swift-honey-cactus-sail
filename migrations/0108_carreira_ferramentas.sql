-- Estudo, pesquisa e passagem de plantão abrem no hub de carreira.
-- Não admite conteúdo e não homologa treino, citação ou handoff.

set lock_timeout = '3s';
set statement_timeout = '15s';

do $$
declare item record;
begin
  for item in
    select conname from pg_constraint
    where conrelid = 'screen_dest'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%page_to%'
  loop
    execute format('alter table screen_dest drop constraint %I', item.conname);
  end loop;
end $$;

alter table screen_dest add constraint screen_dest_shape_check check (
  (kind = 'home' and place_id is null and tool_slug is null and hash = '' and page_to = '' and model_id = '')
  or (kind = 'section' and place_id is not null and tool_slug is null and page_to = '' and model_id = '')
  or (kind = 'tool' and tool_slug is not null and place_id is null and hash = '' and page_to = '' and model_id = '')
  or (kind = 'page' and page_to <> '' and place_id is null and tool_slug is null and model_id = '' and page_to in (
    '/sistema', '/pacote', '/login', '/conta', '/blog/mary-eliza-mahoney',
    '/estudo', '/ferramentas-pesquisa', '/concurso', '/carreira', '/sbar', '/album', '/forum', '/curiosidades',
    '/exames-laboratoriais', '/doencas-compulsorias', '/calculadoras-trabalhistas', '/viladocuidado', '/bibliotecas',
    '/bibliotecas/anatomia', '/bibliotecas/nutricao', '/bibliotecas/processo-de-enfermagem',
    '/bibliotecas/seringas-e-agulhas', '/bibliotecas/feridas-e-curativos', '/bibliotecas/luvas-e-epi',
    '/bibliotecas/antissepsia', '/bibliotecas/dispositivos-medicos', '/bibliotecas/educacao-e-pesquisa',
    '/blog', '/recursos',
    '/recursos/formularios', '/recursos/formatos', '/recursos/provas',
    '/recursos/pdfs', '/recursos/slides', '/recursos/infograficos',
    '/acervo/formularios', '/acervo/formatos', '/acervo/imagens', '/acervo/provas',
    '/acervo/pdfs', '/acervo/slides', '/acervo/infograficos'
  ) and (
    hash = ''
    or (page_to = '/carreira' and hash in ('oportunidades', 'vida-profissional', 'aprendizagem', 'documentos', 'estudo', 'pesquisa', 'sbar'))
  ))
  or (kind = 'model' and model_id <> '' and place_id is null and tool_slug is null and page_to = '' and model_id in ('biblioteca', 'slides', 'guia', 'laudo'))
) not valid;

insert into screen_dest (id, kind, place_id, tool_slug, hash, page_to, model_id) values
('page:/carreira#estudo', 'page', null, null, 'estudo', '/carreira', ''),
('page:/carreira#pesquisa', 'page', null, null, 'pesquisa', '/carreira', ''),
('page:/carreira#sbar', 'page', null, null, 'sbar', '/carreira', '')
on conflict (id) do nothing;

update nav_item set
  dest_kind = 'page',
  dest_slug = null,
  dest_hash = 'estudo',
  dest_to = '/carreira',
  dest_model = null,
  dest_id = 'page:/carreira#estudo',
  live = true
where id = 'aprender-estudo';

update nav_item set
  dest_kind = 'page',
  dest_slug = null,
  dest_hash = 'pesquisa',
  dest_to = '/carreira',
  dest_model = null,
  dest_id = 'page:/carreira#pesquisa',
  live = true
where id = 'aprender-pesquisa';

update nav_item set
  dest_kind = 'page',
  dest_slug = null,
  dest_hash = 'sbar',
  dest_to = '/carreira',
  dest_model = null,
  dest_id = 'page:/carreira#sbar',
  live = true
where id = 'aprender-sbar';
