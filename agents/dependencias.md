# Agentes do repositório e arquivos dependentes

Local único deste índice: `agents/dependencias.md`, junto das instruções `experiencia-cliente.md`, `ui-ux.md` e `normativos-licenciados.md`.

O que não está nesta pasta permanece onde o runtime exige. Mover quebraria o leitor:

- a tabela `agent` fica em `migrations/`, porque é o banco que a página lê;
- os seis do Copilot ficam em `.github/agents/`, porque o GitHub só carrega esse caminho;
- as skills ficam em `.grok/skills/`, porque o sandbox só carrega esse caminho;
- o snapshot de 89 identidades fica em `audit/evidence/`, porque é evidência de 2026-11-02, não instrução vigente.

Data-base: 2026-11-28. Escopo: o que está no disco. Não admite Kernel e não promove o snapshot de 2026-11-02.

## Parecer

Há quatro populações. Não são o mesmo elenco.

| População | Quantidade | Arquivo de definição | Liga em código de produto? |
|---|---|---|---|
| Agentes da calculadora | 12 | `migrations/0026_control_plane.sql` | Sim. Leitura em `src/lib/stored.functions.ts`. Nenhum escreve nem publica. |
| Instrução normativa | 1 | `agents/normativos-licenciados.md` | Não é linha da tabela `agent`. |
| Agentes GitHub | 6 | `.github/agents/*.agent.md` | Não. São instrução de Copilot. |
| Papéis determinísticos CE | 5 funções | `scripts/ce-agents/run.mjs` | Só na branch `canonical/supabase-skeleton-20261101`. |
| Snapshot MOF | 89 | `audit/evidence/.../agent-registry.json` | Não. O JSON não tem coluna de arquivo. |
| Skills da plataforma | 17 | `.grok/skills/*/SKILL.md` | Contrato do sandbox, não da enfermagem. |

O tipo `AgentDescriptor` e `checkAgentToolPreflight` não listam esses 12 nem esses 89. O preflight só devolve execução se o servidor já admitiu. `buildCommand` interpola texto; não é um agente.

## 1. Doze agentes da calculadora

Tabela `agent`. `may_write` e `may_publish` são falsos nos doze. A regra comum é: não publica e não grava a fonte. Quem lê: `src/lib/stored.functions.ts`. Quem mostra: `src/components/site/agent-roster.tsx`. Regras, bases e checagens: `migrations/0030_stored_files.sql` a partir da linha 8613. Controles de IA e a negação do papel `agente`: `migrations/0026_control_plane.sql`.

Arquivos compartilhados pelos doze:

- `migrations/0026_control_plane.sql`
- `migrations/0030_stored_files.sql`
- `src/lib/stored.functions.ts`
- `src/lib/stored.tsx`
- `src/components/site/agent-roster.tsx`

A coluna «superfície» é o código que o escopo da regra toca. Não há chave estrangeira do agente para esses arquivos. Oito estão desbloqueados e só revisam. Quatro estão planejados e a própria tela diz que ainda não alteram a página.

### `ui-ux` — Agente de UI/UX

Estado: desbloqueado. Escopo: Template clínico e menu.

Instrução:
- `agents/ui-ux.md`

Superfície conferida no disco:
- `src/components/tools/clinical-tool.tsx`
- `src/components/tools/clinical-form.tsx`
- `src/components/tools/clinical-sheet.tsx`
- `src/components/site/site-nav.tsx`
- `src/lib/nav.ts`

### `cx` — Agente de Experiência do Cliente

Estado: desbloqueado. Escopo: O que a ferramenta pode prometer.

Instrução:
- `agents/experiencia-cliente.md`

Superfície conferida no disco:
- `src/lib/tools/privacy.ts`
- `src/lib/tools/clinical-run.ts`
- `src/components/tools/clinical-tool.tsx`

### `design` — Agente de Design System

Estado: desbloqueado. Escopo: Tokens e shell.

Instrução:
- Nenhuma. Só a linha na migration.

Superfície conferida no disco:
- `src/components/site/shell.tsx`
- `src/styles.css`

### `a11y` — Agente de Acessibilidade

Estado: desbloqueado. Escopo: Barra, foco e teclado.

Instrução:
- Nenhuma. Só a linha na migration.

