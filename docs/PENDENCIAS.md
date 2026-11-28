# Pendencias — branch-bibliotecas

Gerado por `scripts/generate-pendencias.mjs` a partir do estado MEDIDO em **2026-11-28 01:03Z**.
Nada aqui vem de memoria: cada item carrega a evidencia que o produziu.

> Estes numeros sao o subconjunto local deste gerador. Nao sao o pipeline geral do GitHub Actions. Zero vermelho aqui nao e release, nao e homologacao clinica e nao admite a plataforma.

## Estado apurado

| Medida | Valor |
|---|---|
| GATE VERDE | **12** |
| GATE VERMELHO | **0** |
| DESVIO DE TEMPLATE | **0** |
| TEMPLATE SEM PAGINA | **0** |
| UTC EM ABERTO | **0** |
| SCHEMA CKO IMPLEMENTADO | **55** |
| SCHEMA CKO AUSENTE | **0** |

## Design system (3)

### Token mapping do pacote CKO
- **Estado:** NAO INICIADO
- **Detalhe:** src/styles/library-canonical.css
- **Evidencia:** `src/lib/template-applicability.ts / registers/design/`

### Token mapping do pacote CKO — VEREDITO
- **Estado:** NOT_APPLICABLE_JUSTIFIED
- **Detalhe:** a paleta semantica do CKO (391 tokens, 8 camadas) cobre 9 de 26 valores do nosso DS. Faltam navy-deep #163269, sky #4a90e2, ink #0f2440, canvas #f9fafb e foco #ff0 — 5 dos 9 tokens que o dono congelou. Mapear sobrescreveria a paleta congelada.
- **Evidencia:** `contracts/cko-tokens/tokens/02-semantic.tokens.json vs src/styles.css @theme`

### Paleta congelada do dono — 9/9tokens presentes no codigo
- **Estado:** CONFORME
- **Detalhe:** navy, navy-mid, navy-deep, sky, ink, slate, muted, canvas e foco #ff0 (shell.tsx) conferem contra src/styles.css e shell.tsx
- **Evidencia:** `src/styles.css @theme · src/components/site/shell.tsx`

## Conteudo (5)

### Acervo de imagem das 87 paginas de curiosidade
- **Estado:** NOTAS ORIGINAIS PUBLICADAS, SEM IMAGEM
- **Detalhe:** As 87 notas originais estão no /blog por autorização do dono. Não copiam obra protegida e não são orientação clínica. Não há imagem.
- **Evidencia:** `src/lib/content/articles/`

### 27 libraries do CKO — homologacao clinica
- **Estado:** NOT_REVIEWED · jurisdiction decision_required
- **Detalhe:** 568 blocos de texto real e 325 modulos; review_status=not_reviewed, evidence_verification_status=not_verified, approved_by=null. Estrutura PASS, conteudo nao verificado.
- **Evidencia:** `contracts/cko-bibliotecas/validation/validation.json`

### 18 libraries sem equivalente no acervo atual
- **Estado:** MATERIA-PRIMA EXTRAIDA, NAO PUBLICADA
- **Detalhe:** doencas, epidemiologia, exames-laboratoriais, ferimentos, geriatria, legislacao, materiais-cirurgicos, notificacao-compulsoria, pediatria, protocolos-enfermagem, saude-mental, seguranca-do-paciente, sinais-vitais, sondas, uti-emergencia, vacinas, ventilacao-mecanica, medicamentos
- **Evidencia:** `contracts/cko-bibliotecas/entities/libraries/`

### biblioteca `medicamentos` — conteudo ausente na origem
- **Estado:** NULL_IN_SOURCE nas 4 camadas
- **Detalhe:** a ficha da biblioteca está scope_only. A monografia de vancomicina já existe em bindings/content. Não é homologação.
- **Evidencia:** `contracts/cko-bibliotecas/validation/validation.json#null_bindings`

