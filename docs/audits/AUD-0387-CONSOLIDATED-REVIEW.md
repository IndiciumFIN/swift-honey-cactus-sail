# AUD-0387 — Índice consolidado de revisão (candidato, HOLD)

Mesmo repositório, base `ce5fae4edfd1bef0e162cb12d13b0ea24f688952`, main. Fonte de verdade de FIND continua `registers/governance/find-register.v1.json`; este índice referencia IDs originais, não cria FINDs concorrentes. 17 observações anteriores integralmente mapeadas; 64 linhas únicas incluindo 44 referências anteriores e 20 observações locais (não FIND admitido). Nenhuma violação normativa externa demonstrada nesta revisão: cláusula e aplicabilidade pendentes. Severidade/prioridade proposta; não confundir HOLD e correção com FAIL normativo. Nenhuma correção de produto ou admissão.

## Índice e revisão

| ID | Descrição | Camada / domínio | Estado | Prioridade |
|---|---|---|---|---|
| FIND-CTR-010 | Em 27/11/2026 a fonte CFM Parecer 28/2020 foi retirada da cadeia da Aldrete. A página não afirma corte de alta de 8 nem de 9 pontos e não usa conselho de medicina. A soma dos itens permanece. Os 7 HOLDs de validação e o gate de MD continuam. A camada clínica não reabre por esta troca. | 4 / A19, A21, A27 | CORRECTION_REPORTED_RETEST_PENDING | P0 |
| FIND-CTR-011 | canonical, hreflang e o rotulo de idioma sao derivados em src/lib/seo.ts por lista propria, e nao pelo Route Registry. A politica exige UTC-051: rota/canonical vem do Route Registry, nenhum canonical hardcoded em pagina. A fonte nao pode se limitar ao artefato: enquanto o valor nao vem do registro, ele pode divergir sem que nenhum gate veja. | 8 / A44, A42 | RECHECK_REQUIRED | P1 |
| FIND-CTR-012 | O formulario de ferramenta pedia nome, idade, unidade/leito e data do paciente sem qualquer mascara, e o export DOCX escrevia esses valores EM CLARO no arquivo que o profissional baixa e compartilha. A politica v1.1.0 os proibia; a emenda v1.2.0 passa a permite-los como OPCIONAIS, desde que mascarados e sem captura LGPD. A correcao foi aplicada ao formulario, a ficha impressa e ao DOCX. | 9 / A51, A36 | CORRECTION_REPORTED_RETEST_PENDING | P0 |
| FIND-CTR-013 | O contrato CE-CONTRACT-CLINICAL-TOOLS carregava a nota 'cada ferramenta precisa de faixa de escore e referencia verificavel', mas o gate conferia apenas o slug. A nota era documentacao, nao verificacao. O contrato universal reescreveu o item no vocabulario do CKO (source + authority_binding por campo + formula + rule + interpretation + result), e o gate passou a cobrar o que a nota sempre prometeu. | 6 / A31, A40 | CORRECTION_REPORTED_RETEST_PENDING | P1 |
| FIND-TRANS-IFRS-20261024 | O inventário de normas transversais incluiu IFRS S1/S2 sem demonstrar aplicabilidade ao produto público Calculadoras de Enfermagem. Corrigido como NOT_APPLICABLE_JUSTIFIED para esta finalidade; manter histórico do registro, retirar da fila de aquisição. | 3 / A13 | DISPOSITION_RECORDED_RECHECK_IF_SCOPE_CHANGES | P2 |
| FIND-TRANS-ISO-20261024 | 18 conjuntos ISO/ISO-IEC foram materializados como candidatos, com hashes e quatro schemas, mas não representam documentação ISO adquirida, fonte ISO qualificada ou requisitos normativos. Seus 18 authority_binding são deliberadamente HOLD_HUMAN e apontam à política interna CKO-POL-UT-001 §3, não a cláusula ISO. Antes de qualquer promoção, corrigir o mapeamento semântico e qualificar fonte/versão/licença/cláusula mediante evidência. | 3 / A13, A21 | OPEN_HOLD | P0 |
| FIND-TRANS-PUBLIC-20261024 | Os 25 textos públicos foram preservados em HTML original e receberam source CANDIDATE com SHA-256 de origem e evidência estrutural, porém ainda não existem contratos de aplicabilidade aprovados, requisitos normativos por dispositivo, atestação de vigência/anexos nem admissão Kernel. PASS técnico não é publicação. | 3 / A13, A21 | OPEN_HOLD | P0 |
| FIND-TRANS-ARTICLE-INDEX-20261024 | O índice mecânico identificou 1.577 cabeçalhos 'Art.' em 21 atos brasileiros; 16 documentos contêm sinais de anexos e/ou numeração repetida. São indicações de revisão, não comprovação de erro ou requisitos normativos. Não há revisão artigo a artigo, vigência, anexos ou validação de aplicabilidade. | 4 / A23, A24 | OPEN_HOLD | P1 |
| FIND-PMO-COVERAGE-20261031 | 32 pendências têm cobertura por task, mas 31 têm WO UNRECONCILED na origem; 31 WOs de domínio são propostas não admitidas. Revisões PMO main 18 e candidata 20 não eleitas; não há comprovação individual de política, validação ou Kernel. | 3 / A17 | OPEN_RECONCILE | P0 |
| FIND-CKO-IMPORT-ROUTE | A issue de arquitetura documenta falta de rota autenticada de importação governada e prova de PEP/identidade de servidor/OPA/grants PostgreSQL. O contrato de API isolado não prova autorização de execução real. Requer decisão específica de autoridade de runtime. | 9 / A33, A50 | OPEN_RECONCILE | P0 |
| FIND-SPE-RPC-ANSWER-EXPOSURE-20261031 | No arquivo original dos Simulados v1.4.0 (SHA-256 5cf346be3e823b192395ad898a7798b6375b23077714353d2817a8697fe59f47), migrations 0024/0031 concedem EXECUTE a anon/authenticated em api.evaluate_question com correct_option_ids; 0038 concede EXECUTE na evaluate_question_set que chama a rotina. Evidência estática de risco de revelação de gabaritos; versão implantada e efetividade das ACLs não verificadas. | 9 / A49, A50 | OPEN_RECONCILE | P0 |
| FIND-CKO-INPUT-001 | ZIP CKO integral não entregue — Foi anexado apenas o checksum 61f3bc0...; o arquivo CKO_WORKSPACE_FULL_ATOMICO_20261023.zip não está entre os arquivos recebidos. | 4 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P0 |
| FND-COFEN-001 | 674 PDFs anteriores apontam para cartilha eleitoral — O pacote relata que 674 PDFs da captura 10/10 teriam o mesmo SHA e são o banner Cartilha-Eleicoes-Gerais-V4.pdf; arquivos originais de 901 MB não incluídos. | 4 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P0 |
| FIND-CEPKG-001 | Fundamentação da licença aponta inciso legal errado — analysis_support.md §1.1 e WO usam Lei 9.610/98 art. 8º I; textos de atos oficiais estão no art. 8º IV. Conferido em fonte legislativa oficial. | 4 / A20 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P0 |
| FIND-CEPKG-002 | Átomo ementa 564 contém cabeçalho DOU — ATOM-RES564-2017-EMENTA inclui informações de autenticação e material de outras instituições em fragmento DOU; não começa pela ementa oficial. | 4 / A23, A24 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P0 |
| FIND-CEPKG-003 | Átomo/claim 545 truncados — ATOM-RES545-2017-EMENTA contém "Atualiza a norma que dispõe sobre a forma de"; CLM-RES545-2017-SCOPE reproduz essa oração incompleta; fragmento origem tem ementa maior. | 4 / A23, A24 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P0 |
| FIND-CEPKG-004 | Manifesto interno não é autoconsistente — Entrada manifest_ce_records.json: declara bytes=1915 e sha=f77209a0..., mas conteúdo no ZIP tem 2170 bytes e sha=6ba61b70...; as 15 outras entradas conferem. Também estão fora do manifesto ce_generate.py e coren_cofen/evidence/analysis_support.md. | 10 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P0 |
| FIND-CEPKG-005 | Schemas CE candidatos ausentes do ZIP — Os 16 arquivos .schema.json não foram embalados; o gerador depende de caminho absoluto /app/conversations/.../ce_schemas. Não foi possível reproduzir Draft 2020-12. | 6 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P0 |
| FND-COFEN-003 | OCR Res. 545 não revisado — Três fragmentos 545 (páginas 1,2,4) estão HOLD e páginas_total=4; método OCR_REVIEWED embora FND registre sem revisão humana; PAGE_EMPTY_OCR:3. | 4 / A23, A24 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P0 |
| FND-COFEN-002 | Rotas antigas do portal indisponíveis — Pacote relata erro no template de /advices/... e API content vazio; porém páginas oficiais alternativas de Res. 545 e 564 estão acessíveis por URLs de resoluções. | 4 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P1 |
| FND-COFEN-004 | Mapeamento Wayback/CDX parcial — Pacote relata 1.335 URLs no chunk 1/5 e falhas 503/504; nenhuma lista CDX original incluída. | 4 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P1 |
| FIND-CEPKG-006 | Evidências físicas do acervo não incluídas — O ZIP tem 35.554 bytes; referencia PDFs 545 e 564, ZIP 901 MB, índices, logs, CDX e sidecars, mas não contém esses bytes. | 4 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P1 |
| FIND-CEPKG-007 | Linhas de linhagem são apenas piloto parcial — Há 30 edges válidos por IDs para 2 normas e 3 átomos, não para as 674 resoluções alvo; relatório usa expressão "cadeia completa" no escopo piloto. | 4 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P1 |
| FIND-CEPKG-008 | Metadados cronológicos inconsistentes — created_at uniforme 03:45:43-03; acquisitions Wayback 05:30/06:10 e runs iniciados após created_at; tipos de instante não separados. | 10 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P1 |
| FIND-CEPKG-009 | Reconciliação Drive × local não reproduzida — 2 registros dizem IDENTICAL com hashes declarados; os ZIPs de referência e comprovantes de Drive não estão incluídos no pacote. | 10 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P1 |
| FIND-CEPKG-010 | Contratos 16 candidatos × 22 históricos sem diff — README exige reconciliação contra 22 contratos históricos antes de política, validador, WO e admissão; arquivos não estão anexos. | 6 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P1 |
| FIND-CEPKG-011 | Gates de decisão/regras/publicação não admitidos — Schemas decision, executable_rule, publication não emitidos; G11 consumo e G12 homologação pendentes; WO admission_state=NOT_REQUESTED. | 3 / A18 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P0 |
| FIND-CEPKG-012 | Relatório de contagem tem escopo ambíguo — README informa 73/73 registros conformes, manifesto registra records_ok=72; os 13 JSONL de domínio somam 72 e validation_report acrescenta 1. | 10 / A21, A60 | HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED | P1 |
| A27-01 | 12 TS errors from partial resolver return union and implicit-any callbacks; explicit typed contract, no suppression. | 3 / A54 | VERIFIED_IN_CI_SCOPE | P1 |
| A27-02 | 26.1 version doc not included by 0134 file binding migration; add noncanonical binding. | 2 / A12 | VERIFIED_IN_CI_SCOPE | P2 |
| A27-03 | 25 integration fixture repaired in 26 but CI stopped before tests; extend integration with actual member admin/subscriber/revocation. | 3 / A50 | VERIFIED_IN_CI_SCOPE | P1 |
| A27-04 | 7 Squawk rule/file groups: six historical 0102/0103, two int occurrences grouped in 0130; no waiver or historical edits. | 1 / A01 | OPEN_HOLD | P1 |
| A27-05 | WO immutable digest and PMO/Commander/Kernel identity not authoritative; 9 bindings remain HOLD. | 3 / A17 | PARTIAL_HOLD | P1 |
| A27-06 | Actor and approval attestation absent; role references are not authenticated approval. | 3 / A50 | PARTIAL_HOLD | P1 |
| A27-07 | Composition hash not signed archive or OPA context digest; remote cko_orch mapping and multipackage not proven. | 3 / A16 | PARTIAL_HOLD | P1 |
| A27-08 | Validator result/executor declared; JSONB collapses duplicate keys; retention and sensitive payload policy absent. | 3 / A30 | PARTIAL_HOLD | P1 |
| A27-09 | Admin uses shared application client; no independent least-privilege service role; revocation after SELECT not covered. | 3 / A50 | PARTIAL_HOLD | P1 |
| A27-10 | Existing admin browser workflow tests navigation /admin and /oficina-local; not M03 diagnostic or authenticated lookup. | 7 / A41 | PARTIAL_HOLD | P2 |
| A27-11 | Persisted dictionary is read by ModelDesk. Static metamodel.ts omits seven candidate tables and repeats legacy kernel entries. Do not create competing authority. | 2 / A04 | VERIFIED_IN_CI_SCOPE | P2 |
| A27-12 | pgTAP parser recognizes not ok only; does not independently validate TAP plan or zero assertions. | 3 / A54 | VERIFIED_IN_CI_SCOPE | P2 |
| A27-13 | Current view resolves latest manifest only; full history/export absent; static 11 FINDs exclude separate R89 candidate. | 7 / A36 | PARTIAL_HOLD | P2 |
| A28-01 | Catalog job 140968207744 warns SET LOCAL outside transaction for 0130; catalog success does not validate actual timeout enforcement. Remote migrator uses per-file transactions. | 1 / A01 | VERIFIED_IN_CI_SCOPE | P2 |
| A28-02 | assertRemoteMigrationPlanSafe blocks unapplied 0102/0103 only; root candidate migrations can be planned if historical files already recorded. No actual remote inventory or release authorization verified. | 3 / A18 | PARTIAL_HOLD | P1 |
| FIND-EXP-CAP-REF-001 | Binding LibraryEntity aponta CAP-RELATED-CONTENT inexistente na origem candidata PR21; equivalência alternativa não verificada. | 1 / A03, A12 | OPEN_HOLD | P1 |
| OBS-0387-001 | Paridade CKO: 55/56 IMPLEMENTADO, pendências 50–57% e script atual exige 90% e usa regex; métricas não reconciliadas. | 10 / A60, A31 | OPEN_PRELIMINARY | P1 |
| OBS-0387-002 | Contrato exige expression_ast_ref; motor despacha funções pelo slug. Equivalência AST→função não demonstrada; não prova cálculo errado. | 5 / A27, A31, A03 | OPEN_PRELIMINARY | P0 |
| OBS-0387-003 | assertFormulaHasVectors verifica presença da chave no schema, não execução por instância. | 5 / A27, A30 | OPEN_PRELIMINARY | P0 |
| OBS-0387-004 | Fontes clínicas em governance.ts usam HASH_ZERO/PENDING_SNAPSHOT; denominador e consumidores ainda não censados. | 4 / A21, A12 | OPEN_PRELIMINARY | P0 |
| OBS-0387-005 | Verificar se fonte pendente e conteúdo candidato são bloqueados nos caminhos de cálculo, exportação, indexação e publicação; bypass não comprovado. | 3 / A18, A19, A40 | OPEN_PRELIMINARY | P0 |
| OBS-0387-006 | Renderer tem seis cases específicos, default genérico e placeholders; 27 tipos reportados; gate de existência não comprova comportamento. | 6 / A35, A34 | OPEN_PRELIMINARY | P1 |
| OBS-0387-007 | 8 perfis UE-LTS com manifests originalmente ausentes e materialização posterior com HOLD; seis schemas fora do catálogo principal reportados. | 6 / A31, A34 | OPEN_PRELIMINARY | P1 |
| OBS-0387-008 | 27 bibliotecas structurally PASS; revisão clínica e evidência não verificadas conforme pendências; 568 blocos e 325 módulos reportados, 18 matéria-prima. | 4 / A19, A21 | OPEN_PRELIMINARY | P0 |
| OBS-0387-009 | Medicamentos: quatro NULL_IN_SOURCE; monografia vancomicina não equivale a biblioteca homologada. | 4 / A19, A12 | OPEN_PRELIMINARY | P0 |
| OBS-0387-010 | 310 divergências authority_class=CLINICAL reportadas; população e versão do enum a revalidar. | 6 / A31, A05 | OPEN_PRELIMINARY | P1 |
| OBS-0387-011 | Mapeamento CKO versus paleta congelada: N/A justificado no relatório; 9/9 tokens presentes reportados; file_binding canônico cobre oito. | 7 / A38, A12 | OPEN_PRELIMINARY | P1 |
| OBS-0387-012 | browser_pixel_qa=0 e print_preflight=0 reportados; gate G6 HOLD_SCOPED. | 7 / A41, A36 | OPEN_PRELIMINARY | P1 |
| OBS-0387-013 | 12 verdes/0 vermelhos são subconjunto gerador; CI global 4 PASS e Squawk FAIL no commit base. | 10 / A60, A54 | OPEN_PRELIMINARY | P1 |
| OBS-0387-014 | Direitos por objeto e saída não demonstrados; não confundir acesso a fontes com licença. Escopo geral distinto do inciso legal histórico. | 4 / A20, A36 | OPEN_PRELIMINARY | P0 |
| OBS-0387-015 | 952 especificações derivadas, aprovação semântica não verificada; 1255/1255 existência estrutural não prova significado. | 2 / A09, A05 | OPEN_PRELIMINARY | P1 |
| OBS-0387-016 | 7 testes CKO ignorados por evidências ausentes/deferidas; sobreposição com lote de origem a reconciliar. | 10 / A54, A60 | OPEN_PRELIMINARY | P1 |
| OBS-0387-017 | 1 teste R83 não executado, checkouts de branches externos ao escopo main. | 10 / A54, A59 | OPEN_PRELIMINARY | P1 |
| OBS-0387-018 | Ensaios 2000 versões e timeout comprovam comportamento sintético, não capacidade produtiva. | 9 / A47, A53 | OPEN_PRELIMINARY | P1 |
| OBS-0387-019 | Lacuna numérica 0086 no inventário anterior; não indica ausência indevida por si. | 1 / A01 | OPEN_PRELIMINARY | P2 |
| OBS-0387-020 | Quatro fichas sem átomo reportadas, identidade incompleta; distinguir dos casos 545/564 existentes. | 4 / A21, A24 | OPEN_PRELIMINARY | P1 |

