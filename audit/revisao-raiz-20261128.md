# Revisão técnica da raiz — arquivo por arquivo

**Onde fica:** auditoria. Não é o documento de TI.
**Documento de TI já existente:** `it-book/docs/normalizacao.md` (2FN e 3FN). Não duplicar isso aqui.
**Validade:** leitura estática de 28/11/2026 sobre o snapshot `ce5fae4`, antes da limpeza da raiz. Depois desta leitura saíram `PENDENCIAS.md`, `ANALISE-PENDENCIAS.md` e `MANIFESTO-backup.md`; o contrato de preview foi para `.grok/references/preview-contract.md`; a raiz passou a ter 23 arquivos no registro `registers/governance/root-document-register.v1.json` versão 1.0.0. Os números e os caminhos deste texto não descrevem a raiz de agora.

Repositório: IndiciumFIN/swift-honey-cactus-sail
Branch: main
Snapshot: ce5fae4edfd1bef0e162cb12d13b0ea24f688952
Data-base da leitura: 28/11/2026
Escopo: somente os arquivos regulares na raiz de `/workspace`. Diretórios não entram nesta revisão.
Natureza: revisão estática. Não é a auditoria interna formal da candidate.38.7. Nenhum teste foi executado. Nenhum arquivo da raiz foi alterado por esta revisão.


## 1. Parecer

A raiz tem 26 arquivos. Os 26 foram abertos. Vinte e cinco foram lidos por completo. `package-lock.json` foi conferido na estrutura (versão, nome, 478 pacotes, integridade de tudo o que está resolvido), não nas 7.543 linhas.

A raiz não descreve um único projeto. Há três identidades ao mesmo tempo:

- O Git e `.github_repo` apontam para `IndiciumFIN/swift-honey-cactus-sail`.
- `AGENTS.md`, `startup.sh`, `vite.config.ts` e `package.json` descrevem o sandbox de aplicativo, com preview em `0.0.0.0:8080`.
- `AGENTS.project.md`, `COMO-USAR.md`, `WORKSPACE.md` e `PENDENCIAS.md` ainda falam do backup público ou de `IndiciumFIN/dev-chatgpt-workspace`.

O código fora da raiz, usado só para testar o que a raiz afirma, mostra duas correções de fato:

- Autenticação fica desligada enquanto `VITE_AUTH_ENABLED` não for exatamente `true`. O comentário de `.env.example` diz o contrário.
- `getSql()` usa Neon se existir `DATABASE_URL` e, sem essa variável, usa PostgreSQL embutido. Não existe, em `src/lib/db.ts`, a trava `DB_ENABLED = false` nem o erro `REMOTE_INTEGRATION_BLOCKED` que `.env.example` descreve.

Documentos datados de 1º/11/2026 se declaram velhos e apontam para `docs/PENDENCIAS.md`. Esse arquivo existe e foi gerado em 28/11/2026 01:03Z. A raiz, porém, continua com números da fotografia antiga, entre eles 54 migrations. No disco há 159 arquivos `migrations/*.sql`.

Nada na raiz autoriza release, homologação clínica ou promoção de instrumento.

## 2. Inventário