### 8 perfis UE-LTS com manifest ausente
- **Estado:** DRAFT · blocos=[] · manifests nao vieram no pacote
- **Detalhe:** article, case, flashcard, quiz, infographic, pdf, pocket_guide, slides — os 8 referenciam profiles/*.json que nao existem no pacote
- **Evidencia:** `contracts/cko-skeleton/catalog/profiles/`

## Politica CKO (CKO-POL-UT-001) (5)

### Paridade com os 56 schemas do CKO
- **Estado:** 55 IMPLEMENTADO · 0 PARCIAL · 1 DECLARADO-MORTO · 0 AUSENTE
- **Detalhe:** nenhum schema esta integralmente implementado; a cobertura dos campos obrigatorios do CKO estabiliza em 0,50-0,57
- **Evidencia:** `audit/cko-parity.v1.json · docs/PARIDADE-CKO.md`

### 8 perfis UE-LTS v0.2.0 — versao materializada
- **Estado:** PASS_WITH_SCOPED_HOLDS
- **Detalhe:** 8/8 perfis com layout_contract por canal e governance (facts_from_canonical_only, rights/a11y/evidence gates). O proprio pacote declara browser_pixel_qa=0 e print_preflight=0 (G6 HOLD_SCOPED).
- **Evidencia:** `contracts/cko-editorial/profiles/*.json · evidence/validation_report.json`

### renderer universal — 21 linhas, 6 de 27 blocos
- **Estado:** STUB
- **Detalhe:** renderBlock/renderProjection cobrem action_bar, claim, figure, lead, references, title. Faltam 21 blocos. G5 marca PASS por existir, nao por cobrir.
- **Evidencia:** `contracts/cko-editorial/renderer/web/universal_renderer.js`

### 6 schemas do UE-LTS fora do catalogo de 56
- **Estado:** AUSENTES NA BRANCH
- **Detalhe:** block_instance, projection_request, template_manifest, content_projection_classification, resource_binding, assessment_item
- **Evidencia:** `contracts/cko-editorial/schemas/`

### md_gate CLOSED
- **Estado:** FECHADO POR DECISAO
- **Detalhe:** enquanto fechado, nada pode ir a RELEASED — a Aldrete segue como candidata, fora do indice
- **Evidencia:** `registers/governance/find-register.v1.json`

## Caminho ate a conclusao (4)

### Contratos CKO fora do vocabulário
- **Estado:** 310 DIVERGENTES · 1 GRUPOS
- **Detalhe:** Não reescrever o enum. Aberto: authority_class=CLINICAL (310).
- **Evidencia:** `audit-evidence/ncos-canonical-source-lineage/schema-drift-delta.v1.json`

### Normativo transversal atômico
- **Estado:** BLOQUEADO
- **Detalhe:** Fonte oficial da 545 e da 564 lida em 27/11/2026. A frase cortada da 545 não está na página do Cofen. A 564 não abre com cabeçalho do Diário Oficial. O átomo local não foi admitido. ISO e ABNT seguem sem cláusula. A fórmula não nasce do átomo.
- **Evidencia:** `registers/governance/evidencia-cofen-545-564-20261128.v1.json`

### Quatro fichas normativas sem átomo
- **Estado:** ABERTAS DE PROPOSITO
- **Detalhe:** Código de ética sem número repetido, e duas resoluções da década de 80 sem ano. Sem número, não extrair.
- **Evidencia:** `src/core/compliance/norm-card.test.ts`

### Admissão do kernel e conclusão da plataforma
- **Estado:** NAO CONCLUIDA
- **Detalhe:** Nenhuma migration grava kernel_order admitida. A etapa conclusao permanece falsa até existir pedido admitido por outra pessoa, com validador que passou e OPA executado. Publicar é outra ação.
- **Evidencia:** `src/core/compliance/platform-conclusion.ts`

## O que ja esta fechado

Itens conferidos pelo arquivo que os prova. Contagem antiga de teste e de build não é repetida aqui porque não foi medida nesta geração.

- Amarração de arquivo — migrations/0092_amarracao_arquivo.sql. Arquivo rastreado não nasce canônico. Canônicos são só os oito tokens congelados.
- Bloqueio de camada — migrations/0091_camada_anterior.sql. Dado não entra se a camada anterior não tem tabela.
- Plano detalhado — docs/PLANO-ATE-CONCLUSAO.md

## Fora da ordem, e ja existe

Isto não admite a plataforma. O gerador anterior dizia que não existia.

- 56 arquivos em contracts/cko-schemas. A paridade 0/41 mede leitura em runtime, não ausência do arquivo.
- 27 bibliotecas com binding de conteúdo. Nenhuma está review_status diferente de not_reviewed.
- Vancomicina está em contracts/cko-bibliotecas/bindings/content/vancomicina.content.json. A ficha medicamentos continua scope_only.
- src/lib/tools/formulas.ts. O schema da fórmula exige test_vector_refs e o motor carrega esse contrato.
- src/lib/research/abnt.ts e scripts/e2e/tool-state.mjs. Referência, citação e pinpoint entram no gate.
- packages/cli/parsers tem os 20 caminhos do gate estrutural, inclusive fhir.py, mesh.py e medlineplus.py. Presença de arquivo não é validação semântica nem terminologia homologada.
- src/lib/tools/dimensionamento.ts calcula pelo fator 1,15 e permanece candidata.