## Detalhes e aceite

### FIND-CTR-010

- Critério interno/contratual ou referência original: UTC-001; UTC-002; UTC-051; UTC-072; UTC-097; CKO-POL-R-002; CKO-POL-R-005
- Normativos candidatos: TRV-010; TRV-016. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-CTR-010](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); SCL-001-ALDRETE-universal-validation-v0.3.0 (externa/não localizada; não verificada); audit-evidence/consolidado/resultado.json (externa/não localizada; não verificada); [contracts/entities/tool-sources.v1.json#SRC-CFM-PARECER-28-2020](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/entities/tool-sources.v1.json) (blob 252530e602c3ac9a5998d40dc23029a0c3688aa5); [contracts/entities/tool-bindings.v1.json#AB-ALDRETE-BAND-OK](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/entities/tool-bindings.v1.json) (blob 51c21ecdc0e7572c5bd2a1d0ca62c9fa985146fd).
- Sugestão: Reexecutar a cadeia Aldrete, sem reinserir fonte retirada; resolver HOLDs remanescentes e testar menu/rota/cálculo.
- Reteste/aceite: Prova da fonte substituta, limites corretos e reteste negativo/positivo autorizado.
- Estado: CORRECTION_REPORTED_RETEST_PENDING. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CTR-011

- Critério interno/contratual ou referência original: UTC-051; CKO-POL-R-001
- Normativos candidatos: Google Search Central (orientação); HTML. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-CTR-011](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); [src/lib/seo.ts#languageLinks](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/seo.ts) (blob d879d5e454da71981ab12d7888ed62e15f57607d); [src/lib/contract.ts#publicPaths](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/contract.ts) (blob f059f3d8fd4135b5aa22b65879aba568ab25b9c2); [registers/canonical/route-contracts.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/canonical/route-contracts.v1.json) (blob f0fd2bdc58591dc07c8452b40133b8b943f105c9).
- Sugestão: Reconciliar canonical/hreflang com Route Registry, não duplicar listas.
- Reteste/aceite: Censo de rotas e locales contra UTC-051 e resultado renderizado.
- Estado: RECHECK_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CTR-012

- Critério interno/contratual ou referência original: UTC-016; CKO-POL-R-003; CKO-POL-R-005
- Normativos candidatos: LGPD (aplicabilidade a verificar). Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-CTR-012](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); [src/components/tools/clinical-tool.tsx#saveDoc](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/components/tools/clinical-tool.tsx) (blob 4ef1586d823777eff6e688dfb7990a3673e77cab); [src/components/tools/clinical-sheet.tsx](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/components/tools/clinical-sheet.tsx) (blob 1f674e211f361c6f566bc2c6d9f8fcdac27129df); [src/lib/tools/privacy.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/tools/privacy.ts) (blob 7141a2b4e3f9dcc2679f95f397354399f3d4a3cc); [docs/CKO-POL-UT-001-EMENDA-v1.2.0.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/CKO-POL-UT-001-EMENDA-v1.2.0.md) (blob 894b25c7b83f80cfcd67630adaa802b567341b86).
- Sugestão: Revalidar máscaras, persistência e exportações sem dados pessoais reais.
- Reteste/aceite: Teste de todos os canais e perfis; não reabrir correção sem regressão.
- Estado: CORRECTION_REPORTED_RETEST_PENDING. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CTR-013

- Critério interno/contratual ou referência original: UTC-002; UTC-003; CKO-POL-R-001; CKO-POL-R-002
- Normativos candidatos: TRV-010; TRV-016. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-CTR-013](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); [scripts/check-contract-coverage.mjs](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/scripts/check-contract-coverage.mjs) (blob c2b133013abeb75902bed045bea8c54229e80628); [contracts/entities/clinical-tools.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/entities/clinical-tools.v1.json) (blob 5dc6f042c2f10df8d71c407e40c10a27f33fa10f); [contracts/entities/tool-bindings.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/entities/tool-bindings.v1.json) (blob 51c21ecdc0e7572c5bd2a1d0ca62c9fa985146fd).
- Sugestão: Reexecutar gate por campo e vínculos; ampliar apenas se critério demonstrado.
- Reteste/aceite: Instâncias válidas/inválidas e consumidor rastreado.
- Estado: CORRECTION_REPORTED_RETEST_PENDING. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-TRANS-IFRS-20261024

