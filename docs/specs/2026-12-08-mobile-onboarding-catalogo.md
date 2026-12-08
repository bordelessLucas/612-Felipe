# Spec — Mobile guest: onboarding robusto + catálogo (2 fases)

**Status:** Fase 1 e Fase 2 implementadas  
**App:** `apps/mobile` (hóspede; ops fica fora destas fases)  
**Referência visual:** Airbnb (marketplace mobile) + tokens Matsu (`matsu-*`, DS v1)  
**Fontes:** [context.md](../../context.md), [apps/mobile/context.md](../../apps/mobile/context.md), [reuniao-2026-12-07.md](../reuniao-2026-12-07.md), [fluxos-estados-telas.md](../fluxos-estados-telas.md), [regras-negocio.md](../regras-negocio.md), [fundacao-auth](2026-12-07-fundacao-auth.md)  
**Data:** 2026-12-08

---

## 0. Situação atual

| Peça | Estado |
|------|--------|
| Splash → onboarding 1 tela → auth | Feito (fundação) |
| Entrar / cadastrar e-mail+senha + `users/{uid}` | Feito |
| Coleta rica de perfil hóspede | Não |
| Marketing pré-auth com imagens | Não (UI seca) |
| Catálogo / detalhe imóvel | Não (placeholder genérico pós-login) |

**Próximo passo de produto (esta spec):** enriquecer a porta de entrada do app e já exibir descoberta de imóveis no estilo Airbnb, com dados mock/placeholder até o painel admin publicar propriedades reais.

---

## 1. Mapa mental — fluxos mobile (hóspede + o que vem depois)

Visão completa para **não reinventar** checkout/check-in depois. Só **Fase 1** e **Fase 2** entram no código agora; o restante fica desenhado e linkado às telas G0x de [fluxos-estados-telas.md](../fluxos-estados-telas.md).

```mermaid
mindmap
  root((Matsu Mobile Guest))
    PreAuth
      WelcomeCarousel
      Entrar
      Cadastrar
      RecuperarSenha later
    OnboardingPerfil
      DadosPessoais
      Contato
      Documento
      Preferencias
      AceiteTermos
    Descoberta
      HomeCatalogo
      BuscaDatasHosp later
      Filtros later
      ResultadosCards
      DetalheImovel
    ReservaCompra
      SeletorDatas
      ResumoPreco
      CheckoutMP
      Confirmacao
      MinhasReservas
    Estadia
      InstrucoesCheckIn
      DuranteHospedagem
      CheckOut
      Avaliacao later
    Conta
      Perfil
      Pagamentos later
      Suporte later
```

### 1.1 Sequência alvo (guest journey)

```mermaid
flowchart LR
  A[Welcome / marketing] --> B[Auth]
  B --> C{Perfil completo?}
  C -->|não| D[Onboarding guiado]
  C -->|sim| E[Catálogo]
  D --> E
  E --> F[Detalhe imóvel]
  F --> G[Datas + preço]
  G --> H[Checkout MP]
  H --> I[Reserva confirmada]
  I --> J[Instruções check-in]
  J --> K[Estadia]
  K --> L[Check-out]
  L --> M[Ops limpeza no painel]
```

| Bloco | Telas (Gxx) | Fase desta spec |
|-------|-------------|-----------------|
| Pré-auth + auth | G09 + welcome | **1** |
| Perfil / onboarding | G10 (parcial) | **1** |
| Catálogo + detalhe | G01–G03 | **2** |
| Datas + preço | G04 | **mapa only** (stub CTA no detalhe) |
| Checkout / confirmação | G05–G06 | mapa only |
| Minhas reservas + check-in | G07–G08 | mapa only |
| Ops limpeza / chaves | P01–P06 | fora (outro epic) |

### 1.2 Fluxos futuros já imaginados (não implementar agora)

**Carrinho / compra (reserva única, não multi-item):** no Matsu o “carrinho” é o **resumo da estadia** (imóvel + noites + taxas + comissão embutida no total). Não há cesta multi-SKU; há hold de calendário em `pending_payment` (AVL-05).

1. Detalhe → escolher check-in / check-out → breakdown (PRC-04) → aceitar regras do imóvel (PROP-06) → pagar via Mercado Pago → `Reservation.confirmed` → calendário bloqueado → notificar admin/ops.  
2. **Check-in:** após confirmada, hóspede vê instruções (horário, endereço, contato Matsu / chave). Ops/admin marca check-in operacional.  
3. **Check-out (último dia):** sinaliza limpeza (lavar louça incluso — diferencial Matsu vs Airbnb); janela até próximo check-in no dashboard admin.  
4. **Cancelamento / alteração:** D07 + ledger — fora destas fases.

