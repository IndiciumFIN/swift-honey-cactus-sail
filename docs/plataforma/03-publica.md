# Superfície pública — documentação técnica e plano

Rotas com o shell do site. Não pedem entrada.

## 1. Função

O público lê e calcula. Não abre `/admin`. Não vê a fila de papéis. O botão **Entrar** leva a `/login`. **Assine já** leva à seção de assinatura e não cobra.

## 2. Rotas que o visitante percorre

| Rota | Papel |
|---|---|
| `/` | Início. Catálogo e atalhos |
| `/secao/$slug` | Seção: escalas, calculadoras, conteúdos |
| `/ferramentas/$slug` | Ferramenta. A conta roda no cliente a partir do contrato já gravado |
| `/blog` e `/blog/$slug` | Texto editorial, inclusive curiosidades |
| `/institucional` | Páginas institucionais |
| `/login` | Entrada sem sessão, descrita em [00-plataforma.md](00-plataforma.md) |

O cabeçalho fixa idioma, pesquisa, acessibilidade, Assine já e Entrar. A faixa não é a área do assinante.

## 3. O que “no ar” significa aqui

Um instrumento aparece na seção quando o catálogo e o vínculo da seção dizem que está no ar. Isso não é homologação. A fórmula continua a do contrato. A mesa administrativa pode mudar título, resumo e a marca de publicado. Não muda a conta.

## 4. Plano

| Fase | Entrega | Pronto quando |
|---|---|---|
| P1 | Entrada separada | Entrar abre `/login`, com as duas portas |
| P2 | Catálogo e seção | Cada ferramenta no ar abre a própria rota |
| P3 | Blog e institucional | Texto publicado tem rota e não nasce de fórmula |
| P4 | Assinatura | A página explica o plano e não coleta pagamento |
| P5 | Sessão real | Só quando `VITE_AUTH_ENABLED=true`. Até lá o aviso da entrada permanece |

## 5. Limite comum às três superfícies

Público, assinante e administrador leem a mesma fonte. Só o administrador grava. O público e o assinante não são dois catálogos. O assinante vê o recorte publicado dentro da moldura da área. O público vê o recorte marcado no ar, dentro do site.
