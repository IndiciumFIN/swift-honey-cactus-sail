-- Contas do menu que ainda não abriam. Sem faixa. A capa nasce fechada; a prévia é que publica.

insert into source_tool (slug, kind, title, lead, published) values
  ('balancohidrico', 'calculadora', 'Balanço hídrico', 'Diferença entre entradas e saídas, em mL.', false),
  ('dimensionamento-cofen', 'calculadora', 'Dimensionamento de todos os setores', 'Mesma conta do Parecer Normativo COFEN 1/2024.', false),
  ('medicamentos', 'calculadora', 'Cálculo de medicamentos', 'Volume pela regra de três da apresentação.', false),
  ('pressao-arterial-media', 'calculadora', 'Pressão arterial média', 'PAM a partir da sistólica e da diastólica.', false),
  ('superficie-corporal', 'calculadora', 'Superfície corporal', 'Estimativa de Mosteller.', false),
  ('parkland', 'calculadora', 'Parkland', '4 mL por kg por percentagem queimada.', false),
  ('debito-cardiaco', 'calculadora', 'Débito cardíaco', 'Frequência vezes volume sistólico.', false)
on conflict (slug) do nothing;

insert into screen_dest (id, kind, place_id, tool_slug, hash, page_to, model_id) values
  ('tool:balancohidrico', 'tool', null, 'balancohidrico', '', '', ''),
  ('tool:dimensionamento-cofen', 'tool', null, 'dimensionamento-cofen', '', '', ''),
  ('tool:medicamentos', 'tool', null, 'medicamentos', '', '', ''),
  ('tool:pressao-arterial-media', 'tool', null, 'pressao-arterial-media', '', '', ''),
  ('tool:superficie-corporal', 'tool', null, 'superficie-corporal', '', '', ''),
  ('tool:parkland', 'tool', null, 'parkland', '', '', ''),
  ('tool:debito-cardiaco', 'tool', null, 'debito-cardiaco', '', '', '')
on conflict (id) do nothing;

update section_link set dest_kind = 'tool', dest_slug = 'balancohidrico', dest_id = 'tool:balancohidrico', live = true where slug = 'calculadoras' and item_id = 'calcule-o-balanco-hidrico';
update section_link set dest_kind = 'tool', dest_slug = 'dimensionamento-cofen', dest_id = 'tool:dimensionamento-cofen', live = true where slug = 'calculadoras' and item_id = 'dimensionamento-todos-os-setores';
update section_link set dest_kind = 'tool', dest_slug = 'medicamentos', dest_id = 'tool:medicamentos', live = true where slug = 'calculadoras' and item_id = 'calculo-de-medicamentos';
update section_link set dest_kind = 'tool', dest_slug = 'pressao-arterial-media', dest_id = 'tool:pressao-arterial-media', live = true where slug = 'calculadoras' and item_id = 'pressao-arterial-media';
update section_link set dest_kind = 'tool', dest_slug = 'superficie-corporal', dest_id = 'tool:superficie-corporal', live = true where slug = 'calculadoras' and item_id = 'superficie-corporal';
update section_link set dest_kind = 'tool', dest_slug = 'parkland', dest_id = 'tool:parkland', live = true where slug = 'calculadoras' and item_id = 'parkland';
update section_link set dest_kind = 'tool', dest_slug = 'debito-cardiaco', dest_id = 'tool:debito-cardiaco', live = true where slug = 'calculadoras' and item_id = 'debito-cardiaco';
update section_link set dest_kind = 'page', dest_slug = null, dest_to = '/doencas-compulsorias', dest_id = 'page:/doencas-compulsorias', live = true where slug = 'calculadoras' and item_id = 'notificacao-compulsoria';

update catalog_item set slug = 'balancohidrico', dest_id = 'tool:balancohidrico' where list_id = 'calculadoras' and position = 1 and slug is null;
update catalog_item set slug = 'dimensionamento-cofen', dest_id = 'tool:dimensionamento-cofen' where list_id = 'calculadoras' and position = 3 and slug is null;
update catalog_item set slug = 'medicamentos', dest_id = 'tool:medicamentos' where list_id = 'calculadoras' and position = 10 and slug is null;
update catalog_item set slug = 'pressao-arterial-media', dest_id = 'tool:pressao-arterial-media' where list_id = 'calculadoras' and position = 13 and slug is null;
update catalog_item set slug = 'superficie-corporal', dest_id = 'tool:superficie-corporal' where list_id = 'calculadoras' and position = 14 and slug is null;
update catalog_item set slug = 'parkland', dest_id = 'tool:parkland' where list_id = 'calculadoras' and position = 15 and slug is null;
update catalog_item set slug = 'debito-cardiaco', dest_id = 'tool:debito-cardiaco' where list_id = 'calculadoras' and position = 16 and slug is null;