---

## 2. Fase 1 — Onboarding robusto + pré-auth visual

**Objetivo:** app parecer produto profissional antes e depois do login; coletar dados mínimos do hóspede de forma guiada; manter Firebase Auth da fundação.

### 2.1 Escopo

| Item | Detalhe |
|------|---------|
| Welcome / marketing | 3–4 slides full-bleed **antes** de entrar/cadastrar; copy PT-BR Matsu (short stay + concierge, H&S, pagamento na plataforma) |
| Imagens IA | Artefatos em `apps/mobile/assets/marketing/` (geradas uma vez, versionadas); não chamar API de imagem em runtime no MVP |
| Auth polish | Telas entrar/cadastrar com hierarquia visual Airbnb-like (foto/gradiente de fundo suave + card de formulário), erros claros, link entre entrar ↔ cadastrar |
| Onboarding pós-auth | Wizard 3–4 passos se `profileComplete !== true` |
| Gate | Usuário autenticado com perfil incompleto **não** cai no placeholder genérico — vai ao wizard; ao concluir → home (Fase 2: catálogo) |

### 2.2 Dados coletados (hóspede)

Persistir em `users/{uid}` (mesmo doc da fundação) + campos novos. Identificadores em inglês.

| Campo | Obrigatório Fase 1 | UI |
|-------|--------------------|-----|
| `displayName` | sim | Nome completo |
| `phone` | sim | Celular BR (E.164 ou máscara `(11) 9…`) |
| `documentType` | sim (default `cpf`) | Fixo CPF v1 |
| `documentNumber` | sim | CPF (validação dígitos; sem storage de foto doc ainda) |
| `preferredCity` | não | Texto livre / chips (ex. SP metrô / faculdade) — contexto reunião |
| `marketingOptIn` | não | Switch |
| `termsAcceptedAt` | sim | Checkbox + link placeholder termos |
| `profileComplete` | derivado | `true` só se obrigatórios OK |
| `role` | já existe | Continua `guest` no cadastro self-serve |

**Não nesta fase:** upload de documento, selfie KYC, dados bancários (owner), Mercado Pago customer id.

### 2.3 Fluxo de telas (Fase 1)

| Rota sugerida | Conteúdo |
|---------------|----------|
| `app/onboarding.tsx` | Carousel marketing (substituir tela única atual) + “Começar” / “Já tenho conta” |
| `app/(auth)/entrar.tsx` | Login polido |
| `app/(auth)/cadastrar.tsx` | Conta: e-mail, senha, confirmação; cria Auth + doc base `profileComplete: false` |
| `app/(setup)/dados.tsx` | Passo 1 — nome + telefone |
| `app/(setup)/documento.tsx` | Passo 2 — CPF |
| `app/(setup)/preferencias.tsx` | Passo 3 — cidade/preferência + termos |
| Redirect | `profileComplete` → `(app)`; senão → `(setup)` |

> Grupo de rotas: `(setup)` (não `(onboarding)`) para não colidir com `app/onboarding.tsx` (carousel welcome).

Progresso: indicador de passos (1/3…); pode “voltar”; não pular obrigatórios.

### 2.4 Critérios de aceite — Fase 1

- [x] Carousel com ≥3 slides e imagens locais em `assets/marketing/`
- [x] Copy alinhada ao posicionamento Matsu (não genérica “travel app”)
- [x] Cadastro cria user com `profileComplete: false` e redireciona ao wizard
- [x] Login de user incompleto reabre o wizard
- [x] Wizard grava campos e seta `profileComplete: true`
- [x] UI PT-BR; tokens `matsu-*`; tipografia/espaçamento DS
- [x] Sem regressão no fluxo Firebase Auth da fundação

### 2.5 Fora de escopo — Fase 1

Ops login, Google/Apple OAuth, recuperação de senha (pode link “em breve”), catálogo real, pagamento.

---

## 3. Fase 2 — Catálogo + detalhe do imóvel (placeholders)

**Objetivo:** após perfil completo, hóspede vê **home catálogo** e **detalhe** no padrão Airbnb; dados mock até Properties existirem no Firestore/admin.

### 3.1 Escopo