Superfície conferida no disco:
- `src/components/site/shell.tsx`
- `src/lib/focus-color-i18n.ts`

### `i18n` — Agente de Idiomas

Estado: desbloqueado. Escopo: Idioma da URL e tradução.

Instrução:
- Nenhuma. Só a linha na migration.

Superfície conferida no disco:
- `src/lib/header-i18n.ts`
- `src/lib/translate.ts`
- `src/lib/locale-registry.ts`
- `src/lib/locale-publish.ts`

### `seo` — Agente de SEO

Estado: desbloqueado. Escopo: Título de cada destino.

Instrução:
- Nenhuma. Só a linha na migration.

Superfície conferida no disco:
- `src/lib/seo.ts`
- `src/lib/sitemap-kind.ts`
- `scripts/generate-sitemap.mjs`

### `lgpd` — Agente de Privacidade

Estado: desbloqueado. Escopo: Banner, políticas e paciente.

Instrução:
- Nenhuma. Só a linha na migration.

Superfície conferida no disco:
- `src/lib/cookie-banner.ts`
- `src/lib/cookie-banner.test.ts`
- `src/lib/tools/privacy.ts`
- `src/components/site/shell.tsx`
- `src/lib/chrome.tsx`

### `docs` — Agente de Documentos

Estado: desbloqueado. Escopo: A4 e DOCX do laudo.

Instrução:
- Nenhuma. Só a linha na migration.

Superfície conferida no disco:
- `src/lib/docx.ts`
- `src/lib/tools/clinical-delivery.ts`

### `clinico` — Agente Clínico

Estado: planejado. Escopo: Versão, evidência e limite.

Instrução:
- Nenhuma. Só a linha na migration.

Superfície conferida no disco:
- `src/lib/tools/clinical-run.ts`
- `src/lib/tools/contracts.ts`

### `formularios` — Agente de Formulários

Estado: planejado. Escopo: Impressos operacionais.

Instrução:
- Nenhuma. Só a linha na migration.

Superfície conferida no disco:
- Nenhuma página própria encontrada para este escopo.

### `fonte` — Agente da Fonte

Estado: planejado. Escopo: Uma lista só.

Instrução:
- Nenhuma. Só a linha na migration.

Superfície conferida no disco:
- `src/components/admin/admin-console.tsx`

### `editorial` — Agente Editorial

Estado: planejado. Escopo: Peças e páginas longas.

Instrução:
- Nenhuma. Só a linha na migration.

Superfície conferida no disco:
- `src/components/templates/editorial-view.tsx`
- `src/components/site/related-content.tsx`

## 2. Instrução normativa, fora da tabela

`agents/normativos-licenciados.md` — ID CKO-AI-INS-LIC-001, revisão 1.1.0. Não é um dos doze. Vale para quem carregar o arquivo. Dependências que ela nomeia e que existem:

- `AGENTS.project.md`
- `contracts/cko-schemas/source.schema.json`
- `contracts/cko-schemas/authority_binding.schema.json`
- `contracts/cko-schemas/audit_evidence.schema.json`
- `contracts/cko-schemas/canonical_object.schema.json`

## 3. Seis agentes GitHub

Instrução de ferramenta. Não entram na tabela `agent` e não rodam no preview.

### `.github/agents/ncos-auth-security-agent.agent.md`

Auth e fail-closed.

- `AGENTS.md`
- `AGENTS.project.md`
- `src/lib/auth/client.ts`
- `src/routes/login.tsx`
- `.grok/app-env.json`
- `scripts/check-auth-invariant.test.mjs`
- `scripts/with-app-env.test.mjs`

### `.github/agents/ncos-ci-agent.agent.md`

CI. A superfície citada `scripts/*test.mjs` é um glob, não um arquivo. `.github/workflows/verify-bibliotecas.yml` não está no disco.

- `AGENTS.md`
- `scripts/check-contract-coverage.mjs`
- `scripts/check-generated-fresh.mjs`

### `.github/agents/ncos-clinical-contracts-agent.agent.md`

Contratos clínicos. `contracts/entities` não é um caminho único.

- `AGENTS.md`
- `scripts/generate-entity-contracts.mjs`
- `src/lib/contract-index.generated.ts`
- `src/lib/tools`