| Arquivo | Bytes | Linhas | Git blob SHA-1 |
|---|---:|---:|---|
| `.env.example` | 1.006 | 26 | `4a4f5aa7ecf9eaec13a23e16646397c1b2434719` |
| `.gitattributes` | 73 | 1 | `f691bc635fbb8cb0e12eb31939bdd64612b9b1e6` |
| `.github_repo` | 36 | 1 | `2b0dfde41eff39c93831b708586726428a1e22bb` |
| `.gitignore` | 256 | 25 | `eec3709cd0746fbd9ef167952ea6c97b5aff9235` |
| `.node_modules.lock` | 0 | 0 | `da39a3ee5e6b4b0d3255bfef95601890afd80709` |
| `.nvmrc` | 3 | 1 | `a66ca4290ebaf525721fc670ea53476a15957f9e` |
| `.prettierrc` | 90 | 6 | `8c1a1f23f5f588f01b1c118f5c896e9df0dc653d` |
| `.project_id` | 36 | 1 | `a792ab9b4d7ffe8284a02ca9884ccfb4d9f45182` |
| `.squawk.toml` | 281 | 5 | `0b5ac35cd8240e871966ec0ebd931ff9c5858a82` |
| `.tbls.yml` | 1.870 | 87 | `d25cc72dd68521ffe55a2a4ea7ec771a1039bc11` |
| `.vercelignore` | 1.010 | 35 | `b5a5ad8141cbb90f195988ad3adb8bd5636654db` |
| `AGENTS.md` | 19.005 | 352 | `cd2584bc1e026b6a9eb86f7b5be6975591abc90d` |
| `AGENTS.project.md` | 4.200 | 42 | `b58c3233d751795d85c7dba70a2c2b222ac38d2a` |
| `ANALISE-PENDENCIAS.md` | 6.142 | 67 | `9cdc60d931f8a7d835687275a2ad97e697afad31` |
| `COMO-USAR.md` | 4.344 | 79 | `8913711005b1a0660c27ba75a2442dc5bd7bc2a5` |
| `eslint.config.mjs` | 1.277 | 47 | `d66c0d3d357724e917b43ea0ec1a8b740410aed3` |
| `MANIFESTO-backup.md` | 3.992 | 75 | `53275806ed24496c920e8509dcf1da922df2cf17` |
| `package-lock.json` | 268.529 | 7.543 | `65eb4df35a98143b0f471567c90c243234f68f41` |
| `package.json` | 4.464 | 103 | `9f4e85f8f6a595446789f20059a35d277b29e25d` |
| `PENDENCIAS.md` | 3.394 | 64 | `2a4b46f96ee3fa2bdc01fb9362008a613f17304e` |
| `README.md` | 2.474 | 54 | `4362f604a2f53b01e2141ebc4899c8bfddfb80e4` |
| `startup.sh` | 157 | 8 | `ec817f50dcbec31f81783e60cc79af81d02d5fc7` |
| `tsconfig.json` | 753 | 37 | `0f7bf9b8dca5b6249c5ae6af4d033c46ee6a689a` |
| `vercel.json` | 126 | 5 | `1017b3f50a3b03f334e8c05e90519d1736522ea7` |
| `vite.config.ts` | 7.741 | 209 | `51740eb7274412e67ee7fa1cb04da6fe8a1d9816` |
| `WORKSPACE.md` | 2.282 | 20 | `766d72e723f35422d8824df11d28e39f61c0fb6b` |

Os 26 blobs são distintos. Não há duplicata binária dentro da raiz. O blob vazio de `.node_modules.lock` é o blob vazio padrão do Git.

## 3. Arquivo por arquivo

### 3.1 `.env.example`

Modelo de ambiente. Não contém segredo preenchido. Manda copiar para `.env.local`.

Define `VITE_AUTH_ENABLED=false` e deixa vazios `DATABASE_URL`, `GROK_PROJECT_ID`, `GROK_CONNECTORS_URL` e `GROK_CONNECTOR_ACCESS_TOKEN`. `GROK_GATE_ORIGIN` fica em branco.

O comentário das linhas 9 e 10 diz que a ausência da variável liga o login, e que `false` é o modo atual, não um bug. O código em `src/lib/auth/server.ts` faz o oposto: a autenticação permanece desligada salvo `VITE_AUTH_ENABLED` exatamente igual a `true`. O valor `false` do exemplo coincide com o código. A frase sobre o padrão, não.

As linhas 15 a 18 dizem que o backup v271 mantém o banco desativado por `DB_ENABLED = false` em `src/lib/db.ts`, que `getSql()` lança `REMOTE_INTEGRATION_BLOCKED` e que `getPglite()` lança `DATABASE_DISABLED_LOCAL_ONLY`. Nenhuma dessas três expressões está em `src/lib/db.ts` neste snapshot. `getSql()` escolhe Neon ou PGLite. `getPglite()` só recusa quando já existe `DATABASE_URL`.

Decisão: preservar o exemplo sem segredo. Corrigir o comentário para o código deste snapshot. Não tratar o arquivo como trava de banco.

### 3.2 `.gitattributes`

