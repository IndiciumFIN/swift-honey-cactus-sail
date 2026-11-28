/** Generated from isolated root migration catalog and schema_entity; do not hand edit.
 * Source commit 144e4b384e36071ff0722e8b1c3402d2c02ea6d3; CI 46148450262 job 140989520395.
 * Historical source projection SHA-256 916a634cdcc380b732360c914f7bb7b389acd0dd833e1d4341c428297e04d1b4. Documentary, not an authority resolver.
 * Forward .38.6e: kernel_policy_challenge.links follows migration 0158; test verifies historical pin plus exact delta.
 */
export const catalogProjection = [
  {
    "entity": "access_grant",
    "key": "user_id",
    "layerId": "acesso",
    "stores": "Papel concedido a uma sessão. Sem linha, a decisão nega.",
    "links": "user_id → user.id"
  },
  {
    "entity": "activity_event",
    "key": "id",
    "layerId": "processo",
    "stores": "Rastro das decisões e das leituras. Só recebe linha nova.",
    "links": "decision_id → policy_decision.id"
  },
  {
    "entity": "agent",
    "key": "id",
    "layerId": "processo",
    "stores": "Agente. Sem escrita e sem publicação.",
    "links": ""
  },
  {
    "entity": "agent_rule",
    "key": "agent_id + position",
    "layerId": "processo",
    "stores": "Limite do agente.",
    "links": "agent_id → agent.id"
  },
  {
    "entity": "ai_control",
    "key": "id",
    "layerId": "processo",
    "stores": "Controle de IA em rascunho até aprovação humana.",
    "links": "principle_id → ai_principle.id"
  },
  {
    "entity": "ai_principle",
    "key": "id",
    "layerId": "processo",
    "stores": "Função de governo do uso de agente.",
    "links": ""
  },
  {
    "entity": "career_application_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Candidatura acompanhada. Não publica vaga.",
    "links": ""
  },
  {
    "entity": "career_atomic_fact_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Fato atômico candidato. Não admite.",
    "links": ""
  },
  {
    "entity": "career_authority_binding_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Ligação da fonte a um campo. Não admite.",
    "links": ""
  },
  {
    "entity": "career_capability_governance_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Exigências de governança de uma capacidade. Não cria política.",
    "links": ""
  },
  {
    "entity": "career_claim_candidate",
    "key": "canonical_id",
    "layerId": "candidato",
    "stores": "Afirmação candidata. Não publica.",
    "links": ""
  },
  {
    "entity": "career_content_claim_binding_candidate",
    "key": "document_id + block_id + claim_id",
    "layerId": "candidato",
    "stores": "Ligação entre bloco e afirmação. Não publica.",
    "links": ""
  },
  {
    "entity": "career_credential_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Credencial candidata. Não valida documento.",
    "links": ""
  },
  {
    "entity": "career_document_template_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Modelo de documento profissional. Não publica.",
    "links": ""
  },
  {
    "entity": "career_editorial_block_candidate",
    "key": "document_id + block_id",
    "layerId": "candidato",
    "stores": "Bloco do documento editorial. Não publica.",
    "links": ""
  },
  {
    "entity": "career_editorial_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Peça editorial de carreira. Não publica.",
    "links": ""
  },
  {
    "entity": "career_editorial_document_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Documento editorial candidato. Não publica.",
    "links": ""
  },
  {
    "entity": "career_evidence_bundle_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Pacote que liga afirmação, fonte e fato. Não admite.",
    "links": ""
  },
  {
    "entity": "career_ingestion_run_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Passagem de entrada. Não publica.",
    "links": ""
  },
  {
    "entity": "career_interview_scenario_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Cenário de entrevista. Não admite.",
    "links": ""
  },
  {
    "entity": "career_jurisdiction_requirement_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Requisito por jurisdição. Não copia norma.",
    "links": ""
  },
  {
    "entity": "career_learning_resource_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Recurso de aprendizagem vindo de fonte. Não publica.",
    "links": ""
  },
  {
    "entity": "career_learning_resource_type_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Tipo de recurso de aprendizagem. Não admite.",
    "links": ""
  },
  {
    "entity": "career_market_observation_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Observação de mercado. Não é dado clínico.",
    "links": ""
  },
  {
    "entity": "career_market_signal_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Sinal de mercado. Não é dado clínico.",
    "links": ""
  },
  {
    "entity": "career_milestone_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Marco informado pelo participante. Não admite.",
    "links": ""
  },
  {
    "entity": "career_module_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Módulo da projeção. Não admite.",
    "links": ""
  },
  {
    "entity": "career_network_capability_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Capacidade de rede. Não liga conta.",
    "links": ""
  },
  {
    "entity": "career_opportunity_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Oportunidade vinda de fonte. Não publica.",
    "links": ""
  },
  {
    "entity": "career_opportunity_type_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Tipo de oportunidade. Não admite.",
    "links": ""
  },
  {
    "entity": "career_path_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Trilha de carreira candidata. Não admite.",
    "links": ""
  },
  {
    "entity": "career_path_step_candidate",
    "key": "path_id + step_order",
    "layerId": "candidato",
    "stores": "Etapa de uma trilha. Não admite.",
    "links": ""
  },
  {
    "entity": "career_profile_candidate",
    "key": "participant_key",
    "layerId": "candidato",
    "stores": "Perfil do participante. Não identifica paciente.",
    "links": ""
  },
  {
    "entity": "career_profile_credential_candidate",
    "key": "participant_key + credential_id",
    "layerId": "candidato",
    "stores": "Credencial no perfil. Não confirma o documento.",
    "links": ""
  },
  {
    "entity": "career_profile_skill_candidate",
    "key": "participant_key + skill_id",
    "layerId": "candidato",
    "stores": "Nível de skill informado no perfil. Não admite.",
    "links": ""
  },
  {
    "entity": "career_projection_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Projeção de carreira ou juventude. Não admite.",
    "links": ""
  },
  {
    "entity": "career_projection_contract_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Contrato da projeção e seus portões. Não admite.",
    "links": ""
  },
  {
    "entity": "career_projection_item_candidate",
    "key": "projection_id + module_id",
    "layerId": "candidato",
    "stores": "Módulo colocado numa projeção. Não admite.",
    "links": ""
  },
  {
    "entity": "career_publication_candidate",
    "key": "canonical_id",
    "layerId": "candidato",
    "stores": "Publicação candidata. Não publica o site.",
    "links": ""
  },
  {
    "entity": "career_reflection_question_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Pergunta de reflexão. Não é teste clínico.",
    "links": ""
  },
  {
    "entity": "career_release_gate_candidate",
    "key": "canonical_id",
    "layerId": "candidato",
    "stores": "Portão de liberação candidato. Não implanta.",
    "links": ""
  },
  {
    "entity": "career_review_item_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Item de revisão humana. Não admite ordem.",
    "links": ""
  },
  {
    "entity": "career_role_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Papel profissional candidato. Não admite.",
    "links": ""
  },
  {
    "entity": "career_role_skill_candidate",
    "key": "role_id + skill_id",
    "layerId": "candidato",
    "stores": "Skill exigida por um papel. Não admite.",
    "links": ""
  },
  {
    "entity": "career_skill_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Skill candidata. Não admite.",
    "links": ""
  },
  {
    "entity": "career_source_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Fonte candidata de carreira. Não cria norma.",
    "links": ""
  },
  {
    "entity": "career_source_fragment_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Fragmento localizado na fonte. Não copia cláusula.",
    "links": ""
  },
  {
    "entity": "career_worklife_capability_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Capacidade de vida profissional. Não admite.",
    "links": ""
  },
  {
    "entity": "career_youth_activity_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Atividade para o público jovem. Não admite.",
    "links": ""
  },
  {
    "entity": "cmd_command",
    "key": "id",
    "layerId": "processo",
    "stores": "Comando enviado.",
    "links": ""
  },
  {
    "entity": "cmd_event",
    "key": "id",
    "layerId": "processo",
    "stores": "Evento de uma execução.",
    "links": "run_id → cmd_run.id"
  },
  {
    "entity": "cmd_run",
    "key": "id",
    "layerId": "processo",
    "stores": "Tentativa de um comando.",
    "links": "command_id → cmd_command.id"
  },
  {
    "entity": "color_token",
    "key": "name",
    "layerId": "conteudo",
    "stores": "Cor nomeada.",
    "links": ""
  },
  {
    "entity": "content_atom",
    "key": "id",
    "layerId": "conteudo",
    "stores": "Trecho extraído. Nasce candidato. Normativo aponta para o identificador e editorial aponta para o modelo.",
    "links": "slug → content_object.slug; fundamento_id → fundamento.id; template_id + line_position → editorial_line"
  },
  {
    "entity": "crawl_rule",
    "key": "position",
    "layerId": "conteudo",
    "stores": "Linha do robots.",
    "links": ""
  },
  {
    "entity": "editorial_line",
    "key": "template_id + position",
    "layerId": "conteudo",
    "stores": "Trecho do modelo.",
    "links": "template_id → editorial_template.id"
  },
  {
    "entity": "exam_intake",
    "key": "id",
    "layerId": "conteudo",
    "stores": "Prova candidata. Nao e o treino publicado.",
    "links": ""
  },
  {
    "entity": "exam_key_intake",
    "key": "question_id",
    "layerId": "conteudo",
    "stores": "Letra dada como certa. Nao e answer_index.",
    "links": "question_id → exam_question_intake.id"
  },
  {
    "entity": "exam_option_intake",
    "key": "question_id + letter_norm",
    "layerId": "conteudo",
    "stores": "Uma letra de uma questao candidata.",
    "links": "question_id → exam_question_intake.id"
  },
  {
    "entity": "exam_question_intake",
    "key": "id",
    "layerId": "conteudo",
    "stores": "Questao de uma prova candidata. Nao e study_item.",
    "links": "exam_id → exam_intake.id"
  },
  {
    "entity": "file_binding",
    "key": "path",
    "layerId": "processo",
    "stores": "Amarração de arquivo, objeto ou token. Arquivo não nasce canônico.",
    "links": "alvo aponta para o lugar; não é chave estrangeira quando o alvo é uma pasta"
  },
  {
    "entity": "fundamento_pack",
    "key": "id",
    "layerId": "processo",
    "stores": "Pacote de metadado. Não é o texto da norma.",
    "links": ""
  },
  {
    "entity": "inst_child",
    "key": "path + position",
    "layerId": "conteudo",
    "stores": "Filha dessa página.",
    "links": "path → inst_page.path"
  },
  {
    "entity": "kernel_atom",
    "key": "id",
    "layerId": "processo",
    "stores": "Afirmação candidata do kernel.",
    "links": ""
  },
  {
    "entity": "kernel_claim",
    "key": "id",
    "layerId": "processo",
    "stores": "Desdobramento de um átomo.",
    "links": "atom_id → kernel_atom.id"
  },
  {
    "entity": "kernel_evidence",
    "key": "id",
    "layerId": "processo",
    "stores": "Onde a afirmação pode ser conferida.",
    "links": "claim_id → kernel_claim.id"
  },
  {
    "entity": "kernel_order_criterion",
    "key": "order_id + position",
    "layerId": "candidato",
    "stores": "Critério de uma ordem do kernel. A ordem continua sem admissão.",
    "links": ""
  },
  {
    "entity": "kernel_policy_challenge",
    "key": "nonce",
    "layerId": "processo",
    "stores": "Desafio candidato V2, sem autoridade de execução.",
    "links": "order_id → kernel_order.id; key_id → kernel_trusted_key.key_id (FK validada no catálogo candidato; proveniência histórica não verificada)"
  },
  {
    "entity": "kernel_policy_challenge_event",
    "key": "nonce",
    "layerId": "processo",
    "stores": "Evento terminal único, consumo ou revogação.",
    "links": "nonce → kernel_policy_challenge.nonce"
  },
  {
    "entity": "kernel_trusted_key",
    "key": "key_id",
    "layerId": "processo",
    "stores": "Registro de confiança candidato Ed25519. Sem chave privada.",
    "links": ""
  },
  {
    "entity": "library_item",
    "key": "shelf_id + position",
    "layerId": "conteudo",
    "stores": "Item da prateleira.",
    "links": "shelf_id → library_shelf.id"
  },
  {
    "entity": "master_binding",
    "key": "order_id",
    "layerId": "processo",
    "stores": "Ligação do pedido ao fundamento. Não admite e não copia cláusula.",
    "links": "order_id → kernel_order.id; fundamento_id → fundamento.id"
  },
  {
    "entity": "media_alt",
    "key": "path + locale",
    "layerId": "conteudo",
    "stores": "Texto alternativo de uma imagem num idioma.",
    "links": "path → media_asset.path; locale → locale.id"
  },
  {
    "entity": "media_asset",
    "key": "path",
    "layerId": "conteudo",
    "stores": "Arquivo público. O byte fica no disco.",
    "links": ""
  },
  {
    "entity": "metadata_element",
    "key": "entity + name",
    "layerId": "processo",
    "stores": "Coluna descrita, com domínio, especificação e documento interno.",
    "links": "entity + name → schema_column"
  },
  {
    "entity": "normative_asset",
    "key": "id",
    "layerId": "conteudo",
    "stores": "Campo citado pelo metamodelo. Não é página do site.",
    "links": ""
  },
  {
    "entity": "normative_link",
    "key": "id",
    "layerId": "conteudo",
    "stores": "Leitura do arquivo entre a regra e o campo. Não admite o trecho.",
    "links": "rule_id → content_atom.id; asset_id → normative_asset.id"
  },
  {
    "entity": "normative_revocation",
    "key": "id",
    "layerId": "conteudo",
    "stores": "Par de normas em análise. Não torna a norma nova vigente nem altera cálculo.",
    "links": ""
  },
  {
    "entity": "ops_record",
    "key": "id",
    "layerId": "processo",
    "stores": "Registro operacional de um módulo sem tabela própria.",
    "links": ""
  },
  {
    "entity": "participation_consensus_vote_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Voto em um enunciado. Não identifica paciente.",
    "links": ""
  },
  {
    "entity": "participation_contribution_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Contribuição recebida. Não publica.",
    "links": ""
  },
  {
    "entity": "participation_outcome_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Desfecho do processo. Não publica.",
    "links": ""
  },
  {
    "entity": "participation_process_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Processo de participação. Não admite.",
    "links": ""
  },
  {
    "entity": "participation_proposal_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Proposta recebida. Não vira regra.",
    "links": ""
  },
  {
    "entity": "participation_reaction_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Reação a uma proposta. Não admite.",
    "links": ""
  },
  {
    "entity": "participation_statement_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Enunciado do processo. Não é cláusula.",
    "links": ""
  },
  {
    "entity": "phase_note",
    "key": "id",
    "layerId": "processo",
    "stores": "Nota de fase. Não é publicação.",
    "links": ""
  },
  {
    "entity": "policy_decision",
    "key": "id",
    "layerId": "processo",
    "stores": "Decisão registrada. Não é a regra.",
    "links": "package_id → policy_package.id; (package_id, rule_id) → policy_rule (package_id, id)"
  },
  {
    "entity": "policy_package",
    "key": "id",
    "layerId": "processo",
    "stores": "Pacote de regras de acesso.",
    "links": ""
  },
  {
    "entity": "policy_rule",
    "key": "package_id + id",
    "layerId": "processo",
    "stores": "Uma regra allow ou deny.",
    "links": "package_id → policy_package.id"
  },
  {
    "entity": "repo_branch",
    "key": "repo + branch",
    "layerId": "processo",
    "stores": "Branch vista. Não escolhe um commit como ponta válida.",
    "links": "repo → repo_source.repo"
  },
  {
    "entity": "repo_branch_commit",
    "key": "repo + branch + commit",
    "layerId": "processo",
    "stores": "SHA visto nessa branch. Nasce em revisão. min() não é proveniência.",
    "links": "repo + branch → repo_branch"
  },
  {
    "entity": "repo_file",
    "key": "repo + branch + path",
    "layerId": "processo",
    "stores": "Arquivo visto numa branch. O commit fica em repo_branch_commit, não aqui.",
    "links": "repo + branch → repo_branch"
  },
  {
    "entity": "repo_source",
    "key": "repo",
    "layerId": "processo",
    "stores": "Repositório de origem. Vazio também entra.",
    "links": ""
  },
  {
    "entity": "research_instrument_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Instrumento de pesquisa candidato. Não admite.",
    "links": ""
  },
  {
    "entity": "research_project_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Projeto de pesquisa candidato. Não aprova comitê.",
    "links": ""
  },
  {
    "entity": "research_risk_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Risco do projeto de pesquisa. Não é conduta clínica.",
    "links": ""
  },
  {
    "entity": "research_skill_need_candidate",
    "key": "id",
    "layerId": "candidato",
    "stores": "Skill pedida pelo projeto. Não admite.",
    "links": ""
  },
  {
    "entity": "schema_domain",
    "key": "id",
    "layerId": "processo",
    "stores": "Domínio fechado de um elemento. Não é a cláusula da norma.",
    "links": ""
  },
  {
    "entity": "schema_term",
    "key": "domain + code",
    "layerId": "processo",
    "stores": "Valor fechado de um domínio.",
    "links": ""
  },
  {
    "entity": "section_block",
    "key": "slug + position",
    "layerId": "conteudo",
    "stores": "Bloco da seção.",
    "links": "slug → section_page.slug"
  },
  {
    "entity": "section_link",
    "key": "slug + block_position + position",
    "layerId": "conteudo",
    "stores": "Item do bloco.",
    "links": "section_block"
  },
  {
    "entity": "section_page",
    "key": "slug",
    "layerId": "conteudo",
    "stores": "Página de seção.",
    "links": ""
  },
  {
    "entity": "sitemap_url",
    "key": "position",
    "layerId": "conteudo",
    "stores": "Endereço do mapa.",
    "links": ""
  },
  {
    "entity": "specimen",
    "key": "id",
    "layerId": "conteudo",
    "stores": "Amostra de biblioteca ou norma.",
    "links": ""
  },
  {
    "entity": "specimen_line",
    "key": "specimen_id + module_position + position",
    "layerId": "conteudo",
    "stores": "Trecho do bloco.",
    "links": "specimen_module"
  },
  {
    "entity": "specimen_module",
    "key": "specimen_id + position",
    "layerId": "conteudo",
    "stores": "Bloco da amostra.",
    "links": "specimen_id → specimen.id"
  },
  {
    "entity": "study_choice",
    "key": "item_id + position",
    "layerId": "conteudo",
    "stores": "Uma alternativa de uma questão. A posição 1 muda de questão.",
    "links": "item_id → study_item.id"
  },
  {
    "entity": "study_item",
    "key": "id",
    "layerId": "conteudo",
    "stores": "Questão ou cartão publicado do treino.",
    "links": ""
  },
  {
    "entity": "template_contract",
    "key": "id",
    "layerId": "conteudo",
    "stores": "Contrato de um molde. O endereço não se deduz do nome.",
    "links": ""
  },
  {
    "entity": "template_family",
    "key": "id",
    "layerId": "conteudo",
    "stores": "Família de template.",
    "links": ""
  },
  {
    "entity": "work_order",
    "key": "id",
    "layerId": "processo",
    "stores": "Ordem de trabalho do comando.",
    "links": ""
  }
] as const;
