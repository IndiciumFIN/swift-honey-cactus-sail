# Plataforma — documentação técnica

Estado desta mesa em 28/11/2026. Descreve o que o código abre. Não é homologação clínica, não é publicação de produção e não substitui [docs/console-administrativo.md](../console-administrativo.md).

## 1. O que a plataforma é

Calculadoras de Enfermagem nesta branch é um site público de escalas, calculadoras e conteúdos, mais duas áreas separadas:

| Superfície | Rota | Quem usa | O que faz |
|---|---|---|---|
| Pública | `/`, `/secao/$slug`, `/ferramentas/$slug`, `/blog/$slug` | Qualquer visitante | Lê e calcula o que está no ar |
| Entrada | `/login` | Quem clica em Entrar | Separa as áreas. Não confere senha neste ambiente |
| Assinante | `/assinante` | Consumo | Lê o publicado e a comunidade |
| Administrador | `/admin` | Fonte | Mesa M01–M22 |

A autenticação real fica atrás de `VITE_AUTH_ENABLED=true` em [src/lib/auth/client.ts](../../src/lib/auth/client.ts). Com o valor atual `false`, `AreaGuard` abre as duas áreas sem sessão. A tela de login declara isso e não envia formulário.

## 2. Camadas

A leitura vai da superfície para a fonte. Uma camada não inventa a anterior.

| Camada | Onde está | Contrato |
|---|---|---|
| Superfície | `src/routes`, `src/components/site` | Rota, rótulo e botão. Não grava fórmula |
| Conteúdo publicado | `src/lib/content`, catálogo | Capa, texto e ferramenta que o visitante vê |
| Fonte | `source_tool` e mesas em `/admin` | Título, resumo, publicado. A fórmula não muda na mesa |
| Governança | políticas, fila, dicionário, ordens | Registro do que foi clicado. Não certifica norma |
| Autenticação | Better Auth, desligada aqui | Quando ligada, o papel escolhe `/admin` ou `/assinante` |

## 3. Entrada sem sessão

Arquivo: [src/routes/login.tsx](../../src/routes/login.tsx).

- **01 · Área do assinante** abre `/assinante`.
- **02 · Área do administrador** abre `/admin`.
- **Continuar sem entrar** volta ao site público.
- O texto de estado permanece: a autenticação está desligada e o site público abre sem entrar.
- Com autenticação ligada, a mesma rota mostra o painel real (`SignInPanel`) e segue para `/sessao`. Esse painel não aparece enquanto `authEnabled` é falso.

O botão Entrar do cabeçalho aponta para `/login`. Não escolhe a área sozinho.

## 4. O que esta plataforma não faz

- Não cobra assinatura e não guarda cartão.
- Não trata a tela de login como prova de identidade.
- Não promove conteúdo clínico por ter aparecido no ar.
- Não executa suíte de teste a partir da mesa administrativa.
- Não faz deploy a partir de M15.

## 5. Ordem de leitura

1. Este arquivo.
2. [01-administrador.md](01-administrador.md)
3. [02-assinante.md](02-assinante.md)
4. [03-publica.md](03-publica.md)