Uma linha: `audit-evidence/transversal-acquisition/snapshots/20261024/** -text -diff`.

Impede que o Git trate aquele snapshot como texto e o mostre no diff. Não há regra de fim de linha, de binário geral nem de arquivo gerado. O restante do acervo entra no diff normal.

Decisão: manter. Não expandir a regra sem inventário do que mais é binário ou gerado.

### 3.3 `.github_repo`

Conteúdo integral: `IndiciumFIN/swift-honey-cactus-sail`.

Coincide com `git remote get-url origin`. Não coincide com `COMO-USAR.md` nem com `WORKSPACE.md`, que ainda nomeiam `IndiciumFIN/dev-chatgpt-workspace`.

Decisão: esta é a identidade Git atual da mesa. Os outros textos são históricos até serem reconciliados.

### 3.4 `.gitignore`

Ignora `node_modules`, `.vercel`, `dist`, `build`, `.tanstack`, `.output`, `.nitro`, `coverage`, `*.tsbuildinfo`, `.env`, `.env.*` com exceção de `.env.example`, logs, zip, `.DS_Store`, `attachments`, `screenshots`, `intake/mirrors`, `intake/objetos`, cache Python, `docs/db` e `artifacts/calculadoras-smart-bruto.dump`.

Não ignora `.project_id`. Não ignora `audit-evidence`. O `.vercelignore` trata esses dois de outro modo.

Ignorar um caminho não apaga o que já está no índice nem o que existe só no disco. A presença local de `attachments` ou `screenshots` não contradiz o arquivo.

Decisão: manter. A diferença em relação ao `.vercelignore` é intencional e precisa continuar explícita.

### 3.5 `.node_modules.lock`

Arquivo vazio. SHA-1 `da39a3ee5e6b4b0d3255bfef95601890afd80709`. Não fixa versão, não trava instalação e não é o `package-lock.json`.

Decisão: não usar como controle. Qualquer decisão de dependência sai do `package.json` e do lock.

### 3.6 `.nvmrc`

Conteúdo: `22`.

É a mesma linha major de `AGENTS.md` e do script histórico `tools/publicar-workspace.ps1`. `vercel.json` não repete esse número. O workflow `security-audit-inventory.yml`, fora desta raiz, usa Node 24 num job de inventário. Há, portanto, dois Node declarados no projeto, mas não os dois neste arquivo.

Decisão: aceitar como declaração local de desenvolvimento. Não é política de produção enquanto o deploy não a fixar.

### 3.7 `.prettierrc`

Ponto e vírgula, aspas duplas, vírgula final e largura 100. O `eslint.config.mjs` desliga as regras que conflitam com o Prettier. Não há prova, nesta leitura, de que a árvore esteja formatada. `npm run format` escreve a árvore inteira. Não foi executado.

Decisão: tratar como preferência, não como evidência de conformidade de estilo.

### 3.8 `.project_id`

Um UUID, uma linha. Não é token, senha nem URL. Não está no `.gitignore`, então pode ser versionado. Não foi copiado para este documento.

Decisão: identificador de projeto. Não usar como credencial nem como prova de publicação.

### 3.9 `.squawk.toml`

PostgreSQL `16.0`, `assume_in_transaction = true`, e exclusão única da regra `require-concurrent-index-creation`. O comentário liga isso a `scripts/migrate.mjs`: cada arquivo de `migrations/` roda dentro de transação, e `CREATE INDEX CONCURRENTLY` não pode entrar nela.

A exclusão é estreita e justificada. Não desliga as outras regras. O FAIL histórico do Squawk registrado na candidate `.38.6f` não é anulado por este arquivo. O workflow `squawk.yml` só dispara quando muda migration, este arquivo, o gate ou o lock. Não foi executado aqui.

Decisão: manter a exclusão. Não ler ausência de erro neste arquivo como lint limpo.

### 3.10 `.tbls.yml`

Gera documentação em `docs/db` a partir de `TBLS_DSN`. O comentário diz que não é o dicionário e que comentários e relações virtuais ficam de fora porque substituiriam o que está no banco. A fonte declarada é `schema_column`, `schema_relation` e a migration `0069`.

