-- Classifica o menu. Não cria biblioteca, registro nem texto clínico.
-- Hub visual aponta para /bibliotecas/$slug. Legislação vira rótulo de módulo.
-- NANDA, NIC e NOC permanecem consulta, sem entrar no registro de bibliotecas.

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
    '/bibliotecas/antissepsia', '/bibliotecas/dispositivos-medicos', '/bibliotecas/educacao-e-pesquisa'
  ))
  or (kind = 'model' and model_id <> '' and place_id is null and tool_slug is null and page_to = '' and model_id in ('biblioteca', 'slides', 'guia', 'laudo'))
);

insert into screen_dest (id, kind, place_id, tool_slug, hash, page_to, model_id) values
('page:/bibliotecas/anatomia', 'page', null, null, '', '/bibliotecas/anatomia', ''),
('page:/bibliotecas/nutricao', 'page', null, null, '', '/bibliotecas/nutricao', ''),
('page:/bibliotecas/processo-de-enfermagem', 'page', null, null, '', '/bibliotecas/processo-de-enfermagem', ''),
('page:/bibliotecas/seringas-e-agulhas', 'page', null, null, '', '/bibliotecas/seringas-e-agulhas', ''),
('page:/bibliotecas/feridas-e-curativos', 'page', null, null, '', '/bibliotecas/feridas-e-curativos', ''),
('page:/bibliotecas/luvas-e-epi', 'page', null, null, '', '/bibliotecas/luvas-e-epi', ''),
('page:/bibliotecas/antissepsia', 'page', null, null, '', '/bibliotecas/antissepsia', ''),
('page:/bibliotecas/dispositivos-medicos', 'page', null, null, '', '/bibliotecas/dispositivos-medicos', ''),
('page:/bibliotecas/educacao-e-pesquisa', 'page', null, null, '', '/bibliotecas/educacao-e-pesquisa', '')
on conflict (id) do nothing;

update nav_item set label = 'Acervo' where id = 'biblioteca';

update nav_item set label = 'Biblioteca de seringas e agulhas', position = 1, live = true,
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/bibliotecas/seringas-e-agulhas', dest_model = null,
  dest_id = 'page:/bibliotecas/seringas-e-agulhas'
where id = 'seringas';

update nav_item set label = 'Biblioteca de anatomia', position = 5, live = true,
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/bibliotecas/anatomia', dest_model = null,
  dest_id = 'page:/bibliotecas/anatomia'
where id = 'anatomia';

update nav_item set label = 'Índice do acervo visual', position = 10, live = true,
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/bibliotecas', dest_model = null,
  dest_id = 'page:/bibliotecas'
where id = 'acervo';

update nav_item set position = 11 where id = 'formularios';
update nav_item set label = 'PDFs', position = 12 where id = 'pdfs';
update nav_item set label = 'Slides', position = 13 where id = 'slides';
update nav_item set label = 'Infográficos', position = 14 where id = 'infograficos';
update nav_item set label = 'Blog de enfermagem', position = 15 where id = 'blog';
update nav_item set label = 'Imagens', position = 16 where id = 'imagens';
update nav_item set label = 'Provas de concurso', position = 17 where id = 'provas';

insert into nav_item (id, parent_id, position, label, dest_kind, dest_slug, dest_hash, dest_to, dest_model, tone, live, dest_id) values
('luvas', 'biblioteca', 2, 'Biblioteca de luvas e EPI', 'page', null, null, '/bibliotecas/luvas-e-epi', null, null, true, 'page:/bibliotecas/luvas-e-epi'),
('feridas', 'biblioteca', 3, 'Biblioteca de feridas e curativos', 'page', null, null, '/bibliotecas/feridas-e-curativos', null, null, true, 'page:/bibliotecas/feridas-e-curativos'),
('antissepsia', 'biblioteca', 4, 'Biblioteca de antissepsia', 'page', null, null, '/bibliotecas/antissepsia', null, null, true, 'page:/bibliotecas/antissepsia'),
('nutricao', 'biblioteca', 6, 'Biblioteca de nutrição', 'page', null, null, '/bibliotecas/nutricao', null, null, true, 'page:/bibliotecas/nutricao'),
('processo', 'biblioteca', 7, 'Biblioteca do processo de enfermagem', 'page', null, null, '/bibliotecas/processo-de-enfermagem', null, null, true, 'page:/bibliotecas/processo-de-enfermagem'),
('dispositivos-medicos', 'biblioteca', 8, 'Hub de dispositivos médicos', 'page', null, null, '/bibliotecas/dispositivos-medicos', null, null, true, 'page:/bibliotecas/dispositivos-medicos'),
('educacao-e-pesquisa', 'biblioteca', 9, 'Hub de educação e pesquisa', 'page', null, null, '/bibliotecas/educacao-e-pesquisa', null, null, true, 'page:/bibliotecas/educacao-e-pesquisa')
on conflict (id) do update set
  parent_id = excluded.parent_id,
  position = excluded.position,
  label = excluded.label,
  dest_kind = excluded.dest_kind,
  dest_slug = excluded.dest_slug,
  dest_hash = excluded.dest_hash,
  dest_to = excluded.dest_to,
  dest_model = excluded.dest_model,
  live = excluded.live,
  dest_id = excluded.dest_id;

update nav_item set label = 'Módulo de legislação' where id = 'leis';
update nav_item set label = 'NANDA, NIC e NOC' where id = 'literatura';
update nav_item set position = 6 where id = 'urgencia';
update nav_item set position = 7 where id = 'centro';
update nav_item set position = 8 where id = 'materno';
update nav_item set
  parent_id = 'conteudos',
  position = 5,
  label = 'Notificação compulsória',
  dest_kind = 'page',
  dest_slug = null,
  dest_hash = null,
  dest_to = '/doencas-compulsorias',
  dest_model = null,
  dest_id = 'page:/doencas-compulsorias',
  live = true