- Critério interno/contratual ou referência original: CKO-POL-UT-001
- Normativos candidatos: TRV-010; TRV-016. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-TRANS-IFRS-20261024](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); [registers/governance/transversal-standards-candidates.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/transversal-standards-candidates.v1.json) (blob 893972807b6f5f52e696e7bf3fafd1fb70b2ce9d); [docs/governance/TRANSVERSAL-ACQUISITION-STATUS-20261024.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/governance/TRANSVERSAL-ACQUISITION-STATUS-20261024.md) (blob 7a8e94928784aecd638cd2b659d2488ed70aa592); [contracts/cko-schemas/applicability.schema.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-schemas/applicability.schema.json) (blob 0386d4a6b02ea9cc5c27a63f084ead233ca3bd25).
- Sugestão: Preservar decisão N/A IFRS S1/S2 no escopo registrado.
- Reteste/aceite: Confirmar escopo e decisão, sem fila duplicada.
- Estado: DISPOSITION_RECORDED_RECHECK_IF_SCOPE_CHANGES. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-TRANS-ISO-20261024

- Critério interno/contratual ou referência original: CKO-POL-UT-001
- Normativos candidatos: TRV-010; TRV-016. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-TRANS-ISO-20261024](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); [registers/governance/transversal-standards-candidates.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/transversal-standards-candidates.v1.json) (blob 893972807b6f5f52e696e7bf3fafd1fb70b2ce9d); [contracts/cko-schemas/source.schema.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-schemas/source.schema.json) (blob 1347dffaa43f1bed209dd0a325f462b05c794291); [contracts/cko-schemas/authority_binding.schema.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-schemas/authority_binding.schema.json) (blob 5e1dd3e6a84ae79be8a8775cc02197de40838ac2); [contracts/cko-schemas/audit_evidence.schema.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-schemas/audit_evidence.schema.json) (blob a3494d2f6796d576af5b83e438c50f226c38bd55); [agents/normativos-licenciados.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/agents/normativos-licenciados.md) (blob 6f74296f9c5c74fd3a02c55d39253a209ac3b2c1); [registers/governance/transversal-source-instances/materialization-manifest.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/transversal-source-instances/materialization-manifest.json) (blob 7a34d7233168a0f3bed7780704be98513bae9c0e); [scripts/verify-transversal-iso-materialization.py](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/scripts/verify-transversal-iso-materialization.py) (blob 6a0294f6474f978ba71aeee7918c21e4778dbc9a).
- Sugestão: Adquirir texto autorizado, cláusula e aplicabilidade; reconciliar bindings ISO.
- Reteste/aceite: Fonte, direitos, pinpoint e aplicabilidade verificáveis.
- Estado: OPEN_HOLD. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-TRANS-PUBLIC-20261024