Lints de comentário de tabela, comentário de coluna, índice obrigatório e contagem de colunas estão desligados. `unrelatedTable` está ligado, com 13 tabelas excluídas: `audit_event`, `color_token`, `crawl_rule`, `fundamento_pack`, `ops_record`, `phase_note`, `policy_ack`, `policy_part`, `sitemap_url`, `specialty`, `template_contract`, `template_family`, `verification`.

Há quatro viewpoints: identidade, acesso, processo e clínico. O clínico lista `source_tool`, `tool_formula` e `tool_formula_step`, e diz que não inclui dado de paciente. `docs/db` está no `.gitignore`, então o desenho gerado não entra no Git.

Decisão: visão auxiliar. Não promover o Mermaid gerado a dicionário nem a evidência de que as 13 exclusões continuam corretas.

### 3.11 `.vercelignore`

A CLI da Vercel usa este arquivo quando ele existe, e não o `.gitignore`. Exclui `node_modules`, `.vercel`, `/dist` só da raiz, `build`, fatias de `audit/` (`cleanup`, `execution`, `visual`), `audit-evidence`, `backups`, `intake/mirrors`, `intake/objetos`, `.env`, `.env.*` com exceção do exemplo, logs, coverage, zip e `.DS_Store`.

O comentário diz para não excluir `audit/` inteiro, porque `check-context-invariants` usa essas fontes. `verify-bibliotecas.yml` simula essa exclusão e falha se arquivos críticos de baseline e de tokens CKO forem apanhados. Essa simulação não foi repetida nesta revisão.

Decisão: o arquivo é um controle de upload, não de versão. A lista precisa continuar casada com os gates que leem `audit/`.

### 3.12 `AGENTS.md`

Contrato do sandbox de aplicativo, 352 linhas. Manda classificar o pedido antes de construir, deixar auth e banco desligados salvo pedido explícito de conta ou de dado durável, escutar em `0.0.0.0:8080`, manter `startup.sh`, não apagar `server/`, `public/__grok/` nem o plugin de PWA, e não criar `.env`.

Não nomeia Calculadoras de Enfermagem, CKO, Kernel nem o repositório Git. A seção de projeto diz que `AGENTS.project.md` tem a mesma prioridade. Os dois arquivos não foram reconciliados: um manda construir aplicativo; o outro manda não cruzar repositório e não herdar status.

`npm run dev` é obrigatório no lugar de chamar o Vite direto, porque `scripts/with-app-env.mjs` injeta `VITE_AUTH_ENABLED`. Isso é compatível com o código de auth lido fora da raiz.

Decisão: contrato de plataforma do sandbox. Não é política clínica e não substitui `AGENTS.project.md`. Os dois precisam de uma frase de precedência quando discordarem.

### 3.13 `AGENTS.project.md`

Cadeado de contexto, 42 linhas, backup público parcialmente homologado entregue em 19/10/2026. Diz que a árvore é independente, não é o repositório IndiciumFIN, não é o repo governado CE-00/CE-06 e não é o alvo do crosswalk.

Dez invariantes: usar só o ZIP original e o derivado `ce-audit-work`; não cruzar outro repositório sem ordem nova; não importar status de conversa anterior; PASS só com comando, escopo, hora e resultado; não inventar inventário; dado local sem dado de paciente nem credencial; admin local sem login não é autorização de servidor; limpeza destrutiva exige manifesto e recuperação; página sem contrato é achado; crosswalk por último.

Também manda ler `agents/normativos-licenciados.md` antes de norma licenciada, sem copiar texto protegido e sem inventar código de evidência. Essa instrução não cria política admitida pelo Kernel.

O arquivo não foi atualizado para `swift-honey-cactus-sail`. Segui-lo ao pé da letra impediria a comparação com o remoto que o próprio dono pediu nesta mesa. A ordem direta desta conversa prevalece sobre o invariante 2 para a leitura já feita. Não prevalece para merge, push ou promoção.

Decisão: preservar os invariantes de evidência e de conteúdo clínico. Marcar a identidade do arquivo como desatualizada. Não apagar o cadeado.

### 3.14 `ANALISE-PENDENCIAS.md`