### `.github/agents/ncos-integration-agent.agent.md`

Integração de branches. A matriz citada não está no caminho escrito.

- `AGENTS.md`
- `migrations`

### `.github/agents/ncos-pwa-seo-agent.agent.md`

PWA e SEO.

- `AGENTS.md`
- `scripts/grok-pwa-plugin.test.mjs`
- `scripts/grok-head-precedence.test.mjs`
- `scripts/grok-pwa-plugin.mjs`
- `scripts/grok-pwa-shared.mjs`
- `src/lib/og/site.json`

### `.github/agents/ncos-release-auditor.agent.md`

Somente leitura. Não nomeia arquivo além das instruções.

- `AGENTS.md`
- `AGENTS.project.md`

## 4. Papéis em `scripts/ce-agents/run.mjs`

Cinco funções, não doze pessoas. Candidato. Sem DDL. O workflow `.github/workflows/ce-canonical-deterministic-agents.yml` só corre se a ref for `refs/heads/canonical/supabase-skeleton-20261101`.

| Função | Papel | Depende de |
|---|---|---|
| `capture` | extractor | `CE_DB_READONLY_URL` ou HOLD. Escreve em `audit/evidence/supabase-canonical/20261101/schemas/` |
| `skeleton` | skeleton | os JSON dessa pasta |
| `branches` | branch | árvores Git, sem merge |
| `checker` | independent-structural-checker | os snapshots |
| `auditor` | evidence-auditor | a saída do checker |

Os outros arquivos de `scripts/ce-agents/` são chamados pelo mesmo workflow ou são apoio local. Lista:

- `scripts/ce-agents/audit-mof-foundation.mjs`
- `scripts/ce-agents/audit-normal-forms.mjs`
- `scripts/ce-agents/branch-crosswalk.mjs`
- `scripts/ce-agents/check-environment-lifecycle.mjs`
- `scripts/ce-agents/check-mof-implementation-profile.mjs`
- `scripts/ce-agents/probe-official-mof.py`
- `scripts/ce-agents/replay-local-catalog.mjs`
- `scripts/ce-agents/replay-local-physical-ddl.mjs`
- `scripts/ce-agents/replay-local-skeleton.mjs`
- `scripts/ce-agents/restore-field-catalog-local.mjs`
- `scripts/ce-agents/restore-normative-reference-local.mjs`
- `scripts/ce-agents/restore-processes-local.mjs`
- `scripts/ce-agents/run.mjs`
- `scripts/ce-agents/seed-mof-reference-local.mjs`
- `scripts/ce-agents/verify-full-ddl-local.mjs`
- `scripts/ce-agents/verify-physical-ddl-local.mjs`

Entrada esperada pelo `run.mjs`: `audit/evidence/supabase-canonical/20261101/schemas`. Saída: `artifacts/ce-agents/`.

## 5. Snapshot de 89 identidades

Fonte: `audit/evidence/mof-foundation-recovery/20261102/read-only-live-registers/agent-registry.json`, amostrado em 2026-11-02, `recordType` REDACTED_READONLY_REGISTER_SNAPSHOT. O perfil está em `agent-job-profiles.json` e só tem título, senioridade, família e padrão mínimo de evidência. Nenhum dos 89 tem caminho de arquivo nesse registro. Tratar a lista como evidência histórica, não como equipe que o código executa.

