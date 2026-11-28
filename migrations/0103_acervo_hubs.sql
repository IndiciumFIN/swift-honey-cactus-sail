-- O acervo deixa de listar cada biblioteca. Cada grupo ganha página.
-- Não cria texto clínico. Sistemas de anatomia são rotas da biblioteca já existente.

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
  or (kind = 'page' and page_to <> '' and place_id is null and tool_slug is null and hash = '' and model_id = '' and page_to in (
    '/sistema', '/pacote', '/login', '/conta', '/blog/mary-eliza-mahoney',
    '/estudo', '/ferramentas-pesquisa', '/concurso', '/sbar', '/album', '/forum', '/curiosidades',
    '/exames-laboratoriais', '/doencas-compulsorias', '/calculadoras-trabalhistas', '/viladocuidado', '/bibliotecas',
    '/bibliotecas/anatomia', '/bibliotecas/nutricao', '/bibliotecas/processo-de-enfermagem',
    '/bibliotecas/seringas-e-agulhas', '/bibliotecas/feridas-e-curativos', '/bibliotecas/luvas-e-epi',
    '/bibliotecas/antissepsia', '/bibliotecas/dispositivos-medicos', '/bibliotecas/educacao-e-pesquisa',
    '/blog',
    '/acervo/formularios', '/acervo/formatos', '/acervo/imagens', '/acervo/provas',
    '/acervo/pdfs', '/acervo/slides', '/acervo/infograficos'
  ))
  or (kind = 'model' and model_id <> '' and place_id is null and tool_slug is null and page_to = '' and model_id in ('biblioteca', 'slides', 'guia', 'laudo'))
);

insert into screen_dest (id, kind, place_id, tool_slug, hash, page_to, model_id) values
('page:/blog', 'page', null, null, '', '/blog', ''),
('page:/acervo/formularios', 'page', null, null, '', '/acervo/formularios', ''),
('page:/acervo/formatos', 'page', null, null, '', '/acervo/formatos', ''),
('page:/acervo/imagens', 'page', null, null, '', '/acervo/imagens', ''),
('page:/acervo/provas', 'page', null, null, '', '/acervo/provas', ''),
('page:/acervo/pdfs', 'page', null, null, '', '/acervo/pdfs', ''),
('page:/acervo/slides', 'page', null, null, '', '/acervo/slides', ''),
('page:/acervo/infograficos', 'page', null, null, '', '/acervo/infograficos', '')
on conflict (id) do nothing;

insert into nav_item (id, parent_id, position, label, dest_kind, dest_slug, dest_hash, dest_to, dest_model, tone, live, dest_id)
values ('catalogo-interno', 'biblioteca', 99, 'Catálogo interno', null, null, null, null, null, null, false, null)
on conflict (id) do nothing;

update nav_item set parent_id = 'catalogo-interno'
where id in (
  'seringas', 'luvas', 'feridas', 'antissepsia', 'anatomia', 'nutricao', 'processo',
  'dispositivos-medicos', 'educacao-e-pesquisa', 'pdfs', 'slides', 'infograficos'
);

update nav_item set
  label = 'Hub de bibliotecas', position = 1, live = true,
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/bibliotecas', dest_model = null,
  dest_id = 'page:/bibliotecas'
where id = 'acervo';

update nav_item set
  label = 'Formulários', position = 2, live = true,
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/acervo/formularios', dest_model = null,
  dest_id = 'page:/acervo/formularios'
where id = 'formularios';

insert into nav_item (id, parent_id, position, label, dest_kind, dest_slug, dest_hash, dest_to, dest_model, tone, live, dest_id)
values ('formatos', 'biblioteca', 3, 'Formatos', 'page', null, null, '/acervo/formatos', null, null, true, 'page:/acervo/formatos')
on conflict (id) do update set
  parent_id = excluded.parent_id,
  position = excluded.position,
  label = excluded.label,
  dest_kind = excluded.dest_kind,
  dest_to = excluded.dest_to,
  dest_id = excluded.dest_id,
  live = excluded.live;

update nav_item set
  label = 'Blog de enfermagem', position = 4, live = true,
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/blog', dest_model = null,
  dest_id = 'page:/blog'
where id = 'blog';

update nav_item set
  label = 'Imagens', position = 5, live = true,
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/acervo/imagens', dest_model = null,
  dest_id = 'page:/acervo/imagens'
where id = 'imagens';

update nav_item set
  label = 'Provas de concurso', position = 6, live = true,
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/acervo/provas', dest_model = null,
  dest_id = 'page:/acervo/provas'
where id = 'provas';

update section_page
set lead = 'Cada grupo tem a própria página. Bibliotecas, formulários, formatos, blog, imagens e provas não ficam misturados aqui.'
where slug = 'biblioteca';

delete from section_link where slug = 'biblioteca';
delete from section_block where slug = 'biblioteca';

insert into section_block (slug, position, block_id, title, body) values
('biblioteca', 1, 'hubs', 'Hubs', 'Abra um hub. A biblioteca de anatomia fica no hub de bibliotecas. O coração fica na página do sistema cardiovascular.');

insert into section_link (slug, block_position, position, item_id, title, text, dest_kind, dest_slug, dest_hash, dest_to, dest_model, live, dest_id) values
('biblioteca', 1, 1, 'bibliotecas', 'Hub de bibliotecas', 'Categorias visuais. Cada categoria abre a biblioteca.', 'page', null, null, '/bibliotecas', null, true, 'page:/bibliotecas'),
('biblioteca', 1, 2, 'formularios', 'Formulários', 'Escalas em branco, na própria página.', 'page', null, null, '/acervo/formularios', null, true, 'page:/acervo/formularios'),
('biblioteca', 1, 3, 'formatos', 'Formatos', 'PDF, slides e infográfico.', 'page', null, null, '/acervo/formatos', null, true, 'page:/acervo/formatos'),
('biblioteca', 1, 4, 'blog', 'Blog de enfermagem', 'Notas originais, fora desta lista.', 'page', null, null, '/blog', null, true, 'page:/blog'),
('biblioteca', 1, 5, 'imagens', 'Imagens', 'Figuras com legenda.', 'page', null, null, '/acervo/imagens', null, true, 'page:/acervo/imagens'),
('biblioteca', 1, 6, 'provas', 'Provas de concurso', 'Documentos, separados do simulado.', 'page', null, null, '/acervo/provas', null, true, 'page:/acervo/provas');

update catalog_item
set title = 'Acervo', text = 'Hubs separados: bibliotecas, formulários, formatos, blog, imagens e provas.'
where list_id = 'home-recurso' and position = 2;