Fotografia de 01/11/2026. A primeira frase avisa que não é a lista atual e aponta `docs/PENDENCIAS.md`.

O que ele afirma e ele mesmo considera vencido: 54 migrations; o teste do dicionário parando em `0034_ops_record.sql`. O restante fica como registro do dia. A autorização humana de continuar não vira homologação. `admit()` recusa aprovador `kernel`.

Sete camadas são narradas com números daquele disco: 56 schemas de mesmo nome e bytes diferentes, PRs 31 e 32 abertas em `dev-chatgpt-workspace`, ausência de `ROW LEVEL SECURITY` naquele texto, 2.986 caminhos em `idioma/consolidado-19`. Não reproduzi esses números neste snapshot. O número de migrations já não vale: há 159 arquivos SQL.

Decisão: arquivo histórico. Não usar como denominador. Não duplicar os achados dele como se fossem novos.

### 3.15 `COMO-USAR.md`

Guia operacional. Três comandos: `npm ci`, `npm run dev`, `npm run build:spa`. Diz que o build materializa 52 rotas. Não conferi a contagem de rotas nesta revisão.

A tabela de pastas ainda descreve `docs/PENDENCIAS.md` como lista de 54 itens. O arquivo medido em `docs/PENDENCIAS.md` não é essa lista de 54.

O destino de escrita exclusivo continua `IndiciumFIN/dev-chatgpt-workspace`, remoto vazio, branch local histórica `dev/bibliotecas`, push pela `tools/publicar-workspace.ps1`. Isso não descreve o remoto atual.

Diz que `npm test` tem 200 testes e que `audit-execution-gates.mjs` tem 12 gates. Não executei nenhum dos dois. O script `test` do `package.json` não inclui `python3 -m unittest` em `tests/`.

Linhas 68 a 74: login permanece desligado; banco local fica ligado sem `DATABASE_URL`; documentos que ainda dizem `DB_ENABLED = false` descrevem o backup, não este runtime; conteúdo clínico sem fonte fica candidato; Aldrete é candidata, com sete HOLDs, fora do sitemap; `md_gate` fechado. A linha 79 volta a dizer que login e banco permanecem desabilitados. As duas frases não cabem juntas.

No catálogo, Aldrete está em `candidateTools`, com `publicacao: "candidata"` e sete HOLDs mais um oitavo sobre o artigo de 1995. As cinco entradas de `tools` são Braden, Morse, Apgar, gotejamento e IMC. O manifesto antigo que mostra Braden com formulário completo não foi revisto neste arquivo.

Decisão: o parágrafo do banco local está mais perto de `db.ts` do que `.env.example`. A última frase e o destino GitHub estão velhos. Não executar o script de importação contra este remoto.

### 3.16 `eslint.config.mjs`

Configuração flat. Ignora `dist`, `.output`, `.vercel`, `.nitro`, `node_modules` e `src/routeTree.gen.ts`. Não ignora `_archive`, `intake`, `artifacts`, `registers` nem `tools`. `npm run lint` é `eslint .`. Um lint da raiz pode atravessar dezenas de milhares de arquivos que não são o aplicativo.

`no-explicit-any` está desligado. Variável não usada é aviso. Prettier entra por último para não brigar com o formato. Não foi executado.

Decisão: o desligamento de `any` enfraquece o typecheck do lint, não o `tsc`, que continua estrito. O `ignores` precisa ser reconciliado com o que de fato deve ser lintado.

### 3.17 `MANIFESTO-backup.md`

Memória do ZIP `CE_PUBLIC_BACKUP_EXECUTION_v2.7.1`. Lista correções daquele build: import de `headerLocales`, busca em 19 idiomas, logo vetorial, alvos de 44 px, chrome de 152 px, e `/ferramentas/braden` com formulário completo. Registra 7 de 7 scripts de cabeçalho, 8 de 8 em `check-local-publication.mjs`, 8 pass e 3 fail em `audit-static.mjs`, e 2 erros de tipo em `db.ts`.

Nada disso foi reexecutado. Os 3 fail nomeados (`admin-controls-clinical-content`, `has-tool-engine-unit-tests`, `has-runtime-visual-evidence`) podem ter deixado de existir. Não afirmo que continuam, nem que foram fechados.

