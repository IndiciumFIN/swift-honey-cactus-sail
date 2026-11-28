# PMO × Commander × Kernel × OPA — Consolidação técnica
**Versão:** 0.1.0-candidate.28 | **Escopo:** IndiciumFIN/swift-honey-cactus-sail@main | **Baseline de evidências:** 2ef88f8f910d18313b29327a817952f3d359d8fc

**Estado: CANDIDATE / HOLD.** Dez etapas do ciclo 19–28 versionadas (a última é esta documentação); não confundir com 100% de homologação ou conclusão de toda a plataforma. O plano de origem em outro repositório/branch é uma referência histórica, não foi promovido nem reconciliado integralmente. Nenhum acesso ou alteração em banco remoto, deploy ou admissão nesta entrega.

## 1. Arquitetura, responsabilidade e autoridade
```mermaid
flowchart TD
  F[FIND candidato] --> T[TASK planejada]
  T --> W[WO PMO - snapshot Git]
  W -. identidade não comprovada .-> C[Commander work_order]
  W -. identidade não comprovada .-> K[kernel_order]
  K --> M[Manifesto versionado]
  M --> B[Binding manifesto - composição]
  B --> P[Versões de políticas]
  B --> V[Evidências versionadas]
  K --> R[Context Resolver V2 diagnóstico]
  M --> R
  B --> R
  V --> R
  R --> A[Admin M03 somente leitura]
  R -. autoridade ausente .-> H[HOLD]
  O[OPA fixture CI + challenge ledger] -. sem integração autoritativa .-> H
```
PMO: planejamento e dependências; Commander: ordem de trabalho existente, estado próprio; Kernel: pedido candidato, controle de admissão; OPA: decisão de política independente em fixture, não fonte de aprovação humana. Igualdade textual não resolve identidade. O registro administrativo expõe estado de referência e hashes, não credenciais ou payload. O fluxo de emissão/consumo de challenge permanece separado e não recebe o resultado diagnóstico como autorização.

## 2. Metamodelo relacional e dicionário
As sete tabelas candidatas de 0130–0132 têm 65 colunas físicas e 65 entradas no dicionário, verificadas pelo pgTAP no commit-base. `schema_entity`, `schema_column`, `data_specification` são fontes persistentes do catálogo; ModelDesk usa o dicionário deste ambiente. Projeção estática `src/lib/metamodel.ts` não é fonte adicional; divergências e relações estruturadas pendentes A27-11.

| Tabela | PK | Colunas | Relação principal |
|---|---|---:|---|
| kernel_manifest_version | order_id, version | 8 | kernel_manifest; predecessor (version, hash) |
| policy_rule_version | package_id, rule_id, version | 8 | policy_rule; predecessor |
| policy_bundle_version | package_id, version | 7 | policy_package; predecessor |
| policy_bundle_version_member | package_id, bundle_version, rule_id | 5 | bundle; regra + versão + hash |
| kernel_manifest_bundle_binding | order_id, manifest_version | 7 | manifesto + versão + hash; composição + versão + hash |
| kernel_validator_version | order_id, validator_id, version | 8 | kernel_validator; predecessor |
| kernel_validator_run_evidence | run_id | 22 | definição do validador e binding; envelope conferido pelo trigger |

Total 65. Versões do manifesto ainda integer; novas versões bigint. Não modificar migrações aplicadas. O catálogo confirma presença e obrigatoriedade semântica das colunas geradas; não certifica todos os tipos, índices, cardinalidades ou semanticidade normativa.
```mermaid
erDiagram
 KERNEL_MANIFEST ||--o{ KERNEL_MANIFEST_VERSION : versions
 POLICY_RULE ||--o{ POLICY_RULE_VERSION : versions
 POLICY_PACKAGE ||--o{ POLICY_BUNDLE_VERSION : compositions
 POLICY_BUNDLE_VERSION ||--|{ POLICY_BUNDLE_VERSION_MEMBER : projects
 POLICY_RULE_VERSION ||--o{ POLICY_BUNDLE_VERSION_MEMBER : pinned
 KERNEL_MANIFEST_VERSION ||--o| KERNEL_MANIFEST_BUNDLE_BINDING : binds
 POLICY_BUNDLE_VERSION ||--o{ KERNEL_MANIFEST_BUNDLE_BINDING : pinned
 KERNEL_VALIDATOR ||--o{ KERNEL_VALIDATOR_VERSION : versions
 KERNEL_VALIDATOR_VERSION ||--o{ KERNEL_VALIDATOR_RUN_EVIDENCE : declared
 KERNEL_MANIFEST_BUNDLE_BINDING ||--o{ KERNEL_VALIDATOR_RUN_EVIDENCE : context
```
Versões sequenciais com predecessor e hash, sem backfill legado. Composição JSON UTF8 em bytes, triplas [rule_id, versão decimal string, SHA-256], 1–256 regras únicas do mesmo pacote. Projeção de membros criada atomicamente por trigger; vínculo único por manifesto. Evidência: run_id, ordem, versão/hash do validador, versão/hash do manifesto, pacote/versão/hash da composição, ambiente, executor declarado, início/fim, outcome, parâmetros, resultado e envelope. Payload limitado; não incluir dado clínico, segredo ou PII. Retenção e acesso operacional não homologados.

