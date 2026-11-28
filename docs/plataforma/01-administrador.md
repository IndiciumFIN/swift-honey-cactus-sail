# Área do administrador — documentação técnica e plano

Rota: `/admin`. Componente: [src/routes/admin.tsx](../../src/routes/admin.tsx) → `AreaGuard allow="admin"` → `AdminDesk`.

Com a autenticação desligada, a guarda não bloqueia. Com ela ligada, só o papel `admin` permanece; o assinante é enviado para `/assinante`.

## 1. Função

A área administra a fonte. Ela não é o site público e não é a área do assinante. A barra mostra **Administração**, o selo **Controle da fonte**, o atalho **Ver como assinante** e **Trocar área** (este só enquanto não há sessão).

`adminDesk()` em [src/lib/source.functions.ts](../../src/lib/source.functions.ts) lê instrumentos e pessoas. Se a chamada falha, a mesa mostra o erro e não fabrica linha.

## 2. Catálogo que a mesa abre

Sete grupos, módulos M01–M22, em [src/lib/admin-catalog.ts](../../src/lib/admin-catalog.ts). O desenho da mesa está em [docs/console-administrativo.md](../console-administrativo.md). Resumo do que cada grupo grava hoje:

| Grupo | Módulos | Mesa atual |
|---|---|---|
| G01 Estratégia e governança | M01, M02, M04, M17, M22 | Visão geral; objetivo/meta/marco; política; norma (metadado); fornecedor/contrato |
| G02 Gestão e execução | M03 | Ordem de trabalho. Portão nasce fechado. Sem kanban |
| G03 Dados e conhecimento | M05, M06, M07, M18 | Dicionário; fila local; especificação; revisão de fórmula sem alterar a conta |
| G04 Produtos e experiência | M08, M09, M10, M11 | Capa do instrumento; página; token; idioma já guardado |
| G05 Relacionamento | M12, M13 | Papel de quem já entrou; campanha gravada. Sem cobrança e sem audiência |
| G06 Tecnologia | M15, M16, M19, M20 | Release local; central de comando; lista de agentes; incidente |
| G07 Qualidade | M14, M21 | Resultado informado; achado. A suíte não roda da mesa |

Submódulo listado sem mesa continua sendo escopo, não cadastro.

## 3. Regras que a mesa já cumpre

- Aprovar é comando explícito, uma vez, com quem clicou. Item aprovado não volta a rascunho por esta tela.
- M08 muda título, resumo e se aparece no ar. Não muda fórmula.
- M12 troca papel. Não cria cobrança.
- M19 lista agente. Não dispara modelo.
- M15 grava release neste banco. Não faz deploy.

## 4. Plano até a área ficar fechada

Ordem obrigatória. Um passo não começa pulando o anterior.

| Fase | Entrega | Pronto quando |
|---|---|---|
| A1 | Entrada continua em `/login`, sem senha enquanto `authEnabled` for falso | As duas portas abrem rotas diferentes |
| A2 | Papel real | Com autenticação ligada, assinante não abre `/admin` |
| A3 | M08 e M12 estáveis | Capa publicada chega em `/assinante` e no público; troca de papel fica no registro |
| A4 | M04, M05, M06, M07 | Política, dicionário, fila e especificação apontam para o mesmo identificador |
| A5 | M14 e M18 | Revisão e portão registrados sem alterar a conta e sem parecer de certificação |
| A6 | M15 | Release gravado não dispara deploy |

Fora deste plano: kanban, telemetria ao vivo, cobrança, tradução clínica automática, admissão de átomo normativo e parecer de certificação.

## 5. Separação

O administrador pode abrir **Ver como assinante**. Isso não transforma a mesa em área de consumo. O caminho de volta é **Trocar área**, que retorna a `/login`.
