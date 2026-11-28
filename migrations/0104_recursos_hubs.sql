-- O menu Acervo com seis entradas deixa de existir.
-- Bibliotecas continuam no hub /bibliotecas.
-- Blog fica no hub /blog.
-- Formulários, formatos e provas ficam no hub de recursos.
-- Imagens que não são da plataforma entram na biblioteca.
-- Não cria texto clínico.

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
  or (kind = 'page' and page_to <> '' and place_id is null and tool_slug is null and hash = '' and model_id = '' and page_to in (
    '/sistema', '/pacote', '/login', '/conta', '/blog/mary-eliza-mahoney',
    '/estudo', '/ferramentas-pesquisa', '/concurso', '/sbar', '/album', '/forum', '/curiosidades',
    '/exames-laboratoriais', '/doencas-compulsorias', '/calculadoras-trabalhistas', '/viladocuidado', '/bibliotecas',
    '/bibliotecas/anatomia', '/bibliotecas/nutricao', '/bibliotecas/processo-de-enfermagem',
    '/bibliotecas/seringas-e-agulhas', '/bibliotecas/feridas-e-curativos', '/bibliotecas/luvas-e-epi',
    '/bibliotecas/antissepsia', '/bibliotecas/dispositivos-medicos', '/bibliotecas/educacao-e-pesquisa',
    '/blog', '/recursos',
    '/recursos/formularios', '/recursos/formatos', '/recursos/provas',
    '/recursos/pdfs', '/recursos/slides', '/recursos/infograficos',
    '/acervo/formularios', '/acervo/formatos', '/acervo/imagens', '/acervo/provas',
    '/acervo/pdfs', '/acervo/slides', '/acervo/infograficos'
  ))
  or (kind = 'model' and model_id <> '' and place_id is null and tool_slug is null and page_to = '' and model_id in ('biblioteca', 'slides', 'guia', 'laudo'))
) not valid;

insert into screen_dest (id, kind, place_id, tool_slug, hash, page_to, model_id) values
('page:/recursos', 'page', null, null, '', '/recursos', ''),
('page:/recursos/formularios', 'page', null, null, '', '/recursos/formularios', ''),
('page:/recursos/formatos', 'page', null, null, '', '/recursos/formatos', ''),
('page:/recursos/provas', 'page', null, null, '', '/recursos/provas', ''),
('page:/recursos/pdfs', 'page', null, null, '', '/recursos/pdfs', ''),
('page:/recursos/slides', 'page', null, null, '', '/recursos/slides', ''),
('page:/recursos/infograficos', 'page', null, null, '', '/recursos/infograficos', '')
on conflict (id) do nothing;

update nav_item set position = position + 2
where parent_id is null and position >= 9;

insert into nav_item (id, parent_id, position, label, dest_kind, dest_slug, dest_hash, dest_to, dest_model, tone, live, dest_id)
values ('recursos', null, 9, 'Recursos', 'page', null, null, '/recursos', null, null, true, 'page:/recursos')
on conflict (id) do update set
  parent_id = excluded.parent_id,
  position = excluded.position,
  label = excluded.label,
  dest_kind = excluded.dest_kind,
  dest_slug = excluded.dest_slug,
  dest_hash = excluded.dest_hash,
  dest_to = excluded.dest_to,
  dest_model = excluded.dest_model,
  dest_id = excluded.dest_id,
  live = excluded.live;

update nav_item set
  label = 'Bibliotecas',
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/bibliotecas', dest_model = null,
  dest_id = 'page:/bibliotecas'
where id = 'biblioteca';

update nav_item set parent_id = 'biblioteca'
where id in (
  'seringas', 'luvas', 'feridas', 'antissepsia', 'anatomia', 'nutricao', 'processo',
  'dispositivos-medicos', 'educacao-e-pesquisa'
);