- Critério interno/contratual ou referência original: CKO-POL-UT-001
- Normativos candidatos: TRV-010; TRV-016. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-TRANS-PUBLIC-20261024](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); [registers/governance/transversal-source-instances/public/public-materialization-manifest.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/transversal-source-instances/public/public-materialization-manifest.json) (blob df52fe604bffc907323b10204dc69669cba14a5c); [scripts/verify-transversal-public-materialization.py](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/scripts/verify-transversal-public-materialization.py) (blob 8017c80ce2f8ca497cacf42d469b8445bd46ffed).
- Sugestão: Qualificar textos públicos, vigência, anexos e requisitos.
- Reteste/aceite: Censo de requisitos com fonte e decisão de aplicabilidade.
- Estado: OPEN_HOLD. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-TRANS-ARTICLE-INDEX-20261024

- Critério interno/contratual ou referência original: CKO-POL-UT-001
- Normativos candidatos: TRV-010; TRV-016. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-TRANS-ARTICLE-INDEX-20261024](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); [audit-evidence/transversal-acquisition/article-index/20261024/index-manifest.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/audit-evidence/transversal-acquisition/article-index/20261024/index-manifest.json) (blob 6c6dd1bae415471d79279bec7c4686076ff1edcb); [scripts/verify-transversal-public-article-index.py](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/scripts/verify-transversal-public-article-index.py) (blob 0bb182c658b817fa1a01613f9bfda3c7e78a781c); [audit-evidence/transversal-acquisition/snapshots/20261024/manifest.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/audit-evidence/transversal-acquisition/snapshots/20261024/manifest.json) (blob e376e540053551a671735e3a18acea8c212c2599).
- Sugestão: Revisar índices, anexos e numeração; não inferir artigos.
- Reteste/aceite: Reconciliação com originais, inclusive 16 fontes marcadas.
- Estado: OPEN_HOLD. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-PMO-COVERAGE-20261031

- Critério interno/contratual ou referência original: docs/governance/04-work-order-model.md; AGENTS.project.md
- Normativos candidatos: TRV-010; TRV-016. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-PMO-COVERAGE-20261031](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); https://github.com/IndiciumFIN/dev-chatgpt-workspace/issues/25 (externa/não localizada; não verificada); [registers/governance/r78-gap-wo-execution-20261031.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/r78-gap-wo-execution-20261031.v1.json) (blob 82dbc56cc4917cb51a0c4f57bad71c2e1ff93b10); [registers/governance/r79-domain-wo-mapping-20261031.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/r79-domain-wo-mapping-20261031.v1.json) (blob 6617b358f5774ed1a0299a38204dee0129c46e0e); [registers/governance/r80-pending-evidence-chain-20261031.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/r80-pending-evidence-chain-20261031.v1.json) (blob 39780bb39ec3b8f1abab2cb53ff9e64bd42984a3).
- Sugestão: Reconciliar 32 tasks e 31 WOs de origem, versões e autoridade.
- Reteste/aceite: Identidade única, cadeia de política e evidência por WO.
- Estado: OPEN_RECONCILE. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CKO-IMPORT-ROUTE

- Critério interno/contratual ou referência original: docs/governance/04-work-order-model.md; AGENTS.project.md
- Normativos candidatos: TRV-010; TRV-016. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-CKO-IMPORT-ROUTE](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); https://github.com/IndiciumFIN/dev-chatgpt-workspace/issues/2 (externa/não localizada; não verificada); https://github.com/IndiciumFIN/dev-chatgpt-workspace/pull/1 (externa/não localizada; não verificada).
- Sugestão: Avaliar rota importação, PEP, servidor, OPA e ACLs.
- Reteste/aceite: Prova de runtime autorizado e negação de entrada indevida.
- Estado: OPEN_RECONCILE. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-SPE-RPC-ANSWER-EXPOSURE-20261031