A linha de Braden com formulário completo descreve aquele build. No catálogo deste snapshot Braden está no array `tools`, isto é, entre as cinco publicadas no código, não em `candidateTools`. Isso não é licença, não é homologação e não foi provado no browser nesta revisão. O manifesto não pode ser citado como estado de `ce5fae4`.

Decisão: preservar como medição histórica. Não usar a tabela do Chromium como evidência atual.

### 3.18 `package-lock.json`

lockfileVersion 3. Nome `app-builder-workspace`. 478 entradas em `packages`. 56 dependências diretas na raiz do lock. `@tanstack/react-start` resolvido em `1.168.60`. `better-auth` resolvido em `1.7.15`. Nenhum pacote resolvido sem campo `integrity`.

Não li as 7.543 linhas. Não rodei `npm ci` nem `npm audit`. A versão do TanStack Start no lock não está abaixo de `1.168.60`.

Decisão: o lock é o controle de integridade das dependências. O arquivo vazio `.node_modules.lock` não o substitui.

### 3.19 `package.json`

Nome `app-builder-workspace`, privado, `"type": "module"`. Override de `nf3` em `0.3.17`.

Scripts que importam para a revisão:

- `dev` e `build` passam por `scripts/with-app-env.mjs`.
- `typecheck` é `tsc --noEmit`.
- `test` encadeia testes Node de `scripts/**/*.test.mjs` e uma lista explícita em `src/`. Não há `tests/test_*.py`.
- `lint:sql` chama `scripts/squawk-gate.mjs`.
- `test:pgtap` chama `scripts/pgtap-run.mjs`.

Dependências de runtime incluem React 19, Vite 8, TanStack Start `^1.168.60`, TanStack Router `^1.170.0`, Nitro beta `3.0.260610-beta`, Better Auth `1.7.15`, PGLite, `pg`, Zod 4 e Tailwind 4. O install de deploy, em `vercel.json`, omite `devDependencies`. ESLint, Prettier, Squawk, Playwright e pgTAP de desenvolvimento não entram nesse install.

Decisão: o nome do pacote não é o nome do produto clínico. O script de teste não é a suíte Python. Não interpretar um `npm test` verde, mesmo que ocorra, como execução dos 32 métodos de `tests/`.

### 3.20 `PENDENCIAS.md`

Fotografia de 1º/11/2026 da branch `grook_10_26`, base `bb08b21f`. A primeira frase avisa que não é a lista atual. A base desta mesa é `ce5fae4e`.

Conteúdo declarado e não inventado aqui: cadernos de 50 questões só como título; Vila do Cuidado como piloto; PDF em `/modelos/pdf` como molde; ficha do coração sem revisão científica de vascularização, inervação e referência; outros sistemas de anatomia com prancha e sem ficha. Rotas de kids, bolsas, vagas, residências, cursos SUS, oportunidades e concursos fora do menu. Gravação de estúdio, fórum, currículo e pesquisa no navegador.

A comparação com `canonical/local-20261101` é daquele dia: 15.413 arquivos a mais, sem ancestral comum. Não recontei.

Decisão: pendências editoriais e de rota continuam hipóteses até serem medidas de novo contra `docs/PENDENCIAS.md` e contra as rotas deste commit. Não marcar como fechadas.

### 3.21 `README.md`

Descreve workspace de publicação da família Calculadoras de Enfermagem: `src/`, `contracts/`, `registers/`, auditorias e `scripts/`. Política escrita: auth desligada, banco local ligado, remoto só com `DATABASE_URL`, clínico fora do índice até fonte e validação humanas, `md_gate` fechado.

Isso está mais perto de `db.ts` e de `auth/server.ts` do que `.env.example` e do que a última frase de `COMO-USAR.md`. Não cita `swift-honey-cactus-sail`. Manda `npm ci`, typecheck, test e `build:spa` antes de publicar. Nenhum desses comandos rodou nesta revisão.

Decisão: visão geral utilizável, desde que não seja lida como atestado de que os gates passaram em `ce5fae4`.

### 3.22 `startup.sh`

