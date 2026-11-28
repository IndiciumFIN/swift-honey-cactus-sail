# Paridade CKO x branch-bibliotecas

Gerado por `scripts/audit-cko-parity.mjs`. Nao editavel a mao.

| Estado | Schemas |
|---|---|
| **IMPLEMENTADO** | 55 |
| **PARCIAL** | 0 |
| **DECLARADO-MORTO** | 1 |
| **AUSENTE** | 0 |

> IMPLEMENTADO = todo campo declarado e lido por um consumidor.
> DECLARADO-MORTO = o campo existe no tipo e nenhum consumidor o le.
> `declarados mas nunca lidos` e a lista do trabalho real.

| Schema CKO | Tipo nosso | Estado | decl | impl | nunca lidos |
|---|---|---|---|---|---|
| `media_asset` | `BrandAsset` | DECLARADO-MORTO | 0 | 0 | — |
| `accessibility` | `AcessibilidadeContrato` | IMPLEMENTADO | 13 | 13 | — |
| `advertising` | `PublicidadeContrato` | IMPLEMENTADO | 13 | 13 | — |
| `agent` | `AgenteContrato` | IMPLEMENTADO | 13 | 13 | — |
| `analytics_event` | `EventoAnalyticsContrato` | IMPLEMENTADO | 11 | 11 | — |
| `applicability` | `AplicabilidadeContrato` | IMPLEMENTADO | 12 | 12 | — |
| `assessment_item` | `ItemAvaliacaoContrato` | IMPLEMENTADO | 13 | 13 | — |
| `audit_evidence` | `EvidenciaAuditoriaContrato` | IMPLEMENTADO | 14 | 14 | — |
| `authority_binding` | `AuthorityBinding` | IMPLEMENTADO | 15 | 15 | — |
| `canonical_object` | `ObjetoCanonicoContrato` | IMPLEMENTADO | 12 | 12 | — |
| `claim` | `AfirmacaoContrato` | IMPLEMENTADO | 13 | 13 | — |
| `clinical_result` | `ResultadoContrato` | IMPLEMENTADO | 14 | 14 | — |
| `clinical_rule` | `RegraClinica` | IMPLEMENTADO | 13 | 13 | — |
| `component` | `ComponenteContrato` | IMPLEMENTADO | 16 | 16 | — |
| `design_adapter` | `AdaptadorDesignContrato` | IMPLEMENTADO | 10 | 10 | — |
| `device` | `DispositivoContrato` | IMPLEMENTADO | 13 | 13 | — |
| `export_profile` | `PerfilExportacaoContrato` | IMPLEMENTADO | 13 | 13 | — |
| `field_definition` | `CampoDefinido` | IMPLEMENTADO | 16 | 16 | — |
| `find` | `FindContrato` | IMPLEMENTADO | 12 | 12 | — |
| `formula` | `FormulaContrato` | IMPLEMENTADO | 16 | 16 | — |
| `i18n` | `I18nContrato` | IMPLEMENTADO | 12 | 12 | — |
| `inference` | `InferenciaContrato` | IMPLEMENTADO | 12 | 12 | — |
| `interpretation` | `InterpretacaoContrato` | IMPLEMENTADO | 14 | 14 | — |
| `laboratory_exam` | `ExameLaboratorialContrato` | IMPLEMENTADO | 13 | 13 | — |
| `learning_resource` | `RecursoAprendizagemContrato` | IMPLEMENTADO | 13 | 13 | — |
| `library` | `BibliotecaContrato` | IMPLEMENTADO | 13 | 13 | — |
| `measurement` | `MedicaoContrato` | IMPLEMENTADO | 11 | 11 | — |
| `medication` | `MedicamentoContrato` | IMPLEMENTADO | 14 | 14 | — |
| `metadata_seo` | `MetadadoSeoContrato` | IMPLEMENTADO | 14 | 14 | — |
| `monitoring` | `MonitoramentoContrato` | IMPLEMENTADO | 13 | 13 | — |
| `performance_budget` | `OrcamentoPerformanceContrato` | IMPLEMENTADO | 13 | 13 | — |
| `privacy` | `PrivacidadeContrato` | IMPLEMENTADO | 11 | 11 | — |
| `procedure` | `ProcedimentoContrato` | IMPLEMENTADO | 13 | 13 | — |
| `projection` | `ProjecaoContrato` | IMPLEMENTADO | 12 | 12 | — |
| `protocol` | `ProtocoloContrato` | IMPLEMENTADO | 13 | 13 | — |
| `publication` | `PublicacaoContrato` | IMPLEMENTADO | 12 | 12 | — |
| `reference` | `ReferenciaContrato` | IMPLEMENTADO | 13 | 13 | — |
| `relation` | `RelacaoContrato` | IMPLEMENTADO | 11 | 11 | — |
| `release_gate` | `ReleaseGateContrato` | IMPLEMENTADO | 12 | 12 | — |
| `research_method` | `MetodoPesquisaContrato` | IMPLEMENTADO | 14 | 14 | — |
| `risk_control` | `ControleRiscoContrato` | IMPLEMENTADO | 14 | 14 | — |
| `route` | `RotaContrato` | IMPLEMENTADO | 12 | 12 | — |
| `runtime_test` | `RuntimeTestContrato` | IMPLEMENTADO | 14 | 14 | — |
| `safety_check` | `ChecagemSegurancaContrato` | IMPLEMENTADO | 12 | 12 | — |
| `search_index` | `IndiceBuscaContrato` | IMPLEMENTADO | 11 | 11 | — |
| `source` | `FonteNormativa` | IMPLEMENTADO | 19 | 19 | — |
| `state_machine` | `MaquinaEstadoContrato` | IMPLEMENTADO | 10 | 10 | — |
| `task` | `TarefaContrato` | IMPLEMENTADO | 14 | 14 | — |
| `terminology` | `TerminologiaContrato` | IMPLEMENTADO | 13 | 13 | — |
| `tool` | `ToolContrato` | IMPLEMENTADO | 34 | 34 | — |
| `ui_interaction` | `InteracaoUiContrato` | IMPLEMENTADO | 13 | 13 | — |
| `user_state` | `EstadoUsuarioContrato` | IMPLEMENTADO | 10 | 10 | — |
| `vaccine` | `VacinaContrato` | IMPLEMENTADO | 13 | 13 | — |
| `visualization` | `VisualizacaoContrato` | IMPLEMENTADO | 13 | 13 | — |
| `work_order` | `OrdemTrabalhoContrato` | IMPLEMENTADO | 13 | 13 | — |
| `workflow` | `FluxoContrato` | IMPLEMENTADO | 10 | 10 | — |