| ID | Nome | Tipo | Estado | Perfil |
|---|---|---|---|---|
| `AGT-ANTHROPIC-MANUAL-001` | Claude Manual Shared Blackboard Worker | AI_AGENT | ACTIVE | `JOB-ANTHROPIC-MANUAL-WORKER` |
| `AGT-BRAND-HEALTH-001` | Health Brand Design Specialist Agent | AI_AGENT | ACTIVE | `JOB-BRAND-HEALTH-001` |
| `AGT-CAPETINHA-001` | Capetinha | DETERMINISTIC_AGENT | ACTIVE | `JOB-CAP-001` |
| `AGT-DEEPSEEK-WORKER-001` | DeepSeek Governed API Worker | AI_AGENT | WAITING_PROVIDER | `JOB-DEEPSEEK-API-WORKER` |
| `AGT-DIR-AUD-001` | Director Assurance & Internal Audit | AI_AGENT | ACTIVE | `JOB-DIR-AUD-001` |
| `AGT-DIR-CLIN-001` | Director Clinical Safety & Quality | AI_AGENT | ACTIVE | `JOB-DIR-CLIN-001` |
| `AGT-DIR-DATA-001` | Director Data, Knowledge & Architecture | AI_AGENT | ACTIVE | `JOB-DIR-DATA-001` |
| `AGT-DIR-GOV-001` | Director Governance & Controls | AI_AGENT | ACTIVE | `JOB-DIR-GOV-001` |
| `AGT-DIR-TECH-001` | Director Technology, Security & Reliability | AI_AGENT | ACTIVE | `JOB-DIR-TECH-001` |
| `AGT-DS-AUDIT-001` | Design System Independent Reperformance Audit Agent | AI_AGENT | ACTIVE | `JOB-DS-AUDIT-001` |
| `AGT-DS-CANON-001` | Design System Cluster Canonicalization Agent | AI_AGENT | ACTIVE | `JOB-DS-CANON-001` |
| `AGT-DS-CANON-QA-001` | Design System Canonical Consistency QA Agent | AI_AGENT | ACTIVE | `JOB-DS-CANON-QA-001` |
| `AGT-DS-NORM-001` | Design System Normative Extraction Agent | AI_AGENT | ACTIVE | `JOB-DS-NORM-001` |
| `AGT-DS-NORM-QA-001` | Design System Normative Reperformance QA Agent | AI_AGENT | ACTIVE | `JOB-DS-NORM-QA-001` |
| `AGT-DS-ORCH-001` | Design System Canonicalization Orchestrator | AI_AGENT | ACTIVE | `JOB-DS-ORCH-001` |
| `AGT-DS-TOKEN-001` | Design Token Reconciliation Agent | AI_AGENT | ACTIVE | `JOB-DS-TOKEN-001` |
| `AGT-EXEC-COORD-001` | Internal Executor Coordinator | AI_AGENT | ACTIVE | `JOB-EXEC-COORD-001` |
| `AGT-HUMAN-IMG-001` | Human Pose and Wardrobe Evidence Agent | AI_AGENT | ACTIVE | `JOB-HUMAN-IMG-001` |
| `AGT-MGR-CLIN-001` | Manager Clinical Rules & Tools | AI_AGENT | ACTIVE | `JOB-MGR-CLIN-001` |
| `AGT-MGR-EVD-001` | Manager Evidence & Knowledge | AI_AGENT | ACTIVE | `JOB-MGR-EVD-001` |
| `AGT-MGR-MD-001` | Manager Master Data | AI_AGENT | ACTIVE | `JOB-MGR-MD-001` |
| `AGT-MGR-REG-001` | Manager Regulatory | AI_AGENT | ACTIVE | `JOB-MGR-REG-001` |
| `AGT-MGR-RUN-001` | Manager Runtime, Renderer & Release | AI_AGENT | ACTIVE | `JOB-MGR-RUN-001` |
| `AGT-MGR-SEC-001` | Manager Security, Privacy & Resilience | AI_AGENT | ACTIVE | `JOB-MGR-SEC-001` |
| `AGT-MGR-VAL-001` | Manager Validation & Reperformance | AI_AGENT | ACTIVE | `JOB-MGR-VAL-001` |
| `AGT-MKT-COMP-001` | Health Advertising Compliance QA Agent | AI_AGENT | ACTIVE | `JOB-MKT-COMP-001` |
| `AGT-MKT-NURSING-001` | Nursing Health Marketing and Social Content Agent | AI_AGENT | ACTIVE | `JOB-MKT-NURSING-001` |
| `AGT-ORCH-001` | CKO Chief Orchestrator | AI_AGENT | ACTIVE | `JOB-ORCH-001` |
| `AGT-PROVIDER-LIAISON-001` | External Provider & Worker Liaison | AI_AGENT | ACTIVE | `JOB-PROVIDER-LIAISON-001` |
| `AGT-SP-A11Y-VALIDATOR` | A11y Validator Agent | AI_AGENT | ACTIVE | `JOB-SP-A11Y-VALIDATOR` |
| `AGT-SP-APPLICABILITY-MAKER` | Applicability Maker Agent | AI_AGENT | ACTIVE | `JOB-SP-APPLICABILITY-MAKER` |
| `AGT-SP-AUDIT-AGENT` | Audit Agent Agent | AI_AGENT | ACTIVE | `JOB-SP-AUDIT-AGENT` |
| `AGT-SP-AUDIT-CHECKER` | Audit Checker Agent | AI_AGENT | ACTIVE | `JOB-SP-AUDIT-CHECKER` |
| `AGT-SP-AUDIT-ORCHESTRATOR` | Audit Orchestrator Agent | AI_AGENT | ACTIVE | `JOB-SP-AUDIT-ORCHESTRATOR` |
| `AGT-SP-CAAT-AGENT` | Caat Agent Agent | AI_AGENT | ACTIVE | `JOB-SP-CAAT-AGENT` |
| `AGT-SP-CHANGE-CHECKER` | Change Checker Agent | AI_AGENT | ACTIVE | `JOB-SP-CHANGE-CHECKER` |
| `AGT-SP-CHECKER` | Checker Agent | AI_AGENT | ACTIVE | `JOB-SP-CHECKER` |
| `AGT-SP-CROSS-LAYER-VALIDATOR` | Cross Layer Validator Agent | AI_AGENT | ACTIVE | `JOB-SP-CROSS-LAYER-VALIDATOR` |
| `AGT-SP-DOMAIN-MAKER` | Domain Maker Agent | AI_AGENT | ACTIVE | `JOB-SP-DOMAIN-MAKER` |
| `AGT-SP-DOMAIN-VALIDATOR` | Domain Validator Agent | AI_AGENT | ACTIVE | `JOB-SP-DOMAIN-VALIDATOR` |
| `AGT-SP-DS-VALIDATOR` | Ds Validator Agent | AI_AGENT | ACTIVE | `JOB-SP-DS-VALIDATOR` |
| `AGT-SP-E2E-CHECKER` | E2e Checker Agent | AI_AGENT | ACTIVE | `JOB-SP-E2E-CHECKER` |
| `AGT-SP-ENGINE-CHECKER` | Engine Checker Agent | AI_AGENT | ACTIVE | `JOB-SP-ENGINE-CHECKER` |
| `AGT-SP-ENGINE-MAKER` | Engine Maker Agent | AI_AGENT | ACTIVE | `JOB-SP-ENGINE-MAKER` |
| `AGT-SP-EVIDENCE-AGENT` | Evidence Agent Agent | AI_AGENT | ACTIVE | `JOB-SP-EVIDENCE-AGENT` |
| `AGT-SP-EXTRACTION-CHECKER` | Extraction Checker Agent | AI_AGENT | ACTIVE | `JOB-SP-EXTRACTION-CHECKER` |
| `AGT-SP-EXTRACTION-MAKER` | Extraction Maker Agent | AI_AGENT | ACTIVE | `JOB-SP-EXTRACTION-MAKER` |
| `AGT-SP-INTEGRITY` | Integrity Agent | AI_AGENT | ACTIVE | `JOB-SP-INTEGRITY` |
| `AGT-SP-IPE-AGENT` | Ipe Agent Agent | AI_AGENT | ACTIVE | `JOB-SP-IPE-AGENT` |
| `AGT-SP-MAKER` | Maker Agent | AI_AGENT | ACTIVE | `JOB-SP-MAKER` |
| `AGT-SP-MD-CHECKER` | Md Checker Agent | AI_AGENT | ACTIVE | `JOB-SP-MD-CHECKER` |
| `AGT-SP-MD-MAKER` | Md Maker Agent | AI_AGENT | ACTIVE | `JOB-SP-MD-MAKER` |
| `AGT-SP-MONITOR-AGENT` | Monitor Agent Agent | AI_AGENT | ACTIVE | `JOB-SP-MONITOR-AGENT` |
| `AGT-SP-NORMATIVE-DISCOVERY` | Normative Discovery Agent | AI_AGENT | ACTIVE | `JOB-SP-NORMATIVE-DISCOVERY` |
| `AGT-SP-PROJECTION-MAKER` | Projection Maker Agent | AI_AGENT | ACTIVE | `JOB-SP-PROJECTION-MAKER` |
| `AGT-SP-RELEASE-AGENT` | Release Agent Agent | AI_AGENT | ACTIVE | `JOB-SP-RELEASE-AGENT` |
| `AGT-SP-REPERFORMANCE-AGENT` | Reperformance Agent Agent | AI_AGENT | ACTIVE | `JOB-SP-REPERFORMANCE-AGENT` |
| `AGT-SP-REQUIREMENT-MAKER` | Requirement Maker Agent | AI_AGENT | ACTIVE | `JOB-SP-REQUIREMENT-MAKER` |
| `AGT-SP-RIGHTS-CHECKER` | Rights Checker Agent | AI_AGENT | ACTIVE | `JOB-SP-RIGHTS-CHECKER` |
| `AGT-SP-RISK-AGENT` | Risk Agent Agent | AI_AGENT | ACTIVE | `JOB-SP-RISK-AGENT` |
| `AGT-SP-RUNTIME-AGENT` | Runtime Agent Agent | AI_AGENT | ACTIVE | `JOB-SP-RUNTIME-AGENT` |
| `AGT-SP-SCHEMA-CHECKER` | Schema Checker Agent | AI_AGENT | ACTIVE | `JOB-SP-SCHEMA-CHECKER` |
| `AGT-SP-SCHEMA-MAKER` | Schema Maker Agent | AI_AGENT | ACTIVE | `JOB-SP-SCHEMA-MAKER` |
| `AGT-SP-SECURITY-VALIDATOR` | Security Validator Agent | AI_AGENT | ACTIVE | `JOB-SP-SECURITY-VALIDATOR` |
| `AGT-SP-SOURCE-ACQUIRE` | Source Acquire Agent | AI_AGENT | ACTIVE | `JOB-SP-SOURCE-ACQUIRE` |
| `AGT-SP-SOURCE-CHECKER` | Source Checker Agent | AI_AGENT | ACTIVE | `JOB-SP-SOURCE-CHECKER` |
| `AGT-SP-SOURCE-DISCOVERY` | Source Discovery Agent | AI_AGENT | ACTIVE | `JOB-SP-SOURCE-DISCOVERY` |
| `AGT-SP-STANDARD-GUARD-001` | Canonical Standard Guard | AI_AGENT | ACTIVE | `JOB-SP-STANDARD-GUARD-001` |
| `AGT-VDC-AUDIT-001` | VDC Visual Audit Agent | AI_AGENT | ACTIVE | `JOB-VDC-AUDIT-001` |
| `AGT-VDC-CONTENT-001` | VDC Content Agent | AI_AGENT | ACTIVE | `JOB-VDC-CONTENT-001` |
| `AGT-VDC-IMG-AUDIT-001` | VDC Image Reperformance Audit Agent | AI_AGENT | ACTIVE | `JOB-VDC-IMG-AUDIT-001` |
| `AGT-VDC-IMG-COMP-001` | VDC Image Composition and Layer Agent | AI_AGENT | ACTIVE | `JOB-VDC-IMG-COMP-001` |
| `AGT-VDC-IMG-DEVICE-001` | VDC Technical Device Image Agent | AI_AGENT | ACTIVE | `JOB-VDC-IMG-DEVICE-001` |
| `AGT-VDC-IMG-GEN-001` | VDC Controlled Image Generation Agent | AI_AGENT | ACTIVE | `JOB-VDC-IMG-GEN-001` |
| `AGT-VDC-IMG-QA-001` | VDC Image Specialist QA Agent | AI_AGENT | ACTIVE | `JOB-VDC-IMG-QA-001` |
| `AGT-VDC-IMG-SPEC-001` | VDC Image Specification Agent | AI_AGENT | ACTIVE | `JOB-VDC-IMG-SPEC-001` |
| `AGT-VDC-ORCH-001` | VDC Visual Orchestrator | AI_AGENT | ACTIVE | `JOB-VDC-ORCH-001` |
| `AGT-VDC-QA-001` | VDC Visual QA Agent | AI_AGENT | ACTIVE | `JOB-VDC-QA-001` |
| `AGT-VDC-RENDER-001` | VDC Renderer Agent | AI_AGENT | ACTIVE | `JOB-VDC-RENDER-001` |
| `AGT-VDC-VISUAL-001` | VDC Visual Asset Agent | AI_AGENT | ACTIVE | `JOB-VDC-VISUAL-001` |
| `AGT-VDC3-BENCH-001` | VDC3 Reproducibility Benchmark Agent | AI_AGENT | ACTIVE | `JOB-VDC3-BENCH-001` |
| `AGT-VDC3-CURATOR-001` | VDC3 Reference Pack Curator | AI_AGENT | ACTIVE | `JOB-VDC3-CURATOR-001` |
| `AGT-VDC3-IDRES-001` | VDC3 Identity Resolution Agent | AI_AGENT | ACTIVE | `JOB-VDC3-IDRES-001` |
| `AGT-VDC3-INTAKE-001` | VDC3 World Intake Agent | AI_AGENT | ACTIVE | `JOB-VDC3-INTAKE-001` |
| `AGT-VDC3-REGEDIT-001` | VDC3 Regional Edit Agent | AI_AGENT | ACTIVE | `JOB-VDC3-REGEDIT-001` |
| `AGT-VDC3-SEGMENT-001` | VDC3 Segment Discovery Agent | AI_AGENT | ACTIVE | `JOB-VDC3-SEGMENT-001` |
| `AGT-VDC3-WORLD-QA-001` | VDC3 World Consistency QA Agent | AI_AGENT | ACTIVE | `JOB-VDC3-WORLD-QA-001` |
| `AGT-XAI-MANUAL-001` | Grok Manual Shared Blackboard Worker | AI_AGENT | ACTIVE | `JOB-XAI-MANUAL-WORKER` |
| `SUPER-PROJECT-001` | Project SUPER | HUMAN_SUPER | ACTIVE | `JOB-SUPER-001` |

