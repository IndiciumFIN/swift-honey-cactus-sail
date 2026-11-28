# Área do assinante — documentação técnica e plano

Rota: `/assinante`. Componente: [src/routes/assinante.tsx](../../src/routes/assinante.tsx) → `AreaGuard allow="member"` → `AssinanteHome`.

Ferramenta da área: `/assinante/ferramentas/$slug`.

## 1. Função

A área consome a fonte. Ela não edita fórmula, não troca papel e não abre a mesa M01–M22.

A barra mostra **Área do assinante**, o selo **Consome a fonte publicada**, **Comunidade** e **Trocar área**. Não há atalho para `/admin`.

## 2. O que a tela abre hoje

| Bloco | Origem | Limite |
|---|---|---|
| Lista publicada | `readCatalog()` filtrado por `published` | Vazio se a fonte não publicou nada. Não inventa capa |
| Ferramenta | `/assinante/ferramentas/$slug` | A mesma conta da ferramenta pública, dentro da moldura da área |
| Comunidade | `CommunityBoard` | Recado de estudo. Não aceita nome, idade ou leito como conteúdo de paciente |
| Plano | fila em `community.functions` | Pedido e decisão existem na função. A tela de login não cobra |

A comunidade fica bloqueada quando a função devolve `locked`. O erro da leitura aparece na tela. Não há recado fabricado.

## 3. O que o assinante não recebe

- Mesa administrativa.
- Troca do próprio papel.
- Publicar ou despublicar instrumento.
- Texto clínico que a fonte não guardou.
- Sessão, quando a autenticação está desligada. A porta em `/login` só escolhe a área.

## 4. Plano

| Fase | Entrega | Pronto quando |
|---|---|---|
| S1 | Porta própria em `/login` | Entrar não cai direto na área |
| S2 | Lista só do publicado | Item sem `published` não aparece |
| S3 | Ferramenta na moldura | A conta é a da rota pública, sem segunda fórmula |
| S4 | Comunidade com trava | Recado sem dado de paciente; moderação continua na função de administrador |
| S5 | Papel real | Com autenticação ligada, quem não tem papel volta a `/login` |
| S6 | Benefício de plano | Só depois de existir cobrança e estado de assinatura de verdade. Hoje não existe |

## 5. Relação com o administrador

O administrador publica a capa em M08. O assinante só vê a capa publicada. Despublicar na mesa tira o item desta lista. A comunidade pode ser moderada por quem tem papel de administrador na função `decidePlan` / `hidePost`. Isso não dá ao assinante a mesa.