- Critério interno/contratual ou referência original: docs/governance/04-work-order-model.md; AGENTS.project.md
- Normativos candidatos: TRV-010; TRV-016. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/find-register.v1.json#FIND-SPE-RPC-ANSWER-EXPOSURE-20261031](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083); [registers/governance/r81-simulados-original-rpc-static-20261031.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/r81-simulados-original-rpc-static-20261031.v1.json) (blob e3bdba083843c8214b490509ed990ea150a06188); https://github.com/IndiciumFIN/dev-chatgpt-workspace/blob/simulados-enfermagem-db-canonico/docs/simulados-enfermagem/W07_FIND_RPC_ANSWER_EXPOSURE_v0.1.0.md (externa/não localizada; não verificada).
- Sugestão: Reconciliar grants/RPC da versão realmente implantada; não expor gabarito.
- Reteste/aceite: Teste negativo de anon/authenticated em ambiente isolado; evidência de ACLs.
- Estado: OPEN_RECONCILE. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CKO-INPUT-001

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CKO-INPUT-001](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Localizar/fornecer o ZIP real por canal autorizado; conferir SHA-256 e estrutura antes de executar o diff.
- Reteste/aceite: SHA-256 do ZIP real = 61f3bc0ae65267c118eba94eb44f380177462e47e25d0eaef9b1a4244a612d91; ZIP sem corrupção.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FND-COFEN-001

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FND-COFEN-001](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Reabrir pacote original não destrutivamente, verificar 674 hashes/tipo/primeiras páginas, bloquear promoção e reconstruir lote a partir de PDFs oficiais.
- Reteste/aceite: 0 cartilhas entre documentos admitidos; 100% de objetos com PDF ou HOLD e hash verificado.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-001

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: Lei 9.610/1998 art. 8º IV — referência reportada pelo lote, não revalidada nesta revisão. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-001](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Corrigir referência, política e vínculos derivados; revisar classificação do conteúdo acessório de terceiros sem promover direitos automaticamente.
- Reteste/aceite: Políticas, claims e campos rights_status coerentes com art. 8º IV e exceções expressas.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-002

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-002](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Localizar ato correto no DOU e no portal oficial; segmentar limites do documento e emitir novo átomo sob nova versão sem apagar original.
- Reteste/aceite: Ementa transcrita corresponde a Res. 564/2017 e é comprovada por locator/página e comparação de texto.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-003

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-003](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Extrair ementa inteira com delimitação e revisão OCR; invalidar o claim derivado até reprocessamento.
- Reteste/aceite: Claim de escopo coincide com ementa oficial, com fonte e range exatos, sem truncamento.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-004

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-004](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Retirar autorreferência do manifesto ou adotar manifesto externo assinado; reemitir hashes verificáveis e integrar teste ao CI.
- Reteste/aceite: 0 divergências para os 18 membros do ZIP, ou exclusões intencionais e justificadas em manifesto externo; sem autorreferência circular.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-005

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-005](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Incluir schemas candidatos imutáveis e suas versões/hashes; executar validador independentemente no executor cloud.
- Reteste/aceite: 72 registros de domínio, mais relatório, revalidados com os mesmos schemas e zero erros; relatórios com hashes.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FND-COFEN-003

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FND-COFEN-003](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Separar método OCR_UNREVIEWED de revisão; revisar 4 páginas, confirmar página 3 e registrar double check independente.
- Reteste/aceite: Texto integral e páginas/itens reconciliados e aprovação humana vinculada antes de VERBATIM.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FND-COFEN-002

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FND-COFEN-002](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Atualizar política de fallback por fonte; testar rota oficial HTML/PDF, DOU e Wayback em ordem documentada.
- Reteste/aceite: Matriz por norma com fontes válidas; ausência de body não é confundida com ausência da norma.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FND-COFEN-004

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FND-COFEN-004](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Retomar coleta idempotente com controle de rate limit, checkpoints, deduplicação e fallback DOU.
- Reteste/aceite: Manifesto de cobertura por norma, URLs originais, snapshots, faltantes e retries reproduzíveis.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-006

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-006](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Disponibilizar fontes/evidências em pacotes separados com inventário; confirmar hashes contra metadados do piloto.
- Reteste/aceite: Readback do arquivo de origem correspondente a cada hash/locator crítico.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-007

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-007](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Declarar escopo coverage pilot 2/674 e abrir reconciliação dos normativos não cobertos.
- Reteste/aceite: Matriz REQUIRED x PRESENT x VALIDATED x PASS por resolução e artefato.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-008

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-008](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Distinguir created_at do registro e observed_at/executed_at da atividade; documentar captura e event time sem retroagir eventos.
- Reteste/aceite: Linhas de eventos ordenáveis, tipos de relógio separados e cronologia auditável.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-009

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-009](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Conferir IDs, revisões e hashes de ambos os locais, registrando URI/arquivo com evidência de leitura.
- Reteste/aceite: Hashes local e Drive confirmados na mesma execução; divergências relatadas.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-010

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-010](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Concluir inventário de 22 contratos, comparar campos, enum, versões e políticas; produzir decisão item a item.
- Reteste/aceite: Crosswalk assinado sem substituir contratos homologados por candidatos.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-011

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-011](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Manter conteúdo e artefatos como CANDIDATE; após correções, formar pacote de evidências, revisar políticas, admitir WO, validar e solicitar aprovação.
- Reteste/aceite: Nenhum conteúdo clínico/normativo publicado sem cadeia de aprovação e revisão de direitos.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-CEPKG-012

- Critério interno/contratual ou referência original: Critério do lote original; verificar contrato/política antes de concluir
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json#FIND-CEPKG-012](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63); [registers/governance/find-register.v1.json#candidate_batches](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/find-register.v1.json) (blob a961ca69b23e7431dac476cd78b433baade09083).
- Sugestão: Separar records_validated, validation_report_count e zip_members; não usar 73/73 como execução independente.
- Reteste/aceite: Indicadores calculados automaticamente e com denominadores definidos.
- Estado: HISTORICAL_CANDIDATE_RECONCILIATION_REQUIRED. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-01

- Critério interno/contratual ou referência original: Aceitação original: CI typecheck and main suite
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-01](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-01](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: Preservar correção e retestar somente regressão ou escopo novo; não recriar FIND.
- Reteste/aceite: CI typecheck and main suite
- Estado: VERIFIED_IN_CI_SCOPE; CI 46141492445; typecheck. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-02

- Critério interno/contratual ou referência original: Aceitação original: file-binding.test.ts and pgTAP
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-02](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-02](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: Preservar correção e retestar somente regressão ou escopo novo; não recriar FIND.
- Reteste/aceite: file-binding.test.ts and pgTAP
- Estado: VERIFIED_IN_CI_SCOPE; CI 46141492445; file-binding. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-03

- Critério interno/contratual ou referência original: Aceitação original: main integration PGlite
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-03](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-03](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: Preservar correção e retestar somente regressão ou escopo novo; não recriar FIND.
- Reteste/aceite: main integration PGlite
- Estado: VERIFIED_IN_CI_SCOPE; CI 46141492445; admin/subscriber/revocation. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-04

- Critério interno/contratual ou referência original: Aceitação original: forward remediation with lock and dependency analysis; separately govern historical baseline
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-04](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-04](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: forward remediation with lock and dependency analysis; separately govern historical baseline
- Reteste/aceite: forward remediation with lock and dependency analysis; separately govern historical baseline
- Estado: OPEN_HOLD; CI 46154542033 FAIL; 7 grupos/8 ocorrências históricas; bigint ensaiado, não promovido. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-05

- Critério interno/contratual ou referência original: Aceitação original: reconcile identity and proof
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-05](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-05](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: reconcile identity and proof
- Reteste/aceite: reconcile identity and proof
- Estado: PARTIAL_HOLD; candidate.31 registry candidato; autoridade real não demonstrada. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-06

- Critério interno/contratual ou referência original: Aceitação original: authenticated approval registry and transactional revalidation
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-06](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-06](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: authenticated approval registry and transactional revalidation
- Reteste/aceite: authenticated approval registry and transactional revalidation
- Estado: PARTIAL_HOLD; candidate.32 aprovação candidata; trusted identity/revogação pendentes. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-07

- Critério interno/contratual ou referência original: Aceitação original: operational bundle attestation and reconciliation
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-07](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-07](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: operational bundle attestation and reconciliation
- Reteste/aceite: operational bundle attestation and reconciliation
- Estado: PARTIAL_HOLD; candidate.33 OPA binding candidato, live authority não verificada. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-08

- Critério interno/contratual ou referência original: Aceitação original: strict decoding, independent execution attestation, retention
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-08](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-08](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: strict decoding, independent execution attestation, retention
- Reteste/aceite: strict decoding, independent execution attestation, retention
- Estado: PARTIAL_HOLD; candidate.34 atestação candidata; retenção e prova operacional pendentes. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-09

- Critério interno/contratual ou referência original: Aceitação original: dedicated reader provisioning and end-to-end access test
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-09](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-09](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: dedicated reader provisioning and end-to-end access test
- Reteste/aceite: dedicated reader provisioning and end-to-end access test
- Estado: PARTIAL_HOLD; candidate.35/.38: 49 grants e acesso local; remoto HOLD. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-10

- Critério interno/contratual ou referência original: Aceitação original: specific M03 desktop/mobile E2E; screenshots and live session validation
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-10](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-10](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: specific M03 desktop/mobile E2E; screenshots and live session validation
- Reteste/aceite: specific M03 desktop/mobile E2E; screenshots and live session validation
- Estado: PARTIAL_HOLD; candidate.38 M03 local PASS; inspeção visual independente/ambientes restantes pendentes. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-11

- Critério interno/contratual ou referência original: Aceitação original: reconcile static projection consumers and structured schema_relation population
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-11](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-11](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: Preservar correção e retestar somente regressão ou escopo novo; não recriar FIND.
- Reteste/aceite: reconcile static projection consumers and structured schema_relation population
- Estado: VERIFIED_IN_CI_SCOPE; candidate.38.6f: 187/187 projeções e FKs; aprovação semântica não verificada. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-12

- Critério interno/contratual ou referência original: Aceitação original: strengthen TAP parsing and negative harness cases
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-12](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-12](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: Preservar correção e retestar somente regressão ou escopo novo; não recriar FIND.
- Reteste/aceite: strengthen TAP parsing and negative harness cases
- Estado: VERIFIED_IN_CI_SCOPE; SQL remediation: parser pgTAP validado em CI. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A27-13

- Critério interno/contratual ou referência original: Aceitação original: history/export and explicit separate candidate view, no invented authority
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A27-13](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A27-13](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: history/export and explicit separate candidate view, no invented authority
- Reteste/aceite: history/export and explicit separate candidate view, no invented authority
- Estado: PARTIAL_HOLD; candidate.37/.38 JSON página corrente; bulk/PDF/Excel/histórico OPA não concluídos. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A28-01

- Critério interno/contratual ou referência original: Aceitação original: Run catalog migrations in transaction-equivalent harness and verify effective timeouts; retain historical migration bytes.
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A28-01](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A28-01](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: Preservar correção e retestar somente regressão ou escopo novo; não recriar FIND.
- Reteste/aceite: Run catalog migrations in transaction-equivalent harness and verify effective timeouts; retain historical migration bytes.
- Estado: VERIFIED_IN_CI_SCOPE; catalog transacional e ensaio lock timeout; produção não verificada. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### A28-02

- Critério interno/contratual ou referência original: Aceitação original: Enforce explicit release admission for candidate migrations and verify applied ledger hashes/privileges; do not run remote migrator while HOLD.
- Normativos candidatos: TRV-010; TRV-013; TRV-018. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-transversal-audit.candidate.v1.json#A28-02](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-transversal-audit.candidate.v1.json) (blob da0047ba968164fc95c20df1cb9a819b33c1fc36); [registers/governance/pmokernel-cycle-closure.candidate.v1.json#A28-02](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-cycle-closure.candidate.v1.json) (blob fde419dac78857940e1bcfac7cb6746d1031d47b); [registers/governance/pmokernel-sql-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-sql-remediation.candidate.v1.json) (blob f7855b6d002fd870c7c598d3d39c6b43b3f8639e); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: Enforce explicit release admission for candidate migrations and verify applied ledger hashes/privileges; do not run remote migrator while HOLD.
- Reteste/aceite: Enforce explicit release admission for candidate migrations and verify applied ledger hashes/privileges; do not run remote migrator while HOLD.
- Estado: PARTIAL_HOLD; remote denial validado; ledger real e admissão positiva não verificadas. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### FIND-EXP-CAP-REF-001

- Critério interno/contratual ou referência original: Contrato de capability binding da origem; aplicabilidade ainda pendente
- Normativos candidatos: TRV-005; TRV-007. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/r89-capability-reference-find.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/r89-capability-reference-find.candidate.v1.json) (blob 99947dab5f4dfefd38c4c2255cc048a08ba5fbd5).
- Sugestão: Provar novo ID, equivalência ou remover binding com justificativa; respeitar WO existente.
- Reteste/aceite: Zero referências órfãs na fonte reconciliada.
- Estado: OPEN_HOLD; Origem externa PR21; não prova defeito na main.. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-001