| Item | Detalhe |
|------|---------|
| Home catálogo | Lista vertical de cards (imagem, título, bairro/cidade, preço/noite, rating stub, chips) |
| Placeholder de foto | Gradient + ícone ou asset “sem foto” se `photos[]` vazio |
| Chip / tag | Tipo do imóvel (`apartment` \| `house` \| …) + badge **H&S** se `hsEligible` (PROP-07) |
| Detalhe | Galeria (pager), título, localização, descrição, anfitrião/Matsu note, regras da propriedade, avaliações mock, CTA sticky |
| Fonte de dados | Camada `src/features/catalog/` com adapter: **mock JSON** agora → Firestore `properties` depois (mesmo shape) |
| CTA “Reservar” | Abre bottom sheet ou tela stub “Seleção de datas em breve” (não implementa G04–G05) |

### 3.2 Modelo de card / detalhe (shape)

Alinhar a `Property` do domínio (nomes em inglês no código):

```ts
type CatalogProperty = {
  id: string
  title: string
  description: string
  propertyType: 'apartment' | 'house' | 'studio' | 'other'
  hsEligible: boolean
  city: string
  neighborhood?: string
  nightlyPriceCents: number
  currency: 'BRL'
  capacity: number
  photos: { url: string; alt?: string }[] // vazio → placeholder
  amenities: string[] // chips curtos
  houseRules: string
  hostNote?: string // “comentários do anfitrião” / Matsu concierge
  ratingAvg: number // mock 4.2–5.0
  reviewCount: number
  reviews: { id: string; authorName: string; rating: number; body: string; createdAt: string }[]
}
```

Mock: 4–8 imóveis fictícios em SP (metrô / faculdade — narrativa da reunião), misturando H&S e não-H&S.

### 3.3 UI detalhe (referência Airbnb)

Ordem de seções (uma coluna, scroll):

1. Galeria full-bleed (pager + dots; placeholder se sem foto)  
2. Título + chips (tipo, H&S) + rating · N avaliações  
3. Local (bairro · cidade) + capacidade  
4. Descrição (truncar + “mostrar mais”)  
5. Comodidades (chips, não cards decorativos)  
6. Avaliações recentes (2–3 + “ver todas” stub)  
7. Regras da propriedade  
8. Nota do anfitrião / Matsu  
9. Barra fixa inferior: preço/noite + botão **Reservar** → stub datas  

Evitar dashboard clutter; first viewport = foto dominante + título (regra visual do produto).

### 3.4 Rotas sugeridas

| Rota | Tela |
|------|------|
| `app/(app)/index.tsx` | Catálogo (substitui placeholder “logado”) |
| `app/(app)/imovel/[id].tsx` | Detalhe |
| Opcional `app/(app)/reservar/[id].tsx` | Stub “em breve” |

### 3.5 Critérios de aceite — Fase 2

- [x] Home lista mock com cards tocáveis
- [x] Detalhe com seções acima; placeholders de foto ok
- [x] Chips de tipo + H&S visíveis quando aplicável
- [x] Avaliações e regras/host note renderizam do mock
- [x] CTA Reservar não quebra — mensagem clara de próxima etapa
- [x] Adapter pronto para trocar mock → Firestore sem reescrever UI
- [x] Usuário sem `profileComplete` ainda não acessa catálogo (gate Fase 1)

**Código:** `src/features/catalog/*` · `app/(app)/index.tsx` · `app/(app)/imovel/[id].tsx` · `app/(app)/reservar/[id].tsx`

### 3.6 Fora de escopo — Fase 2

Busca por datas reais, filtros avançados, mapa, checkout MP, hold de calendário, favoritos, mensagens, publicação de imóvel (web/admin).

---

## 4. Ordem de implementação sugerida

1. Assets marketing (IA) + carousel onboarding pré-auth  
2. Polish entrar/cadastrar  
3. Grupo `(onboarding)` + campos Firestore + gate `profileComplete`  
4. Feature catalog mock + home lista  
5. Tela detalhe Airbnb-like + CTA stub  
6. Atualizar [apps/mobile/context.md](../../apps/mobile/context.md) MVP checklist  

---

## 5. Riscos / decisões abertas

| ID | Tema | Nota |
|----|------|------|
| M01 | CPF na Fase 1 | Necessário para verificação futura; se cliente pedir adiar, tornar opcional via flag |
| M02 | Termos legais | Link placeholder até texto jurídico |
| M03 | Fotos reais | Dependem de cadastro imóvel no admin (web) — mock até lá |
| M04 | Papel `ops` no mesmo app | Não misturar na home guest; deep link / role switch depois |

---

## 6. Relação com auth fundação

Não substituir [2026-12-07-fundacao-auth.md](2026-12-07-fundacao-auth.md): **estender**. Auth continua e-mail/senha Firebase; esta spec só acrescenta UX pré-auth, wizard de perfil e superfície de catálogo.