## 3. Contratos de integridade e autoridade
- SHA-256 de bytes de manifesto, regra, definição, parâmetros, resultado e envelope é distinto de assinatura. Composição SHA-256 não equivale ao digest contextual OPA nem ao SHA-256 do arquivo tar.gz assinado. Sem conversão implícita.
- `ScopedPolicyContext` v2 (crypto.server.ts): WO ID/digest, manifesto ID/versão/digest, bundle ID/versão/digest, políticas code/versão/hash, validadores ID/evidence hash, owner, approver, approval, actor, environment, decision, nonce e key. Canonicalização ordena políticas e validadores; nonce 64 hex, papéis distintos; contexto assinado tem janela curta. Challenge ledger e chave pública Ed25519 candidatos; fixture OPA usa RS256 para arquivo de bundle e autoridade efêmera CI. Não confundir chaves, assinaturas ou domínios.
- `resolveCandidateContextV2`: SELECT parametrizado em snapshot único, última versão do manifesto sem fallback, população de políticas exata e validação de versões/execuções. 256 por grupo, divergência/ambiguidade/erro ⇒ HOLD. PASS referencial não é autorização; cinco lacunas de autoridade permanecem. Não é um emissor de ScopedPolicyContext.
- `readKernelCandidateDiagnostic`: POST somente leitura, middleware de sessão, admin no banco, rechecagem na consulta, recusa dev-user. Retorno allowlist sem owner/approver, payload, assinatura, token ou nonce. Usa cliente compartilhado, não reader independente. Não há botão novo de admissão/execução/publicação. Ordem Commander existente não foi reimplementada.

## 4. Segregação de funções e privilégios
| Papel | Permitido no escopo candidato | Proibido / lacuna |
|---|---|---|
| PMO/owner | planejar, referenciar, solicitar | autoaprovar ou equivaler IDs |
| approver | papel distinto declarado | aprovação não autenticada no resolver |
| admin | consulta diagnóstica autenticada | novo poder de admissão não concedido |
| subscriber / dev-user | nenhum diagnóstico novo | consulta negada |
| ce_kernel_provisioner | insert de chave e leitura de key_id | revogar/consumir |
| ce_kernel_verifier | ler chave válida, lock restrito, emitir/consumir challenge | alterar chave efetivamente, admitir; sem grants nas sete tabelas |
| ce_kernel_revoker | revogar chave e registrar revogação | provisionar/consumir |
| ce_kernel_auditor | leitura ledger/challenge/chave | escrita e aprovação |
| agente | sem novo privilégio | publicação ou escrita por este ciclo |
Papéis de serviço definidos NOLOGIN/NOBYPASSRLS; sem ativação operacional. Owner/superuser/DDL fora dos limites de triggers e RLS não forçada; separação de proprietário, grants efetivos e identidade de conexão exigem validação no ambiente. Dados históricos positivos continuam históricos; 0126 bloqueia novas admissões/aprovações legadas por checks NOT VALID (não prova toda a história).