- Critério interno/contratual ou referência original: Definição IMPLEMENTADO no relatório e limiar no script; conflito entre métricas, sem inferir norma externa.
- Normativos candidatos: TRV-009; TRV-010. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4); [docs/PARIDADE-CKO.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PARIDADE-CKO.md) (blob 208f4d3ea5145f3660033995e16a463d0bf323ca); [scripts/audit-cko-parity.mjs](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/scripts/audit-cko-parity.mjs) (blob 13209c01e7d864d198373ee35665196ddab59b63); [audit/cko-parity.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/audit/cko-parity.v1.json) (blob ac2554f01636798f1c07faf3162cc28108115672).
- Sugestão: Regenerar em commit congelado, comparar denominadores; substituir falso positivo textual por AST/consumo comprovado e schema validation.
- Reteste/aceite: 56 schemas reconciliados; teste de falso positivo, denominadores e campos obrigatórios; resultados reproduzíveis.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-002

- Critério interno/contratual ou referência original: formula.schema.json required.expression_ast_ref (obrigatoriedade de campo, não prova exigência de interpretador genérico).
- Normativos candidatos: TRV-008; TRV-009. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [contracts/cko-schemas/formula.schema.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-schemas/formula.schema.json) (blob fbced85b21d1311ff536711b19a470c8b9627d64); [src/lib/tools/formulas.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/tools/formulas.ts) (blob 9c6f14a5ceeb2a01eb006c8b0c214637c8ec17c7); [src/lib/tools/engine.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/tools/engine.ts) (blob 109a378ca4c6a886d90f8a7f6185b441445503b7).
- Sugestão: Reconciliar fonte, fórmula, AST, versão, unidades e implementação; escolher interpretador ou compilação verificada sem relaxar contrato sem decisão.
- Reteste/aceite: Cada fórmula rastreada; equivalência por vetores e cálculo independente.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-003

- Critério interno/contratual ou referência original: formula.schema.json required.test_vector_refs; cobertura de execução deve ser comprovada por requisito aplicável.
- Normativos candidatos: TRV-009; ISO/IEC/IEEE 29119 (candidata). Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [src/lib/tools/formula-contract.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/tools/formula-contract.ts) (blob dccd534f2a982c5651b76ae8ce61f9685a034338); [contracts/cko-schemas/formula.schema.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-schemas/formula.schema.json) (blob fbced85b21d1311ff536711b19a470c8b9627d64); [src/lib/tools/engine.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/tools/engine.ts) (blob 109a378ca4c6a886d90f8a7f6185b441445503b7).
- Sugestão: Resolver todos vetores por versão e rodar testes positivos, negativos, limites, precisão e unidades.
- Reteste/aceite: Zero refs inválidas e execução por fórmula com evidência; não confundir teste de schema com teste de cálculo.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-004

- Critério interno/contratual ou referência original: source.schema.json integrity; estados HOLD_HUMAN/REVIEW_REQUIRED; avaliar política de admissão.
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [src/lib/tools/governance.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/tools/governance.ts) (blob 432f4e54c30a9c6781d81964ea6f39a8ee2aa5e8); [contracts/cko-schemas/source.schema.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-schemas/source.schema.json) (blob 1347dffaa43f1bed209dd0a325f462b05c794291).
- Sugestão: Adquirir snapshot permitido e hash real por fonte; manter candidatos sem prova em HOLD.
- Reteste/aceite: Censo de fontes e readback de bytes; todos os consumidores rastreados.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-005

- Critério interno/contratual ou referência original: Política CKO e md_gate: validar distinção entre menu, cálculo, publicação e autorização por caminho.
- Normativos candidatos: TRV-016; TRV-013. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [src/lib/tools/clinical-run.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/tools/clinical-run.ts) (blob 1ec362d396d23faa1f283015e1e378b76a7f67de); [src/lib/tools/governance.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/tools/governance.ts) (blob 432f4e54c30a9c6781d81964ea6f39a8ee2aa5e8); [.github/workflows/cko-canonical-pilot.yml](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/.github/workflows/cko-canonical-pilot.yml) (blob e7792e05ebb65a04d8aa0507518a4b0a7d47b3d3); [src/lib/tools/catalog.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/tools/catalog.ts) (blob 67ef61080eb5e89e76ea497694c095552ef34179).
- Sugestão: Construir matriz de estados e testar todas as entradas, incluindo rota direta e APIs, sem promover candidatos.
- Reteste/aceite: Negação conforme requisito em cada caminho, nenhuma execução não autorizada.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-006