Oito linhas. Entra em `/workspace`, testa `http://127.0.0.1:8080/` por um segundo e, se ninguém responde, sobe `npm run dev` em background, com log em `/tmp/dev-server.log`. Sai 0 nos dois caminhos. Não exporta segredo. É idempotente.

Não espera o servidor ficar saudável depois de lançá-lo. Se o processo cair em seguida, o script já terminou com sucesso. O probe é em loopback; o Vite, em `vite.config.ts`, escuta em `0.0.0.0:8080`. As duas escolhas são compatíveis.

Decisão: o arquivo cumpre o contrato de retomada do sandbox. Sucesso do script não é prova de que a aplicação subiu.

### 3.23 `tsconfig.json`

Alvo ES2022, `strict`, `noEmit`, JSX react, módulo bundler. Inclui só `src` e `server`. Alias `@/*` para `./src/*`. `allowJs` e `checkJs` existem porque `src/lib/db.ts` importa `scripts/migration-plan.mjs`. `skipLibCheck` está ligado.

`tools/`, `scripts/` na maior parte, `tests/` e os workflows ficam fora do `tsc`, salvo o que `src` importa. Um typecheck verde não cobre o esqueleto em `tools/experience-skeleton`.

Decisão: o recorte é explícito. Não apresentá-lo como typecheck do repositório inteiro.

### 3.24 `vercel.json`

Cinco linhas. `framework` nulo. Build `npm run build`. Install `npm install --omit=dev --no-audit --no-fund`. Não fixa Node, região, cabeçalho de segurança nem redirect.

Omitir devDependencies tira o ferramental de teste do install de deploy. `--no-audit` não consulta advisory nessa instalação. O workflow de inventário de segurança, fora da raiz, também não falha o job quando o audit acha algo, e nem dispara pela mudança do lock.

Decisão: configuração mínima de build. Não é política de segurança do deploy.

### 3.25 `vite.config.ts`

Dev em `0.0.0.0:8080` com porta estrita. Preview em `127.0.0.1:8081`. Plugins, nesta ordem: bootstrap do PGLite se houver migration, popup `/auth/popup` antes do TanStack, ambiente do aplicativo, PWA, Tailwind, TanStack Start, Nitro só em build ou preview com `serverDir: ./server`, e React.

O bootstrap chama `ensureDbReady` de `src/lib/db.ts` e relança o erro. Um banco que não sobe derruba o dev server. O popup existe mesmo com a documentação de login desligado. Ele só se aplica ao `serve`, não ao deploy. Copia `pglite.data`, `pglite.wasm` e `initdb.wasm` para a função da Vercel quando o diretório de funções existe. Se o diretório não existe, a função retorna sem erro.

Não executei o Vite.

Decisão: contrato de preview intacto. A existência do popup não liga a autenticação. A existência do bootstrap não prova que as 159 migrations aplicam.

### 3.26 `WORKSPACE.md`

Contrato de operação do workspace ChatGPT. Destino único de escrita: `IndiciumFIN/dev-chatgpt-workspace`, privado, `main` inicialmente vazia, sem branch remota adicional, sem `--force`, sem deploy automático. O estado inicial seria a importação de `branch-bibliotecas`. Aponta `tools/publicar-workspace.ps1` e os documentos de 23/10/2026.

Esse destino não é o remoto desta mesa. A `main` não está vazia. O script, já lido em etapa anterior, recusa remoto com commits e aponta para o repositório antigo.

Decisão: política histórica de importação. Não é autorização para escrever em outro repositório nem para republicar esta `main`.

## 4. O que a raiz afirma e o código mostra

