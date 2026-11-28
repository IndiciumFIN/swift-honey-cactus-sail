# Calculadoras de Enfermagem

Repositório: `IndiciumFIN/swift-honey-cactus-sail`.

Workspace de publicação e auditoria da base pública de conteúdo clínico e
material educacional. Não é o sandbox genérico de aplicativos, embora o preview
local use `.grok/references/preview-contract.md`. A autoridade do produto está em
`AGENTS.project.md`.

## O que este repositório reúne

- aplicação e rotas em `src/`
- contratos em `contracts/`
- registros em `registers/`
- evidência em `audit/`, `audit-run/` e `audit-evidence/`
- gates em `scripts/`

## Política em vigor

- Autenticação desligada, salvo `VITE_AUTH_ENABLED=true`.
- Sem `DATABASE_URL`, o banco é o PostgreSQL embutido. Com a variável, é o remoto.
- Conteúdo clínico sem fonte e sem validação humana fica fora do índice.
- `md_gate` fechado. Verde de gate não é release nem homologação clínica.

## Onde ler

- `COMO-USAR.md` — procedimento atual
- `AGENTS.project.md` — identidade e invariantes
- `.grok/references/preview-contract.md` — contrato do preview
- `docs/PENDENCIAS.md` — pendências medidas

## Antes de publicar

```bash
npm ci
npm run typecheck
npm test
npm run build
```

Estes comandos não estão declarados como executados por este arquivo.
O install de deploy usa `npm ci --omit=dev`, não `npm install`.