where id = 'notificacao-compulsoria';

update nav_item set label = 'Acervo visual' where id = 'aprender-bibliotecas';
update nav_item set label = 'Notificação compulsória' where id = 'aprender-doencas';

update section_page
set kicker = 'Acervo', title = 'Acervo', lead = 'Bibliotecas, hubs, formatos, imagens e documentos. Nem tudo neste menu é biblioteca.'
where slug = 'biblioteca';

update section_block
set title = 'Acervo visual', body = 'Bibliotecas reúnem um tema. Hubs só agrupam páginas que já existem. Imagens, PDFs, slides e infográficos são formatos, não bibliotecas.'
where slug = 'biblioteca' and block_id = 'acervo';

update section_block
set body = 'Provas de concurso são documentos. Não são biblioteca e não são o simulado interativo.'
where slug = 'biblioteca' and block_id = 'provas';

update section_link set
  title = 'Biblioteca de anatomia',
  text = 'Biblioteca de conhecimento. Atlas visual, não o modelo antigo.',
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/bibliotecas/anatomia', dest_model = null,
  dest_id = 'page:/bibliotecas/anatomia', live = true
where slug = 'biblioteca' and item_id = 'anatomia';

update section_link set
  title = 'Biblioteca de seringas e agulhas',
  text = 'Biblioteca de dispositivos clínicos.',
  dest_kind = 'page', dest_slug = null, dest_hash = null, dest_to = '/bibliotecas/seringas-e-agulhas', dest_model = null,
  dest_id = 'page:/bibliotecas/seringas-e-agulhas', live = true
where slug = 'biblioteca' and item_id = 'seringas';

insert into section_link (slug, block_position, position, item_id, title, text, dest_kind, dest_slug, dest_hash, dest_to, dest_model, live, dest_id) values
('biblioteca', 2, 8, 'luvas', 'Biblioteca de luvas e EPI', 'Biblioteca de dispositivos clínicos.', 'page', null, null, '/bibliotecas/luvas-e-epi', null, true, 'page:/bibliotecas/luvas-e-epi'),
('biblioteca', 2, 9, 'feridas', 'Biblioteca de feridas e curativos', 'Biblioteca de dispositivos clínicos. Não abre uma segunda biblioteca de feridas.', 'page', null, null, '/bibliotecas/feridas-e-curativos', null, true, 'page:/bibliotecas/feridas-e-curativos'),
('biblioteca', 2, 10, 'antissepsia', 'Biblioteca de antissepsia', 'Biblioteca de dispositivos clínicos.', 'page', null, null, '/bibliotecas/antissepsia', null, true, 'page:/bibliotecas/antissepsia'),
('biblioteca', 2, 11, 'nutricao', 'Biblioteca de nutrição', 'Biblioteca de conhecimento.', 'page', null, null, '/bibliotecas/nutricao', null, true, 'page:/bibliotecas/nutricao'),
('biblioteca', 2, 12, 'processo', 'Biblioteca do processo de enfermagem', 'Biblioteca de método. Não é módulo.', 'page', null, null, '/bibliotecas/processo-de-enfermagem', null, true, 'page:/bibliotecas/processo-de-enfermagem'),
('biblioteca', 2, 13, 'dispositivos-medicos', 'Hub de dispositivos médicos', 'Agrupa as bibliotecas de dispositivos. Não é uma biblioteca.', 'page', null, null, '/bibliotecas/dispositivos-medicos', null, true, 'page:/bibliotecas/dispositivos-medicos'),
('biblioteca', 2, 14, 'educacao-e-pesquisa', 'Hub de educação e pesquisa', 'Agrupa anatomia, nutrição e processo de enfermagem. Não é uma biblioteca.', 'page', null, null, '/bibliotecas/educacao-e-pesquisa', null, true, 'page:/bibliotecas/educacao-e-pesquisa'),
('biblioteca', 2, 15, 'indice-acervo', 'Índice do acervo visual', 'Lista separada por natureza.', 'page', null, null, '/bibliotecas', null, true, 'page:/bibliotecas')
on conflict (slug, block_position, position) do nothing;

update section_block set title = 'Módulo de legislação' where slug = 'conteudos' and block_id = 'leis';
update section_block
set title = 'NANDA, NIC e NOC',
    body = 'Consulta. NANDA, NIC e NOC não estão publicados como biblioteca. A sugestão nas escalas não fecha diagnóstico.'
where slug = 'conteudos' and block_id = 'literatura';

update section_link set title = 'Acervo', text = 'Bibliotecas, hubs, formatos e documentos.' where slug = 'mapa' and item_id = 'biblioteca';

update catalog_item
set title = 'Acervo visual', text = 'Bibliotecas, hubs, formatos, imagens e documentos. Nem tudo neste acervo é biblioteca.'
where list_id = 'home-recurso' and position = 2;

update chrome_label set text = 'Collection' where locale = 'en' and group_id = 'menu' and key = 'biblioteca';
update chrome_label set text = 'Acervo' where locale = 'es' and group_id = 'menu' and key = 'biblioteca';
update chrome_label set text = 'Fonds' where locale = 'fr' and group_id = 'menu' and key = 'biblioteca';
update chrome_label set text = 'Acervo' where group_id = 'chrome' and key = 'library' and locale = 'pt-BR';
update chrome_label set text = 'Collection' where group_id = 'chrome' and key = 'library' and locale = 'en';
update chrome_label set text = 'Acervo' where group_id = 'chrome' and key = 'library' and locale = 'es';
update chrome_label set text = 'Fonds' where group_id = 'chrome' and key = 'library' and locale = 'fr';