## 6. Skills da plataforma

Cada skill depende dos arquivos da própria pasta. Não governam a calculadora. Várias citam `src/lib/multiplayer/` e `src/game/`, que não existem neste produto.

### `auth`

- `.grok/skills/auth/SKILL.md`
- `.grok/skills/auth/references/grok-identity.md`
- `.grok/skills/auth/references/per-user-data.md`
- `.grok/skills/auth/references/prewired-and-env.md`
- `.grok/skills/auth/references/session-ui.md`
- `.grok/skills/auth/references/sign-in-methods.md`
- `.grok/skills/auth/references/wiring.md`

### `building-games`

- `.grok/skills/building-games/SKILL.md`
- `.grok/skills/building-games/references/3d-libs.md`
- `.grok/skills/building-games/references/ai-pathfinding.md`
- `.grok/skills/building-games/references/audio.md`
- `.grok/skills/building-games/references/babylon.md`
- `.grok/skills/building-games/references/collision-physics.md`
- `.grok/skills/building-games/references/ecs-architecture.md`
- `.grok/skills/building-games/references/game-feel-juice.md`
- `.grok/skills/building-games/references/genres/board-card-chess.md`
- `.grok/skills/building-games/references/genres/endless-runner.md`
- `.grok/skills/building-games/references/genres/fps.md`
- `.grok/skills/building-games/references/genres/platformer-2d.md`
- `.grok/skills/building-games/references/genres/puzzle-match3-tetris.md`
- `.grok/skills/building-games/references/genres/racing-kart.md`
- `.grok/skills/building-games/references/genres/topdown-twin-stick.md`
- `.grok/skills/building-games/references/genres/tower-defense.md`
- `.grok/skills/building-games/references/genres/voxel-minecraft.md`
- `.grok/skills/building-games/references/input.md`
- `.grok/skills/building-games/references/phaser.md`
- `.grok/skills/building-games/references/procedural-generation.md`
- `.grok/skills/building-games/references/save-persistence.md`
- `.grok/skills/building-games/references/threejs-foundational.md`