update nav_item set
  label = 'Todas as bibliotecas', parent_id = 'biblioteca', position = 1, live = true,
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/bibliotecas', dest_model = null,
  dest_id = 'page:/bibliotecas'
where id = 'acervo';

update nav_item set
  parent_id = null, position = 10, label = 'Blog',
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/blog', dest_model = null,
  dest_id = 'page:/blog', live = true
where id = 'blog';

update nav_item set
  parent_id = 'recursos', position = 1, label = 'Formulários',
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/recursos/formularios', dest_model = null,
  dest_id = 'page:/recursos/formularios', live = true
where id = 'formularios';

update nav_item set
  parent_id = 'recursos', position = 2, label = 'Formatos',
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/recursos/formatos', dest_model = null,
  dest_id = 'page:/recursos/formatos', live = true
where id = 'formatos';

update nav_item set
  parent_id = 'recursos', position = 3, label = 'Provas',
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/recursos/provas', dest_model = null,
  dest_id = 'page:/recursos/provas', live = true
where id = 'provas';

update nav_item set parent_id = 'formatos',
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_model = null,
  dest_to = '/recursos/' || id, dest_id = 'page:/recursos/' || id
where id in ('pdfs', 'slides', 'infograficos');

update nav_item set
  parent_id = 'catalogo-interno', label = 'Imagens da biblioteca',
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/bibliotecas', dest_model = null,
  dest_id = 'page:/bibliotecas', live = false
where id = 'imagens';

update section_page
set kicker = 'Bibliotecas', title = 'Bibliotecas',
    lead = 'O hub de bibliotecas é /bibliotecas. Blog, formulários, formatos e provas não entram nesta lista.'
where slug = 'biblioteca';

delete from section_link where slug = 'biblioteca';
delete from section_block where slug = 'biblioteca';

update section_link
set title = 'Bibliotecas',
    text = 'Hub das bibliotecas. Imagens que não são da plataforma ficam aqui.',
    dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/bibliotecas', dest_model = null,
    dest_id = 'page:/bibliotecas', live = true
where slug = 'mapa' and item_id = 'biblioteca';

update catalog_item
set text = 'Folhas em branco no hub de recursos. A impressão abre na ferramenta.'
where list_id = 'home-recurso' and hash = 'formularios';

update catalog_item
set title = 'Bibliotecas',
    text = 'Hub das bibliotecas. Imagens que não são da plataforma ficam aqui.',
    hash = 'bibliotecas'
where list_id = 'home-recurso' and (hash = 'acervo' or title in ('Acervo', 'Acervo visual'));

update catalog_item
set text = 'Notas originais no hub do blog. Não entram na biblioteca nem nos recursos.'
where list_id = 'home-recurso' and hash = 'blog';

update chrome_label set text = 'Bibliotecas' where group_id = 'menu' and key = 'biblioteca' and locale in ('pt-BR', 'pt', 'es');
update chrome_label set text = 'Libraries' where group_id = 'menu' and key = 'biblioteca' and locale = 'en';
update chrome_label set text = 'Bibliothèques' where group_id = 'menu' and key = 'biblioteca' and locale = 'fr';
update chrome_label set text = 'Bibliotecas' where group_id = 'chrome' and key = 'library' and locale in ('pt-BR', 'pt', 'es');
update chrome_label set text = 'Libraries' where group_id = 'chrome' and key = 'library' and locale = 'en';
update chrome_label set text = 'Bibliothèques' where group_id = 'chrome' and key = 'library' and locale = 'fr';

insert into chrome_label (locale, group_id, key, text) values
('en', 'menu', 'recursos', 'Resources'),
('es', 'menu', 'recursos', 'Recursos'),
('fr', 'menu', 'recursos', 'Ressources'),
('en', 'menu', 'blog', 'Blog'),
('es', 'menu', 'blog', 'Blog'),
('fr', 'menu', 'blog', 'Blog')
on conflict (locale, group_id, key) do update set text = excluded.text;