- Critério interno/contratual ou referência original: Contrato de tipos de bloco/slot e output, a localizar e reconciliar.
- Normativos candidatos: TRV-009; WCAG 2.2; HTML. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [contracts/cko-editorial/renderer/web/universal_renderer.js](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-editorial/renderer/web/universal_renderer.js) (blob ce5a16f8eadc5676cdbfaa048d9f61fba737a2d2); [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4).
- Sugestão: Censar blocos por perfil e materializar comportamentos específicos conforme contrato; validar placeholders e action bar.
- Reteste/aceite: Testar cada bloco aplicável, dados, estado, escaping, a11y e output; sem placeholders indevidos.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-007

- Critério interno/contratual ou referência original: Contrato editorial e manifestos efetivos por versão; não assumir ausência atual.
- Normativos candidatos: TRV-007; TRV-009. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4); [contracts/cko-editorial/renderer/web/universal_renderer.js](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-editorial/renderer/web/universal_renderer.js) (blob ce5a16f8eadc5676cdbfaa048d9f61fba737a2d2).
- Sugestão: Reconciliar 8 perfis, manifestos, seis schemas e vínculos com catálogo; não duplicar versões.
- Reteste/aceite: Inventário por perfil, resolução de refs e teste do contrato atual.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-008

- Critério interno/contratual ou referência original: Estados review_status/evidence_verification_status e política CKO; fonte clínica por objeto.
- Normativos candidatos: TRV-009; TRV-010. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4); [contracts/cko-bibliotecas/validation/validation.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-bibliotecas/validation/validation.json) (blob 5e38c3a85faf9de666ae6701fd9d2db771045d98).
- Sugestão: Censar objetos, blocos, módulos e fontes; qualificar e revisar segundo autoridade; manter HOLD.
- Reteste/aceite: 27 bibliotecas e objetos reconciliados, estado de cada revisão e evidência; sem publicação indevida.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-009

- Critério interno/contratual ou referência original: validation.json null_bindings e escopo de biblioteca; não preencher fonte ausente por inferência.
- Normativos candidatos: TRV-009; TRV-010. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [contracts/cko-bibliotecas/validation/validation.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-bibliotecas/validation/validation.json) (blob 5e38c3a85faf9de666ae6701fd9d2db771045d98); [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4); [contracts/cko-bibliotecas/bindings/content/vancomicina.content.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-bibliotecas/bindings/content/vancomicina.content.json) (blob 8f515d71c46e87b65475703ee686c963567ca07b).
- Sugestão: Qualificar fontes de cada binding, distinguir scope_only e monografia, manter nulos justificados.
- Reteste/aceite: Quatro vínculos tratados por evidência; nenhum dado inventado.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-010

- Critério interno/contratual ou referência original: Enum do contrato canônico aplicável; não alterar enum para acomodar dado.
- Normativos candidatos: TRV-007; TRV-008. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4); [audit-evidence/ncos-canonical-source-lineage/schema-drift-delta.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/audit-evidence/ncos-canonical-source-lineage/schema-drift-delta.v1.json) (blob b0f1ee32cbb6f7ab6f9ce04feb0a89b0d62606b4).
- Sugestão: Reproduzir diff, mapear cada valor com semântica autorizada ou HOLD.
- Reteste/aceite: 310 ocorrências históricas reconciliadas e censo atual; zero divergência não explicada.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-011

- Critério interno/contratual ou referência original: Decisão de paleta congelada e file_binding; investigar diferença foco/8 canônicos, não sobrescrever tokens.
- Normativos candidatos: DTCG (especificação candidata); WCAG 2.2. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4); [src/styles.css](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/styles.css) (blob fffb4a07217535781f6d8b143fabe86f55e3393d); [src/lib/file-binding.test.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/lib/file-binding.test.ts) (blob f21edc08a6126ceebe23c95a6bc015c27a3937a2); [contracts/cko-tokens/tokens/02-semantic.tokens.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-tokens/tokens/02-semantic.tokens.json) (blob 2d21c125a67b107ecc4931ddf487409e50101b67).
- Sugestão: Reconciliar decisão de aplicabilidade, token de foco, consumidor e contraste; preservar congelamento.
- Reteste/aceite: Tokens por autoridade e uso; evidência visual e semântica, N/A justificável.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-012

- Critério interno/contratual ou referência original: Critérios editoriais G6 e contrato de canal; verificar versão.
- Normativos candidatos: WCAG 2.2; ISO/IEC 25010 (candidata). Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4); [contracts/cko-editorial/renderer/web/universal_renderer.js](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-editorial/renderer/web/universal_renderer.js) (blob ce5a16f8eadc5676cdbfaa048d9f61fba737a2d2).
- Sugestão: Capturar layouts e impressão por perfil, viewport e estado; auditar DOM e acessibilidade.
- Reteste/aceite: Capturas reais, preflight, resultados por canal e perfil, artefatos com hash.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-013

- Critério interno/contratual ou referência original: Escopo explícito do próprio documento; não apresentar subconjunto como CI global.
- Normativos candidatos: TRV-010; TRV-011. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4); [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a); [scripts/generate-pendencias.mjs](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/scripts/generate-pendencias.mjs) (blob feb3117a32eba9868bf9cefb76f2049414383fa7).
- Sugestão: Identificar commit, universo de workflows, gate, status, denominador e data; preservar falhas.
- Reteste/aceite: Relatório reconcilia runs 46154541992/27/99/000/033 e não mascara FAIL/skip.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-014

- Critério interno/contratual ou referência original: source.schema.json rights; critério externo por obra/licença/uso a verificar.
- Normativos candidatos: Lei 9.610/1998; Lei 9.609/1998; licenças específicas. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4); [contracts/cko-schemas/source.schema.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/contracts/cko-schemas/source.schema.json) (blob 1347dffaa43f1bed209dd0a325f462b05c794291); [registers/governance/transversal-standards-candidates.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/transversal-standards-candidates.v1.json) (blob 893972807b6f5f52e696e7bf3fafd1fb70b2ce9d).
- Sugestão: Inventariar direitos de imagens, textos, OCR, código, fontes, traduções e exports; vincular licença e bloqueio.
- Reteste/aceite: Censo por objeto/licença/uso, testes de publicação; sem declaração de infração sem artigo e aplicabilidade.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-015

- Critério interno/contratual ou referência original: Data specification existente; fonte, tipo, unidade e significado por elemento.
- Normativos candidatos: TRV-008; TRV-009. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a); [registers/governance/pmokernel-specification-remediation.candidate.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-specification-remediation.candidate.v1.json) (blob 6a81b48142097a3e74e39e4dee999a510e63da2f).
- Sugestão: Revisar população integral derivada contra fonte, contrato e consumidor.
- Reteste/aceite: 952/952 decisões documentadas sem presumir aprovação.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-016

- Critério interno/contratual ou referência original: Critério do teste original; não simular evidências.
- Normativos candidatos: TRV-010. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a); [registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/imports/cko-coren-cofen-20261023/pending-candidates.v1.json) (blob 296d565a4f86f6fa9cb5d6ddf5eee93e64af3b63).
- Sugestão: Mapear cada skip ao FIND de origem, recuperar bytes autorizados e reexecutar.
- Reteste/aceite: Sete disposições por teste, sem duplicar FIND de origem.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-017

- Critério interno/contratual ou referência original: Contrato do teste R83; escopo de branches e origem.
- Normativos candidatos: TRV-010. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a).
- Sugestão: Reconciliar refs somente leitura autorizada, executar em ambiente isolado.
- Reteste/aceite: Evidência por ref e resultado; sem editar branches.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-018

