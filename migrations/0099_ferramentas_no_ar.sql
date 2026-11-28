-- Marca como no ar cada ferramenta do catálogo. Não cria cálculo para card sem ferramenta.
update section_link set dest_kind = 'tool', dest_slug = 'aldrete', dest_id = 'tool:aldrete', live = true where slug = 'escalas' and item_id = 'aldrete-e-kroulik';
update section_link set dest_kind = 'tool', dest_slug = 'asa', dest_id = 'tool:asa', live = true where slug = 'escalas' and item_id = 'asa';
update section_link set dest_kind = 'tool', dest_slug = 'barthel', dest_id = 'tool:barthel', live = true where slug = 'escalas' and item_id = 'barthel';
update section_link set dest_kind = 'tool', dest_slug = 'bishop', dest_id = 'tool:bishop', live = true where slug = 'escalas' and item_id = 'bishop';
update section_link set dest_kind = 'tool', dest_slug = 'fugulin', dest_id = 'tool:fugulin', live = true where slug = 'escalas' and item_id = 'fugulin';
update section_link set dest_kind = 'tool', dest_slug = 'glasgow', dest_id = 'tool:glasgow', live = true where slug = 'escalas' and item_id = 'glasgow';
update section_link set dest_kind = 'tool', dest_slug = 'norton', dest_id = 'tool:norton', live = true where slug = 'escalas' and item_id = 'norton';
update section_link set dest_kind = 'tool', dest_slug = 'ramsay', dest_id = 'tool:ramsay', live = true where slug = 'escalas' and item_id = 'ramsay';
update section_link set dest_kind = 'tool', dest_slug = 'dimensionamento', dest_id = 'tool:dimensionamento', live = true where slug = 'calculadoras' and item_id = 'dimensionamento-unidade-de-internacao';
update section_link set dest_kind = 'tool', dest_slug = 'exames-laboratoriais', dest_id = 'tool:exames-laboratoriais', live = true where slug = 'calculadoras' and item_id = 'exames-laboratoriais';
update section_link set dest_kind = 'tool', dest_slug = 'gasometria', dest_id = 'tool:gasometria', live = true where slug = 'calculadoras' and item_id = 'gasometria-arterial';
update section_link set dest_kind = 'tool', dest_slug = 'gestacional', dest_id = 'tool:gestacional', live = true where slug = 'calculadoras' and item_id = 'idade-gestacional-e-dpp';
update section_link set dest_kind = 'tool', dest_slug = 'insulina', dest_id = 'tool:insulina', live = true where slug = 'calculadoras' and item_id = 'calculo-de-insulina';
insert into section_link (slug, block_position, position, item_id, title, text, dest_kind, dest_slug, dest_hash, dest_to, dest_model, live, dest_id) values
  ('escalas', 1, 15, 'escalanumerica', 'Escala numérica de dor', '0 é ausência de dor e 10 a pior dor concebível.', 'tool', 'escalanumerica', null, null, null, true, 'tool:escalanumerica'),
  ('escalas', 1, 16, 'gosnell', 'ESCALA DE GOSNELL — RISCO DE LESÃO POR PRESSÃO', 'Avaliação estruturada do risco de lesão por pressão em cinco domínios funcionais', 'tool', 'gosnell', null, null, null, true, 'tool:gosnell'),
  ('escalas', 1, 17, 'waterlow', 'ESCALA DE WATERLOW', 'Avaliação multifatorial do risco de lesão por pressão — piloto pt-BR', 'tool', 'waterlow', null, null, null, true, 'tool:waterlow'),
  ('escalas', 1, 18, 'berg', 'ESCALA DE EQUILÍBRIO DE BERG (BBS)', 'Avaliação funcional do equilíbrio estático e dinâmico', 'tool', 'berg', null, null, null, true, 'tool:berg'),
  ('escalas', 1, 19, 'downton', 'DOWNTON — ÍNDICE DE RISCO DE QUEDAS', 'Índice de Downton completo: quedas prévias, cinco categorias de medicamentos, três déficits sensoriais, cognição e marcha', 'tool', 'downton', null, null, null, true, 'tool:downton'),
  ('escalas', 1, 20, 'hendrich', 'HENDRICH II — RISCO DE QUEDA', 'Modelo de oito fatores, incluindo o teste de levantar e andar', 'tool', 'hendrich', null, null, null, true, 'tool:hendrich'),
  ('escalas', 1, 21, 'humpty', 'ESCALA HUMPTY DUMPTY', 'Avaliação estruturada de fatores de risco de queda em pediatria', 'tool', 'humpty', null, null, null, true, 'tool:humpty'),
  ('escalas', 1, 22, 'tinetti', 'ESCALA DE TINETTI — POMA', 'Avaliação funcional do equilíbrio (0–16) e da marcha (0–12)', 'tool', 'tinetti', null, null, null, true, 'tool:tinetti'),
  ('escalas', 1, 23, 'cam', 'CAM-ICU — AVALIAÇÃO DE DELIRIUM', 'Método de Avaliação da Confusão para UTI · rastreio em adultos', 'tool', 'cam', null, null, null, true, 'tool:cam'),
  ('escalas', 1, 24, 'cincinnati', 'ESCALA DE CINCINNATI (CPSS)', 'Triagem rápida de sinais sugestivos de acidente vascular cerebral (AVC)', 'tool', 'cincinnati', null, null, null, true, 'tool:cincinnati'),
  ('escalas', 1, 25, 'fast', 'ESCALA F.A.S.T. — SINAIS DE AVC', 'Triagem de face, braços e fala; o T representa tempo para acionar atendimento, não é pontuação', 'tool', 'fast', null, null, null, true, 'tool:fast'),
  ('escalas', 1, 26, 'four', 'ESCALA FOUR', 'Full Outline of UnResponsiveness — avaliação neurológica de quatro componentes', 'tool', 'four', null, null, null, true, 'tool:four'),
  ('escalas', 1, 27, 'nihss', 'NIH STROKE SCALE (NIHSS)', 'Avaliação estruturada dos déficits neurológicos no acidente vascular cerebral', 'tool', 'nihss', null, null, null, true, 'tool:nihss'),
  ('escalas', 1, 28, 'rancholosamigos', 'RANCHO LOS AMIGOS — OITO NÍVEIS', 'Avaliação ordinal do funcionamento cognitivo após lesão cerebral — versão histórica', 'tool', 'rancholosamigos', null, null, null, true, 'tool:rancholosamigos'),
  ('escalas', 1, 29, 'capurro', 'MÉTODO DE CAPURRO — SOMÁTICO', 'Estimativa pós-natal da idade gestacional por cinco sinais físicos', 'tool', 'capurro', null, null, null, true, 'tool:capurro'),
  ('escalas', 1, 30, 'nips', 'ESCALA NIPS — DOR NEONATAL', 'Neonatal Infant Pain Scale: sinais comportamentais e respiratórios observados', 'tool', 'nips', null, null, null, true, 'tool:nips'),
  ('escalas', 1, 31, 'silverman', 'BOLETIM DE SILVERMAN-ANDERSEN', 'Avaliação observacional do esforço respiratório no recém-nascido', 'tool', 'silverman', null, null, null, true, 'tool:silverman'),
  ('escalas', 1, 32, 'richmond', 'ESCALA DE AGITAÇÃO E SEDAÇÃO DE RICHMOND (RASS)', 'Avaliação observacional do nível de agitação e sedação em cuidados intensivos', 'tool', 'richmond', null, null, null, true, 'tool:richmond'),
  ('escalas', 1, 33, 'curb-65', 'ESCORE CURB-65', 'Avaliação de risco em adultos com pneumonia adquirida na comunidade, no ambiente hospitalar', 'tool', 'curb-65', null, null, null, true, 'tool:curb-65'),
  ('escalas', 1, 34, 'qsofa', 'ESCORE qSOFA', 'Quick Sequential Organ Failure Assessment — identificação de risco em adultos com suspeita de infecção', 'tool', 'qsofa', null, null, null, true, 'tool:qsofa'),
  ('escalas', 1, 35, 'sofa', 'SOFA CLÁSSICO — SOFA-1', 'Avaliação sequencial da disfunção de seis sistemas orgânicos (versão clássica)', 'tool', 'sofa', null, null, null, true, 'tool:sofa'),
  ('escalas', 1, 36, 'bps', 'ESCALA COMPORTAMENTAL DE DOR (BPS)', 'Observação de dor em adultos não comunicativos sob ventilação mecânica invasiva', 'tool', 'bps', null, null, null, true, 'tool:bps'),
  ('escalas', 1, 37, 'cries', 'ESCALA CRIES — DOR NEONATAL PÓS-OPERATÓRIA', 'Cinco indicadores fisiológicos e comportamentais de dor, 0 a 2 pontos cada', 'tool', 'cries', null, null, null, true, 'tool:cries'),
  ('escalas', 1, 38, 'flacc', 'ESCALA FLACC', 'Observação de comportamentos associados à dor em pacientes pediátricos que não conseguem expressá-la verbalmente', 'tool', 'flacc', null, null, null, true, 'tool:flacc'),
  ('escalas', 1, 39, 'lanss', 'LANSS — SINTOMAS E SINAIS DE DOR NEUROPÁTICA', 'Leeds Assessment of Neuropathic Symptoms and Signs · versão clínica brasileira', 'tool', 'lanss', null, null, null, true, 'tool:lanss'),
  ('escalas', 1, 40, 'painad', 'ESCALA PAINAD-BRASIL', 'Avaliação observacional de comportamentos de dor em pessoas com demência avançada', 'tool', 'painad', null, null, null, true, 'tool:painad'),
  ('escalas', 1, 41, 'katz', 'ÍNDICE DE KATZ — ABVD', 'Avaliação de independência em seis atividades básicas da vida diária', 'tool', 'katz', null, null, null, true, 'tool:katz'),
  ('escalas', 1, 42, 'lachs', 'LACHS — RASTREIO FUNCIONAL DO IDOSO', 'Checklist adaptado · 11 áreas funcionais · sem estratificação de risco validada', 'tool', 'lachs', null, null, null, true, 'tool:lachs'),
  ('escalas', 1, 43, 'lawton', 'LAWTON–BRODY — ATIVIDADES INSTRUMENTAIS', 'Avaliação de independência em oito atividades instrumentais de vida diária (AIVD)', 'tool', 'lawton', null, null, null, true, 'tool:lawton'),
  ('escalas', 1, 44, 'classificacao_wifi', 'CLASSIFICAÇÃO WIfI — WOUND / ISCHEMIA / FOOT INFECTION', 'Três graduações independentes para o membro inferior ameaçado', 'tool', 'classificacao_wifi', null, null, null, true, 'tool:classificacao_wifi'),
  ('escalas', 1, 45, 'sistema_sinbad', 'SISTEMA SINBAD — ÚLCERA NO PÉ DIABÉTICO', 'Caracterização padronizada de localização, perfusão, sensibilidade, infecção, área e profundidade', 'tool', 'sistema_sinbad', null, null, null, true, 'tool:sistema_sinbad'),
  ('escalas', 1, 46, 'hamilton', 'ESCALA HAMILTON DE ANSIEDADE — HAM-A', 'Avaliação clínica de gravidade de sintomas de ansiedade: 14 domínios, 0 a 4 por domínio', 'tool', 'hamilton', null, null, null, true, 'tool:hamilton'),
  ('escalas', 1, 47, 'gds', 'ESCALA DE DEPRESSÃO GERIÁTRICA — GDS-15', 'Versão curta de 15 perguntas para rastreio de sintomas depressivos em pessoas idosas', 'tool', 'gds', null, null, null, true, 'tool:gds'),
  ('escalas', 1, 48, 'elpo', 'ELPO — LESÃO POR POSICIONAMENTO CIRÚRGICO', 'Versão 2 · sete domínios · avaliação perioperatória de adultos', 'tool', 'elpo', null, null, null, true, 'tool:elpo')
on conflict (slug, block_position, position) do nothing;