### `controls`

- `.grok/skills/controls/SKILL.md`

### `design-ui`

- `.grok/skills/design-ui/SKILL.md`
- `.grok/skills/design-ui/references/animations.md`
- `.grok/skills/design-ui/references/performance.md`
- `.grok/skills/design-ui/references/refined-ui.md`
- `.grok/skills/design-ui/references/surfaces.md`
- `.grok/skills/design-ui/references/typography.md`

### `game-animation-frames`

- `.grok/skills/game-animation-frames/SKILL.md`

### `game-asset-core`

- `.grok/skills/game-asset-core/SKILL.md`

### `game-character-consistency`

- `.grok/skills/game-character-consistency/SKILL.md`

### `game-tilesets`

- `.grok/skills/game-tilesets/SKILL.md`

### `game-ui-icons`

- `.grok/skills/game-ui-icons/SKILL.md`

### `generate2dmap`

- `.grok/skills/generate2dmap/LICENSE`
- `.grok/skills/generate2dmap/SKILL.md`
- `.grok/skills/generate2dmap/SOURCE.md`
- `.grok/skills/generate2dmap/references/deliverables.md`
- `.grok/skills/generate2dmap/references/layered-map-contract.md`
- `.grok/skills/generate2dmap/references/map-strategies.md`
- `.grok/skills/generate2dmap/references/object-production-gate.md`
- `.grok/skills/generate2dmap/references/pipeline.md`
- `.grok/skills/generate2dmap/references/prop-pack-contract.md`
- `.grok/skills/generate2dmap/references/side-scroll-stages.md`
- `.grok/skills/generate2dmap/scripts/compose_layered_preview.py`
- `.grok/skills/generate2dmap/scripts/extract_prop_pack.py`