## 5. Rastreabilidade e população
Snapshot PMO 10 WOs; plano 112 tasks; 11 FINDs principais: 3 cadeias textuais completas, 4 tarefas ausentes e 4 sem referência de tarefa; candidato R89 separado. 36 referências de evidência (30 blobs locais fixados, 4 externas não verificadas e 2 caminhos exatos não localizados). 18 fontes e 9 bindings de autoridade do snapshot 20. Novos registros de versão resolvem parte estrutural de Manifest/Policy/Validator sem autenticar a equivalência; não alterar retroativamente o snapshot. Usar `npm run kernel:inspect -- sources` e `npm run kernel:inspect -- finds`; HOLD/exit 2 previsto, não transformar em PASS. Nenhum ID canônico inventado.

## 6. Matriz de riscos e controles / critérios
- **A27-04 | HIGH | SQL_LINT:** 7 Squawk rule/file groups: six historical 0102/0103, two int occurrences grouped in 0130; no waiver or historical edits. **Aceite:** forward remediation with lock and dependency analysis; separately govern historical baseline
- **A27-05 | HIGH | AUTHORITY:** WO immutable digest and PMO/Commander/Kernel identity not authoritative; 9 bindings remain HOLD. **Aceite:** reconcile identity and proof
- **A27-06 | HIGH | APPROVAL:** Actor and approval attestation absent; role references are not authenticated approval. **Aceite:** authenticated approval registry and transactional revalidation
- **A27-07 | HIGH | OPA:** Composition hash not signed archive or OPA context digest; remote cko_orch mapping and multipackage not proven. **Aceite:** operational bundle attestation and reconciliation
- **A27-08 | HIGH | EVIDENCE:** Validator result/executor declared; JSONB collapses duplicate keys; retention and sensitive payload policy absent. **Aceite:** strict decoding, independent execution attestation, retention
- **A27-09 | HIGH | ACCESS:** Admin uses shared application client; no independent least-privilege service role; revocation after SELECT not covered. **Aceite:** dedicated reader provisioning and end-to-end access test
- **A27-10 | MEDIUM | UI:** Existing admin browser workflow tests navigation /admin and /oficina-local; not M03 diagnostic or authenticated lookup. **Aceite:** specific M03 desktop/mobile E2E; screenshots and live session validation
- **A27-11 | MEDIUM | METAMODEL:** Persisted dictionary is read by ModelDesk. Static metamodel.ts omits seven candidate tables and repeats legacy kernel entries. Do not create competing authority. **Aceite:** reconcile static projection consumers and structured schema_relation population
- **A27-12 | MEDIUM | TEST_ASSURANCE:** pgTAP parser recognizes not ok only; does not independently validate TAP plan or zero assertions. **Aceite:** strengthen TAP parsing and negative harness cases
- **A27-13 | MEDIUM | UI_SCOPE:** Current view resolves latest manifest only; full history/export absent; static 11 FINDs exclude separate R89 candidate. **Aceite:** history/export and explicit separate candidate view, no invented authority
- **A28-01 | MEDIUM | CATALOG_EXECUTION:** Catalog job 140968207744 warns SET LOCAL outside transaction for 0130; catalog success does not validate actual timeout enforcement. Remote migrator uses per-file transactions. **Aceite:** Run catalog migrations in transaction-equivalent harness and verify effective timeouts; retain historical migration bytes.
- **A28-02 | HIGH | RELEASE_BOUNDARY:** assertRemoteMigrationPlanSafe blocks unapplied 0102/0103 only; root candidate migrations can be planned if historical files already recorded. No actual remote inventory or release authorization verified. **Aceite:** Enforce explicit release admission for candidate migrations and verify applied ledger hashes/privileges; do not run remote migrator while HOLD.
A27-01/02/03 verificados no escopo CI, não produção. A28-01/02 são observações novas deste fechamento, não FINDs canônicos. Sem waiver de Squawk. Cinco lacunas de autoridade e nove bindings históricos são classificações sobrepostas, não contagens somáveis de riscos.