| Afirmação na raiz | Onde | O que o código deste snapshot mostra |
|---|---|---|
| Sem a variável, o login fica ligado | `.env.example` | `src/lib/auth/server.ts`: desligado salvo `true` |
| `DB_ENABLED = false` e `REMOTE_INTEGRATION_BLOCKED` | `.env.example` | Não estão em `src/lib/db.ts` |
| Banco local ligado sem `DATABASE_URL` | `COMO-USAR.md`, `README.md` | `getSql()` cai no PGLite |
| Banco permanece desabilitado | última frase de `COMO-USAR.md` | Contradiz `db.ts` e o próprio guia |
| 54 migrations | `ANALISE-PENDENCIAS.md` | 159 arquivos `migrations/*.sql` |
| Destino `dev-chatgpt-workspace` | `COMO-USAR.md`, `WORKSPACE.md` | Remoto é `swift-honey-cactus-sail` |
| Aldrete candidata, sete HOLDs | `COMO-USAR.md` | Está em `candidateTools`, com `publicacao: "candidata"` e a lista de holds |
| Braden com formulário no build antigo | `MANIFESTO-backup.md` | Braden está em `tools`, entre as cinco do array publicado no código. Sem ensaio de browser |
| `npm test` cobre a suíte | `COMO-USAR.md` | O script não inclui `tests/test_*.py` |
| Typecheck do projeto | `package.json` | `tsconfig` inclui só `src` e `server` |

## 5. Normativos

Não li o texto integral licenciado de norma ISO, ABNT, COSO ou ISACA. Não atribuo violação de cláusula. As fontes abaixo só justificam o que esta revisão olhou.

| Fonte | Uso nesta revisão |
|---|---|
| Lei 13.709/2018, art. 46 | A raiz não trata prontuário. O invariante de `AGENTS.project.md` que proíbe dado de paciente no armazenamento local é o controle interno correspondente. Não concluí infração. |
| Lei 9.610/1998 | Nenhum arquivo da raiz copia norma. O manifesto e a análise não são licença para republicar instrumento. |
| Documentação do PostgreSQL 16 | `.squawk.toml` declara essa versão e assume transação. Isso não prova que as 159 migrations aplicam. |
| Documentação do Node e do npm | `.nvmrc` e o lock são declarações. Não substituem `npm ci` executado. |
| Documentação do GitHub Actions e da Vercel | `.vercelignore` e `vercel.json` mudam o que sobe. Não foram ensaiados aqui. |
| ISO/IEC/IEEE 29119, ISO/IEC 25010, ISO/IEC 25012, ISO 15489, ISO/IEC 11179 | Candidatas a processo de teste, qualidade, dado, registro e metadado. Sem texto licenciado, ficam como matriz, não como achado. |
| WCAG 2.2, critério 2.5.8 | O manifesto cita alvo de 44 px e uma isenção de link inline. É medição antiga, não reteste. |

## 6. Pontos consolidados

| Nº | Descrição | Prioridade proposta |
|---|---|---|
| 01 | Três identidades de repositório na mesma raiz | P0 |
| 02 | `.env.example` descreve trava de banco que `db.ts` não tem | P0 |
| 03 | Comentário de auth invertido em relação a `auth/server.ts` | P1 |
| 04 | `COMO-USAR.md` afirma, na última frase, que o banco permanece desabilitado | P1 |
| 05 | Contagens de 1º/11 usadas como se fossem o disco de `ce5fae4` | P1 |
| 06 | `npm test` e o `tsconfig` não cobrem o que os guias sugerem | P1 |
| 07 | Braden no array `tools` e, no manifesto, tratada como página já medida | P1, sem ensaio |
| 08 | ESLint sem ignore do acervo histórico, com `any` desligado | P2 |
| 09 | Deploy sem Node fixo, sem audit no install e sem devDependencies | P2 |
| 10 | `.node_modules.lock` vazio ao lado de um lock real | P2 |

Estes números são ordinais desta revisão. Não são identificadores oficiais de FIND. Vários repetem, na raiz, a causa já vista em `.github`: identidade histórica não reconciliada.

## 7. Status

| Indicador | Resultado |
|---|---|
| Arquivos da raiz | 26 |
| Abertos | 26/26 |
| Lidos por completo | 25/26 |
| Lock conferido na estrutura | sim |
| Duplicata binária na raiz | 0 |
| Testes executados | NOT RUN |
| Build | NOT RUN |
| Typecheck | NOT RUN |
| Alteração nos 26 arquivos | nenhuma |
| Este documento | arquivo novo, local, não commitado |

A raiz está lida. O projeto não está. Fora dela permanecem 17.929 arquivos em 32 diretórios, sem `node_modules` e sem `.git`.