### `generate2dsprite`

- `.grok/skills/generate2dsprite/LICENSE`
- `.grok/skills/generate2dsprite/SKILL.md`
- `.grok/skills/generate2dsprite/SOURCE.md`
- `.grok/skills/generate2dsprite/references/modes.md`
- `.grok/skills/generate2dsprite/references/prompt-rules.md`
- `.grok/skills/generate2dsprite/scripts/generate2dsprite.py`
- `.grok/skills/generate2dsprite/scripts/make_layout_guide.py`

### `imagine-grok-build`

- `.grok/skills/imagine-grok-build/SKILL.md`

### `multiplayer-p2p`

- `.grok/skills/multiplayer-p2p/SKILL.md`
- `.grok/skills/multiplayer-p2p/references/react-binding.md`
- `.grok/skills/multiplayer-p2p/references/signaling-relay.md`

### `neon`

- `.grok/skills/neon/SKILL.md`

### `og`

- `.grok/skills/og/SKILL.md`
- `.grok/skills/og/references/brand-pass.md`
- `.grok/skills/og/references/custom-card.md`
- `.grok/skills/og/references/favicon-and-icons.md`
- `.grok/skills/og/references/og-type-contract.md`
- `.grok/skills/og/references/placeholder-card.md`
- `.grok/skills/og/references/x-banner.md`

