-- Resumo de vacinas já gravado na biblioteca. Não copia o calendário SBIm.

insert into source_tool (slug, kind, title, lead, published) values
  ('calculadoravacina', 'calculadora', 'Vacinas da criança', 'Resumo por idade da biblioteca local. Não é o calendário SBIm.', false)
on conflict (slug) do nothing;

insert into screen_dest (id, kind, place_id, tool_slug, hash, page_to, model_id) values
  ('tool:calculadoravacina', 'tool', null, 'calculadoravacina', '', '', '')
on conflict (id) do nothing;

update section_link
set dest_kind = 'tool', dest_slug = 'calculadoravacina', dest_id = 'tool:calculadoravacina', live = true
where slug = 'calculadoras' and item_id = 'vacinas-da-crianca';

update catalog_item
set slug = 'calculadoravacina', dest_id = 'tool:calculadoravacina'
where list_id = 'calculadoras' and position = 11 and slug is null;
