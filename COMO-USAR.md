# Como usar este repositório

Repositório vigente: `IndiciumFIN/swift-honey-cactus-sail`.
Não publicar em `IndiciumFIN/dev-chatgpt-workspace`. O script
`tools/publicar-workspace.ps1` ainda aponta para aquele remoto antigo e não é
o procedimento desta `main`.

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
```

`npm test` executa a lista Node de `package.json`. Não descobre `tests/test_*.py`.
`npm run typecheck` cobre `src/` e `server/`, não o acervo.

## O que tem dentro

| Pasta | O que é |
|---|---|
| `src/` | aplicação. Rotas em `src/routes/`, componentes em `src/components/`, lógica em `src/lib/` |
| `public/` | imagens, marca e PWA |
| `scripts/` | gates e auditores |
| `contracts/` | contratos e pacotes CKO |
| `registers/` | registros e decisões. Não são, sozinhos, admissão do Kernel |
| `audit/` `audit-run/` `audit-evidence/` | evidência de execução |
| `docs/PENDENCIAS.md` | pendências medidas |

## Auth e banco

O login fica desligado enquanto `VITE_AUTH_ENABLED` não for exatamente `true`.
Sem `DATABASE_URL`, `getSql()` abre o PostgreSQL embutido e aplica `migrations/`.
Com `DATABASE_URL`, a conexão é o Postgres remoto. Não há `DB_ENABLED = false`
em `src/lib/db.ts`.

Conteúdo clínico sem fonte declarada não entra no índice. A Aldrete está em
`candidateTools`, com `publicacao: "candidata"`. `md_gate` fechado não vira
`RELEASED`. Isso não é homologação: os gates não foram executados por este texto.

## Gates que importam

```bash
node scripts/check-generated-fresh.mjs
node scripts/check-cko-packages.mjs
node scripts/check-contract-coverage.mjs
```

`check-generated-fresh` compara o artefato gerado com o código.
`check-cko-packages` confere os bytes dos pacotes CKO com o hash declarado.
`check-contract-coverage` exige entidade para contrato e contrato para entidade.
Nenhum dos três, sozinho, autoriza publicação.

## Ao commitar

O commit registra a mudança. O register registra a decisão. Os dois não se
substituem. Não inventar contagem de teste nem de migration no texto do commit.
