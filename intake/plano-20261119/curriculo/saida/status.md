# CKO — relatório automatizado de auditoria (NÃO é aprovação clínica)

**Baseline:** 2026-11-15 · **Revision:** \`local-20261127\`

| Indicador | Quantidade |
|---|---:|
| cofen_main | 65 |
| cofen_subareas | 80 |
| prior_programs | 114 |
| additional_title_occurrences | 174 |
| employer_ads_sample | 34 |
| role_groups | 15 |
| cofen_specialties_with_ads | 14 |
| cofen_specialties_with_no_ads_in_sample | 51 |
| microtopic_drafts_w7 | 38 |
| articles_w7 | 7 |
| questions_w7 | 59 |

**Cobertura de anúncios na amostra:** 14/65 especialidades (não é demanda nacional).
**Microaulas candidatas Work/Urg:** 38/1055 — NÃO é cobertura geral Cofen.

## Pendências geradas

- HOLD_CI: 1
- HOLD_CLINICAL: 1
- HOLD_CURRICULUM_SOURCE: 35
- HOLD_HUMAN_SEMANTIC: 65
- HOLD_MARKET_SAMPLE: 51
- HOLD_RIGHTS: 1
- HOLD_SAMPLE_DEPTH: 7
- HOLD_SECURITY: 1
- HOLD_SOURCE_VERSION: 1

## Bloqueios de release

- **HOLD_RIGHTS** — No wholesale rights/license approval for 118 Drive vs 157 Supabase sources
- **HOLD_SOURCE_VERSION** — Different microtopic registry SHA snapshots require byte-level reconciliation
- **HOLD_SECURITY** — Confirm RLS, grants and exposure for seven cko_evidence tables (historical audit)
- **HOLD_CLINICAL** — No automated human clinical or editorial approval
- **HOLD_CI** — PR #70 must pass repository protections and required Gate Agregador

## Divergências de baseline

- Nenhuma divergência numérica para as métricas monitoradas.

**Conclusão automática:** inventário auditado, pendências preservadas. NÃO promover conteúdo ou editar bases originais.