- Critério interno/contratual ou referência original: Orçamento de performance/RPO/RTO aprovado ainda a identificar.
- Normativos candidatos: ISO/IEC 25010 (candidata). Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-implementation-closure.candidate.38.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-implementation-closure.candidate.38.json) (blob 51e22ca738ebfc9e2a5ab8739b8ecc084c4c775a); [registers/governance/pmokernel-operational-rehearsal.candidate.38.6d.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-operational-rehearsal.candidate.38.6d.json) (blob fdae6986142eeb1da51ed1a18bd86c1b2b2581f3).
- Sugestão: Definir carga representativa autorizada e métricas; testar isoladamente.
- Reteste/aceite: Resultados com população, distribuição, latência, locks e limites; não alegar produção.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-019

- Critério interno/contratual ou referência original: Sequência e ledger conforme política de migrations; nenhum requisito de contiguidade comprovado.
- Normativos candidatos: Git; PostgreSQL. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [registers/governance/pmokernel-integral-audit-plan.candidate.38.7.v2.json](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/registers/governance/pmokernel-integral-audit-plan.candidate.38.7.v2.json) (blob 4d2a79ba42f823da53dc0870214e80202431a96f).
- Sugestão: Verificar histórico, ledger e decisão de numeração; não criar migration artificial.
- Reteste/aceite: Justificativa ou desvio com evidência.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

### OBS-0387-020

- Critério interno/contratual ou referência original: Identidade e fonte autorizada por ficha; sem número/ano inequívoco não extrair.
- Normativos candidatos: TRV-005; TRV-010. Cláusula externa/violação: NÃO DEMONSTRADA; verificar texto, vigência, direitos, aplicabilidade e pinpoint.
- Evidências: [docs/PENDENCIAS.md](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/docs/PENDENCIAS.md) (blob 672421ed871565ff77e853c40535c0ed60cd98b4); [src/core/compliance/norm-card.test.ts](https://github.com/IndiciumFIN/swift-honey-cactus-sail/blob/ce5fae4edfd1bef0e162cb12d13b0ea24f688952/src/core/compliance/norm-card.test.ts) (blob f6e94f5b83fc9e14dcd547886877ce95f2c5965d).
- Sugestão: Identificar atos oficiais sem inferência, ou registrar HOLD justificado.
- Reteste/aceite: Quatro disposições com fonte ou limitação.
- Estado: OPEN_PRELIMINARY. Causa/impacto: verificar; não inferir. WO/admissão e reteste novos pendentes.

## Reconciliação OBS-01 a OBS-17

- OBS-01 → OBS-0387-001
- OBS-02 → OBS-0387-002
- OBS-03 → OBS-0387-003
- OBS-04 → OBS-0387-004
- OBS-05 → OBS-0387-005
- OBS-06 → OBS-0387-006
- OBS-07 → OBS-0387-007
- OBS-08 → OBS-0387-008
- OBS-09 → OBS-0387-009
- OBS-10 → OBS-0387-010
- OBS-11 → OBS-0387-011
- OBS-12 → OBS-0387-012
- OBS-13 → A27-05, A27-06, A27-07, A27-08, A27-09, A28-02
- OBS-14 → OBS-0387-013
- OBS-15 → FIND-TRANS-ISO-20261024, FIND-TRANS-PUBLIC-20261024, FIND-TRANS-ARTICLE-INDEX-20261024, FIND-CEPKG-007
- OBS-16 → OBS-0387-014
- OBS-17 → OBS-0387-005

## Controle de encerramento

- Consolida observações da conversa e registros selecionados; auditoria integral 60 domínios ainda não executada.
- Não há verificação de cláusulas externas nem prova de violação normativa nesta revisão. Não criar FIND formal por inferência.
- Revisão semântica de duplicidade baseada nos registros inspecionados; outros diretórios e históricos ainda requerem censo.
- Prova de caminho/blob não comprova conteúdo semântico; refs externas não reexecutadas.
- Não há correção de produto nesta PR. Não fechar por mero registro.

- Cada desvio deve possuir critério, condição, evidência, correção autorizada e reteste; manter ID original, sem reabrir PASS de escopo sem regressão. Proibir fechamento por merge documental. Não utilizar PR como autorização do Kernel. Registros A27-04/28-02 mantêm BIGINT/ledger remotos em HOLD; validação FK 187/187 anterior preservada. Auditoria completa continua NOT_RUN.

Registro estruturado: [registers/governance/pmokernel-audit-review-index.candidate.38.7.v1.json](../../registers/governance/pmokernel-audit-review-index.candidate.38.7.v1.json).


## Identificação e natureza da atividade (candidata)

Revisão consolidada: `REV-ENG-000001` (legado AUD-0387). Plano de auditoria formal: `AUD-PLN-000001` (legado AUD-PMOKERNEL-038.7), não executado integralmente. Política: [AUD-POL-000001](../governance/AUD-POL-000001-auditoria-interna-voluntaria.md). Os 64 IDs GOV-PT são identidade documental neutra; não constituem 64 achados formais. Os 20 registros locais são observações de revisão; as 44 referências históricas requerem qualificação de origem. A autoridade FIND permanece intacta. Não houve conclusão de deduplicação semântica.

| ID transversal | ID legado | Qualificação |
|---|---|---|
| GOV-PT-000001 | FIND-CTR-010 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000002 | FIND-CTR-011 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000003 | FIND-CTR-012 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000004 | FIND-CTR-013 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000005 | FIND-TRANS-IFRS-20261024 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000006 | FIND-TRANS-ISO-20261024 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000007 | FIND-TRANS-PUBLIC-20261024 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000008 | FIND-TRANS-ARTICLE-INDEX-20261024 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000009 | FIND-PMO-COVERAGE-20261031 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000010 | FIND-CKO-IMPORT-ROUTE | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000011 | FIND-SPE-RPC-ANSWER-EXPOSURE-20261031 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000012 | FIND-CKO-INPUT-001 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000013 | FND-COFEN-001 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000014 | FIND-CEPKG-001 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000015 | FIND-CEPKG-002 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000016 | FIND-CEPKG-003 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000017 | FIND-CEPKG-004 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000018 | FIND-CEPKG-005 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000019 | FND-COFEN-003 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000020 | FND-COFEN-002 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000021 | FND-COFEN-004 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000022 | FIND-CEPKG-006 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000023 | FIND-CEPKG-007 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000024 | FIND-CEPKG-008 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000025 | FIND-CEPKG-009 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000026 | FIND-CEPKG-010 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000027 | FIND-CEPKG-011 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000028 | FIND-CEPKG-012 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000029 | A27-01 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000030 | A27-02 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000031 | A27-03 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000032 | A27-04 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000033 | A27-05 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000034 | A27-06 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000035 | A27-07 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000036 | A27-08 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000037 | A27-09 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000038 | A27-10 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000039 | A27-11 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000040 | A27-12 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000041 | A27-13 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000042 | A28-01 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000043 | A28-02 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000044 | FIND-EXP-CAP-REF-001 | LEGACY_ORIGIN_REQUIRES_QUALIFICATION |
| GOV-PT-000045 | OBS-0387-001 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000046 | OBS-0387-002 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000047 | OBS-0387-003 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000048 | OBS-0387-004 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000049 | OBS-0387-005 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000050 | OBS-0387-006 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000051 | OBS-0387-007 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000052 | OBS-0387-008 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000053 | OBS-0387-009 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000054 | OBS-0387-010 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000055 | OBS-0387-011 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000056 | OBS-0387-012 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000057 | OBS-0387-013 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000058 | OBS-0387-014 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000059 | OBS-0387-015 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000060 | OBS-0387-016 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000061 | OBS-0387-017 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000062 | OBS-0387-018 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000063 | OBS-0387-019 | OPERATIONAL_REVIEW_OBSERVATION |
| GOV-PT-000064 | OBS-0387-020 | OPERATIONAL_REVIEW_OBSERVATION |