### `threejs`

- `.grok/skills/threejs/SKILL.md`
- `.grok/skills/threejs/references/llms-full.txt`

### `video2dsprite`

- `.grok/skills/video2dsprite/LICENSE`
- `.grok/skills/video2dsprite/SKILL.md`
- `.grok/skills/video2dsprite/SOURCE.md`
- `.grok/skills/video2dsprite/references/pipeline.md`
- `.grok/skills/video2dsprite/references/prompt-rules.md`
- `.grok/skills/video2dsprite/scripts/video2dsprite.py`

### `xai-api`

- `.grok/skills/xai-api/SKILL.md`

## 7. Código de agente que não é um agente nomeado

| Arquivo | O que faz | O que não faz |
|---|---|---|
| `src/core/agent/agent-descriptor.ts` | Tipo com id, ferramentas e status draft/admitted/rejected. | Não instancia os 12 nem os 89. |
| `src/core/agent/execution.ts` | `canAgentExecute` exige gate, manifesto e assinatura. | Não escolhe arquivo. |
| `src/core/agent/tool-executor.ts` | `buildCommand` substitui `{param}` num template. | Não há lista de comandos admitidos aqui. |
| `src/core/governance/agent-authorization.ts` | Preflight. Recusa política que não seja FAIL_CLOSED e recusa escrita fora do papel MAKER. | O positivo ainda não executa. |
| `contracts/cko-schemas/agent.schema.json` | Contrato do objeto agente. Há cópias em `contracts/cko-skeleton/`, `contracts/cko-skeletons/` e `src/data/contracts/cko-schemas/`. | Não é a tabela `agent`. |

## Limite

Não rodei os agentes. Não conferi se cada regra da migration está implementada na superfície listada. A superfície é o arquivo do escopo, não uma prova de conformidade.