## 7. Evidências e testes
Baseline 2ef88f8f910d18313b29327a817952f3d359d8fc: CI principal [46141492445](https://github.com/IndiciumFIN/swift-honey-cactus-sail/actions/runs/46141492445), 537 +149 = 686 pass, 8 skip, 0 fail; pgTAP [46141492484](https://github.com/IndiciumFIN/swift-honey-cactus-sail/actions/runs/46141492484), 9/9 auditoria transversal; catálogo [46141492414](https://github.com/IndiciumFIN/swift-honey-cactus-sail/actions/runs/46141492414) PASS com aviso SET LOCAL; Squawk [46141492427](https://github.com/IndiciumFIN/swift-honey-cactus-sail/actions/runs/46141492427) FAIL (7 grupos/8 ocorrências: 0102/0103 seis, 0130 duas). Browser 26.1 PASS navegação, não M03 específico. Nenhuma cobertura E2E de sessão real comprovada. Evidência de integração PGlite não representa banco de produção. Teste novo verifica integridade de pins e invariantes deste registro, não consulta GitHub ou atesta autoridade.
```sh
npm ci
npm run typecheck
npm test
npm run test:pgtap
npm run lint:sql
```
Executar em ambiente isolado sem DATABASE_URL/PGHOST. Squawk esperado FAIL enquanto pendências persistem; não ignorar saída. Fixar commit e versões de dependências; capturar run/job, comando, resultado, hashes e skips. Não reutilizar evidência de outro SHA como gate atual.

## 8. Implantação, rollback e recuperação — procedimento condicional, NÃO autorizado
1. Gate de liberação: resolver todos os bloqueios aplicáveis, revisar owner/service roles, E2E, assinatura e dados reais; obter autorização explícita. Não executar agora `npm run db:migrate`, não configurar chaves nem acionar deploy. A proteção atual de migração remota cobre apenas 0102/0103 pendentes.
2. Pré-implantação futura: inventariar `_migrations` por nome e hash independente, PostgreSQL/roles/RLS/constraints/órfãos e volume, conciliar ambiente/branch, backup criptografado verificado e restore ensaiado em clone isolado; verificar locks e transações, evidência e segregação. O ledger atual guarda basename, não hash; não assumir equivalência por filename.
3. Após aprovação futura, aplicar somente plano revisado e ordenado em staging, transação por arquivo (migrador atual), medir locks/timeouts e comparar catálogo/contagens, smoke/E2E e negativos; promover somente por decisão autenticada registrada. Catálogo atual não comprova timeouts devido SET LOCAL fora de transação. Não executar SQL histórico fora de controle.
4. Falha: interromper promoção, registrar evidências e isolar acesso. Rollback de aplicação por revisão Git/artefato autorizado; não reescrever histórico, não fazer DROP/TRUNCATE de ledger nem reverter migração aplicada cegamente. Migração compensatória forward-only revisada após dependências e backup; se recuperação de dados necessária, restore testado em ambiente isolado, reconciliar evidências e decidir cutover. Proibir perda silenciosa de eventos de auditoria. Não há RTO/RPO homologados; medir e aprovar antes de liberar.
5. Pós-implantação futura: reconciliar hashes, papéis e decisões; revogar chaves comprometidas, monitorar drift, alertar falhas, validar rollback. Enquanto HOLD, manter todas as transições operacionais bloqueadas pelo escopo candidato.

## 9. Versionamento e entrega
- Candidate.19 — Bloqueio legado: [documento](../versionamento/0.1.0-candidate.19.md).
- Candidate.20 — Reconciliação de fontes: [documento](../versionamento/0.1.0-candidate.20.md).
- Candidate.21 — FIND TASK WO: [documento](../versionamento/0.1.0-candidate.21.md).
- Candidate.22 — Manifest Registry: [documento](../versionamento/0.1.0-candidate.22.md).
- Candidate.23 — Policy Bundle Registry: [documento](../versionamento/0.1.0-candidate.23.md).
- Candidate.24 — Validator Evidence Registry: [documento](../versionamento/0.1.0-candidate.24.md).
- Candidate.25 — Context Resolver V2: [documento](../versionamento/0.1.0-candidate.25.md).
- Candidate.26 — Integração administrativa: [documento](../versionamento/0.1.0-candidate.26.md).
- Candidate.27 — Auditoria transversal: [documento](../versionamento/0.1.0-candidate.27.md).
- Candidate.28 — Consolidação técnica: [documento](../versionamento/0.1.0-candidate.28.md).
Registro de fechamento: `registers/governance/pmokernel-cycle-closure.candidate.v1.json`; contém pins de 46 arquivos do baseline, resultados CI, 3 achados verificados no escopo e 12 abertos. `scripts/pmokernel-cycle-closure.test.mjs` verifica pins e consistência interna. Não altera snapshots, baseline Squawk ou permissões. Estado global permanece HOLD. Próximo ciclo: remediação por evidência e não nova admissão por percentual.
