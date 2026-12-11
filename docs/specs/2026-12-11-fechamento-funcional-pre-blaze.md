# Spec — Fechamento funcional (pré-Blaze / pré-checkout ponta a ponta)

**Status:** implementado (épico A–D; épico E código MP permanece para pós-Blaze)  
**Data:** 2026-12-11  
**Projeto:** `felipe-8c2b2` (Firebase) · monorepo `612-Felipe`  
**Alinha:** [context.md](../../context.md) · [fluxos-estados-telas.md](../fluxos-estados-telas.md) · [sprints-mapeamento.md](../sprints-mapeamento.md) · reunião [07/12](../reuniao-2026-12-07.md)

---

## 1. Objetivo

Fechar **tudo que é funcional e demonstrável** antes do cliente ativar o **plano Blaze** no Firebase (necessário para Cloud Functions em produção e integração real com Mercado Pago).

Entregas desejadas nesta fase:

| Superfície | Meta |
|------------|------|
| **Painel web** (`admin` / `owner`) | Fluxos básicos gerenciais: imóveis (evoluir), reservas **sem gateway real**, operação manual/semiautomática, dashboard com KPIs reais derivados do Firestore, usuários `ops` mínimo |
| **Mobile** | Hóspede: catálogo **Firestore** + datas + reserva até `pending_payment` / confirmação **manual**; **Proprietário:** área para se cadastrar e cadastrar o **primeiro imóvel** (wizard mobile) |
| **API** | Preparar contratos e adapters MP; em produção só `health` ou emulador local até Blaze |
| **Explícito fora** | Checkout MP ponta a ponta, webhooks em prod, split automático 20/80 no gateway, push FCM em prod |

**Nota sobre “inquilinos”:** no domínio Matsu o cadastro de imóvel é papel **`owner` (proprietário / investidor)**. Esta spec trata **proprietário no mobile**; hóspede (`guest`) continua no fluxo de reserva. Se o cliente usar “inquilino” no sentido de locatário de temporada, mapear para **`guest`**.

---

## 2. Estado atual (cruzamento código × docs)

Legenda: **Feito** · **Parcial** · **Stub** · **Ausente**

### 2.1 Infra e dados

| Item | Estado | Evidência |
|------|--------|-----------|
| Monorepo web + mobile + api + shared | Feito | [arquitetura.md](../arquitetura.md) |
| Firebase Auth e-mail/senha | Feito | web `/painel/entrar`, mobile `(auth)` |
| Firestore rules `users` + `properties` | Feito (publicadas) | [firebase/firestore.rules](../../firebase/firestore.rules) |
| Hosting produção | Feito | `felipe-8c2b2.web.app` |
| Cloud Functions deploy MP | Ausente em prod | `services/api` só exporta `health` |
| Coleções `reservations`, `service_orders`, `payments`, `ledger` | Ausente | rules negam tudo exceto users/properties |
| Firebase Storage (fotos) | Ausente | imóvel usa URL texto |

### 2.2 Painel web (`apps/web`)

| Tela / módulo (ID) | Estado | Notas |
|--------------------|--------|-------|
| Auth + shell sidebar | Feito | `PanelLayout`, `RequirePanelAccess` |
| A01 Visão geral | Parcial | KPIs placeholder (`—`) |
| A02–A03 Imóveis CRUD + aprovação | Feito | [relatorio-2026-12-10](../relatorio-2026-12-10-painel-imoveis.md) |
| A04 Proprietários CRUD | Feito | admin; create com Auth secundário |
| A06 Reservas | Stub | `ModuleStubPages` |
| A07 Financeiro | Stub | depende ledger/MP |
| A09 Operação | Stub | turnover não ligado |
| A12 Usuários | Stub | master UID bootstrap |
| Marketplace web `/` | Parcial | landing mínima; catálogo no mobile |
| Owner payout / conta bancária | Ausente | D23 pendente na UI |

### 2.3 Mobile (`apps/mobile`)

| Fluxo (ID) | Estado | Notas |
|------------|--------|-------|
| Welcome + onboarding marketing | Feito | AsyncStorage |
| G09 Auth entrar/cadastrar | Feito | cadastro sempre `guest` |
| Setup perfil hóspede (`profileComplete`) | Feito | CPF, cidade, termos |
| G01–G03 Catálogo + detalhe | Parcial | **mock** via `catalogRepository` |
| G04 Datas + preço | Stub | CTA → `/reservar/[id]` |
| G05–G08 Checkout / reservas | Ausente | fora até Blaze **ou** modo manual v1 |
| Proprietário mobile | Ausente | sem rotas `(owner)` |
| Ops P01–P04 | Ausente | fora desta spec fase 1 ops |

### 2.4 API (`services/api`)

| Capacidade | Estado |
|------------|--------|
| `GET health` (v2, `southamerica-east1`) | Feito no código |
| Adapter `PaymentProvider` / MP | Ausente |
| Webhook MP idempotente | Ausente |
| Triggers `checkout.completed` → `ServiceOrder` | Ausente |
| Anti-overbooking transacional | Ausente (precisa Function ou transaction rules complexas) |

### 2.5 Shared (`packages/shared`)

| Item | Estado |
|------|--------|
| `PropertyStatus`, `PropertyType`, roles, `PLATFORM_COMMISSION_BPS` | Feito |
| Tipos `Reservation`, `Payment`, `ServiceOrder` | Ausente (criar nesta fase) |

---

## 3. Fronteira Blaze (o que bloqueia o quê)

O repositório **não documenta** o plano Firebase; esta seção registra a **dependência de engenharia** alinhada à arquitetura ([arquitetura.md](../arquitetura.md), [eventos](../eventos-notificacoes-integracoes.md)).

### 3.1 Exige plano Blaze (ou equivalente faturado) + credenciais MP

| Capacidade | Motivo |
|------------|--------|
| Deploy **Cloud Functions** em `felipe-8c2b2` | Spark não sustenta Functions de produção para este projeto |
| **Webhook HTTP** Mercado Pago | Endpoint em Functions + segredo |
| Chamadas **server-side** à API MP (criar preferência, split) | Segredos fora do cliente; egress Functions |
| Confirmação de pagamento **automática** → `reservation.confirmed` | Handler webhook |
| **Callable** “criar checkout” | Segredo MP |
| Triggers Firestore pesados (ledger imutável server-side) | Admin SDK em Functions |
| **FCM** push confiável em escala | Costuma acoplar com Functions; opcional pós-Blaze |
| E-mail transacional (SMTP/Extensions) | Extensions frequentemente exigem Blaze |

### 3.2 Viável **sem** Blaze (Spark + cliente direto Firestore/Auth/Hosting)

| Capacidade | Como |
|------------|------|
| Painel imóveis/proprietários | Já feito |
| Regras Firestore ampliadas para `reservations`, `availability_blocks`, `service_orders` | Rules + índices compostos |
| Catálogo mobile lendo `properties` `published` | Client SDK |
| Wizard proprietário + 1º imóvel no mobile | Client SDK + rules |
| Upload fotos **Firebase Storage** | Spark com cotas; rules `storage.rules` |
| Reserva guest até `pending_payment` com **confirmação manual** admin | Client cria doc; admin transiciona para `confirmed` no painel |
| Ledger **somente leitura estruturada** ou linhas criadas por admin | Sem webhook real |
| Operação: filas derivadas de reservas `checked_out` | Queries + UI |
| Dashboard KPIs reais | Agregações client-side v1 (contagens / listas do dia) |
| Desenvolvimento local de Functions | `npm run dev:emulators` |

### 3.3 Modo ponte “pré-MP” (recomendado até Blaze)

Permite demonstrar a **cadeia de valor** da reunião 07/12 sem pagamento real:

1. Hóspede escolhe datas → cria `Reservation` em `pending_payment` (ou `pending_approval` se D03).
2. UI mostra “Pagamento em breve” + resumo de preço (cálculo client com `PLATFORM_COMMISSION_BPS`).
3. **Admin** no painel: ação **“Confirmar pagamento (demo)”** → `confirmed`, bloqueio de calendário, linhas de ledger **provisórias** (`source: manual`).
4. Check-out manual (admin/ops web ou mobile futuro) → `checked_out` → cria `ServiceOrder` `requested`.
5. Financeiro: listar comissão calculada; repasse `scheduled` manual.

Quando Blaze + MP estiverem ativos, a mesma máquina de estados recebe transições via webhook em vez de botão admin (feature flag `PAYMENTS_MODE=manual|mercadopago`).

---

## 4. Escopo funcional desta fase (por épico)

### Épico A — Domínio compartilhado e Firestore

**Objetivo:** uma fonte de verdade para reserva, calendário e operação.

#### A.1 Tipos em `@matsu/shared`

- `ReservationStatus`: `draft`, `pending_payment`, `pending_approval`, `confirmed`, `checked_in`, `checked_out`, `cancelled`
- `ServiceOrderStatus`: `requested`, `scheduled`, `assigned`, `in_progress`, `completed`, `cancelled`
- `PaymentStatus` (para quando MP existir): `pending`, `captured`, `failed`, `refunded`
- Helpers: `calculateStayNights`, `calculateGuestTotalCents` (AVL-04 default: [check_in, check_out))

#### A.2 Coleções Firestore

**`reservations/{id}`**

```ts
{
  propertyId: string
  guestId: string
  checkIn: string       // ISO date YYYY-MM-DD
  checkOut: string
  nightCount: number
  nightlyPriceCentsSnapshot: number
  subtotalCents: number
  feesCents: number
  totalCents: number
  currency: 'BRL'
  status: ReservationStatus
  paymentMode: 'manual' | 'mercadopago'
  createdAt, updatedAt
  confirmedAt?: string | null
  confirmedBy?: string | null   // admin uid se manual
  cancelledAt?: string | null
  cancellationReason?: string | null
}
```

**`availability_blocks/{id}`** (opcional v1 mínimo: inferir só de reservas `confirmed+`)

**`service_orders/{id}`**

```ts
{
  propertyId: string
  reservationId: string
  type: 'cleaning'
  status: ServiceOrderStatus
  dueAt?: string | null       // SLA até próximo check-in
  assignedOpsId?: string | null
  createdAt, updatedAt
  completedAt?: string | null
}
```

**`ledger_entries/{id}`** (v1 manual)

```ts
{
  reservationId: string
  propertyId: string
  ownerId: string
  kind: 'commission' | 'owner_net' | 'adjustment'
  amountCents: number        // positivo; sinal por kind na UI
  currency: 'BRL'
  source: 'manual' | 'mercadopago'
  createdAt
  createdBy: string
}
```

**Evolução `users/{uid}` (owner mobile)**

```ts
{
  // existente guest/owner/admin...
  payoutAccount?: {
    holderName?: string
    taxId?: string          // CPF/CNPJ dígitos
    pixKey?: string
    mpRecipientId?: string | null  // quando MP existir
  } | null
  ownerOnboardingComplete?: boolean
}
```

**Evolução `properties`:** manter shape atual; adicionar opcional `bedrooms`, `beds`, `condominiumName` (PROP-08) sem quebrar mobile mapper.

#### A.3 Índices compostos (mínimo)

- `reservations`: `propertyId` + `checkIn`, `status` + `checkOut`, `guestId` + `createdAt`
- `service_orders`: `status` + `dueAt`, `assignedOpsId` + `status`
- `properties`: `status` + `city` (catálogo)

#### A.4 Rules (princípios)

| Coleção | guest | owner | admin | ops |
|---------|-------|-------|-------|-----|
| `reservations` | CRUD próprias; create até `pending_*`; sem `confirmed` | read das suas properties | full | read assigned / update status limpeza |
| `service_orders` | — | read seus imóveis | full | update assigned |
| `ledger_entries` | — | read seu `ownerId` | read/write | — |
| `users` | self; **novo:** pedido owner | self | full | read limitado |

**Anti-overbooking v1 (sem Functions):** na create/update de reserva, rules validam que não há overlap com outra reserva `confirmed|checked_in|pending_payment` do mesmo `propertyId` — *limitação:* Firestore rules não consultam queries arbitrárias com facilidade; **implementação prática v1:**

- Cliente faz query de overlap antes de gravar.
- Rules exigem `status` inicial ∈ `['pending_payment','pending_approval']`.
- **Pós-Blaze:** Function `reserveWithLock` torna-se fonte da verdade.

Documentar na implementação; não bloquear demo se overlap raro — admin pode cancelar duplicata.

---

### Épico B — Painel web gerencial (sem MP)

#### B.1 A01 Dashboard operacional (substituir placeholders)

Consultas Firestore (dia civil America/Sao_Paulo):

| KPI | Fonte |
|-----|--------|
| Check-outs hoje | `reservations` `checkOut == today` ∧ status ∈ `confirmed, checked_in` |
| Próximos check-ins | `checkIn` nos próximos 7 dias |
| Limpezas pendentes | `service_orders` `status` ∉ `completed, cancelled` |
| A repassar (demo) | soma `ledger_entries` `owner_net` sem payout (v1: label estimado) |
| Fila aprovação imóveis | count `properties` `pending_review` |

Links rápidos mantidos.

#### B.2 A06 Reservas (MVP manual)

Telas:

- Lista global (admin) / por imóvel (owner read-only)
- Filtros: status, período, imóvel, hóspede
- Detalhe: timeline de status, valor, botões:
  - **Confirmar pagamento (demo)** → `confirmed` + ledger manual + block implícito
  - **Cancelar** → `cancelled` (sem refund automático)
  - **Registrar check-in / check-out** (admin v1)

Owner **não** confirma pagamento.

#### B.3 A09 Operação (turnover mínimo)

- Aba “Hoje”: check-outs do dia → botão **Gerar ordem de limpeza** (se não existir) → `ServiceOrder`
- Lista ordens: `requested` → `assigned` (select `ops` user) → `completed`
- Sem mapa; desktop-first

#### B.4 A07 Financeiro (pré-MP)

- Cards: comissão plataforma acumulada (soma `commission`), líquido owners (`owner_net`)
- Tabela por reserva confirmada
- Botão admin: **Marcar repasse manual** (registra `payout` doc simples ou flag em ledger — v1 tabela somente leitura + export CSV opcional)

#### B.5 A12 Usuários `ops` (mínimo)

- Admin cria usuário `ops` (mesmo padrão Auth secundário que owner)
- Lista: nome, e-mail, ativo
- Sem editor de roles genérico completo

#### B.6 Owner web (complementar mobile)

- Form **conta para repasse** em perfil ou detalhe proprietário (PIX + titular) — atende D23 em nível cadastro, sem MP
- Owner continua usando imóveis já existentes

#### B.7 Imóveis — incrementos rápidos (sem Blaze)

- Validação publicação: exigir ≥1 foto (URL ou Storage path)
- Campos opcionais condomínio / quartos / camas
- (Com Storage) upload no formulário web

---

### Épico C — Mobile hóspede (Firestore + reserva sem MP)

#### C.1 Adapter catálogo Firestore

- Implementar `FirestoreCatalogRepository` compatível com `CatalogProperty`
- Mapear doc `properties` → tipo catálogo (`ratingAvg` default 0 até reviews existirem)
- Feature flag `EXPO_PUBLIC_CATALOG_SOURCE=firestore|mock` (default firestore em prod)

#### C.2 G04 Seletor de datas + preço

- Calendário simples (range check-in/out)
- Query disponibilidade: reservas confirmadas/pending_payment + blocks
- Exibir breakdown (PRC-04) usando shared calculator

#### C.3 G05–G06 Reserva (modo manual)

- Autenticado: criar `reservations` `pending_payment`, `paymentMode: 'manual'`
- Tela confirmação: “Equipe Matsu confirmará o pagamento” + número da reserva
- **Não** abrir WebView MP

#### C.4 G07 Minhas reservas

- Lista por `guestId`
- Detalhe com status e instruções placeholder check-in

---

### Épico D — Mobile proprietário (cadastro + 1º imóvel)

**Princípio:** mesmo app; **sem** painel admin no mobile ([apps/mobile/context.md](../../apps/mobile/context.md)). Entrada explícita na auth:

#### D.1 Escolha de intenção

Na welcome ou auth hub:

- **Quero me hospedar** → fluxo atual (`guest`)
- **Quero anunciar meu imóvel** → fluxo `owner` (novo)

#### D.2 Cadastro proprietário

1. E-mail/senha (Firebase Auth)
2. Doc `users/{uid}`:
   - **Opção recomendada (sem Blaze):** `role: 'guest'` + `ownerApplicationStatus: 'pending'` até admin aprovar **OU** `role: 'owner'` com `active: false` até admin ativar (espelha curadoria D01)
   - Rules: permitir create/update controlado dos campos de pedido; **impedir** `active: true` / `role: admin` pelo client
3. Wizard perfil proprietário (nome, telefone, CPF/CNPJ, termos) — reutilizar componentes `(setup)`
4. Wizard **conta repasse** (PIX, titular) em `payoutAccount`

#### D.3 Wizard 1º imóvel (O03 mobile)

Passos alinhados ao web (campos mínimos PROP-04):

1. Tipo, título, cidade, bairro, H&S
2. Capacidade, diária, descrição
3. Fotos: câmera/galeria → **Storage** `properties/{id}/...` (Spark) ou URL
4. Comodidades, regras
5. Revisão → criar `properties` `ownerId = uid`, `status: pending_review`

Pós-envio: tela “Análise Matsu” + link para painel web (opcional) “Acompanhar no computador”.

#### D.4 Pós-aprovação

- Notificação in-app v1: polling ou banner no app quando `status → published`
- Owner mobile: lista “Meus imóveis” (read-only/edit draft) — escopo mínimo: list + status

#### D.5 Restrições

- Proprietário **não** vê financeiro pesado no mobile (extrato fica web)
- Proprietário **não** auto-publica (`published` só admin ou transição rule já existente)

---

### Épico E — API preparatória (código agora, deploy com Blaze)

Implementar no repositório, testável em emulador:

| Artefato | Descrição |
|----------|-----------|
| `packages/shared` payment types + `PaymentProvider` interface | [eventos §4](../eventos-notificacoes-integracoes.md) |
| `services/api` módulo `mercadopago/` | create preference (stub sandbox) |
| `POST /webhooks/mercadopago` | idempotência `provider_event_id` |
| `reserveCheckout` callable | reserva + preference (substitui confirmação manual) |

**CI:** build api; deploy Functions **desligado** até cliente confirmar Blaze + secrets `MERCADOPAGO_*`.

---

## 5. Fora de escopo (até Blaze + decisões cliente)

| Item | Motivo |
|------|--------|
| Checkout MP nativo (G05 real) | Blaze + credenciais |
| Split automático 20% no gateway | MP marketplace / D06 |
| Webhooks em produção | Blaze |
| Cancelamento com estorno automático | D07 TBD + MP |
| Notificações e-mail/WhatsApp/push | D13 + infra |
| Ops mobile completo (câmera checklist) | pode ser fase 2 pós reservas manuais |
| Channel manager / Airbnb | fora v1 |
| Guest web marketplace completo | D14 mobile-first |
| Condoconta no checkout | D24 |

---

## 6. Ordem de implementação sugerida

```mermaid
flowchart TD
  A[Shared types + indexes] --> B[Firestore rules reservations/orders/ledger]
  B --> C[Web reservas manual + dashboard KPIs]
  B --> D[Mobile Firestore catalog]
  D --> E[Mobile datas + reserva pending_payment]
  B --> F[Mobile owner wizard + 1o imovel]
  C --> G[Web operacao + financeiro leitura]
  H[API MP em emulador] -.->|apos Blaze| C
```

1. **Semana 1:** Épico A + B.1 + B.2  
2. **Semana 2:** Épico C + D.3 (owner wizard)  
3. **Semana 3:** B.3–B.5 + D.1–D.2 + Storage fotos  
4. **Paralelo:** Épico E em branch; deploy quando cliente pagar Blaze  

---

## 7. Critérios de aceite (demonstração cliente)

### Painel

- [ ] Dashboard mostra números reais (não `—`) após existirem reservas/ordens
- [ ] Admin confirma reserva manual e hóspede vê `confirmed` no mobile
- [ ] Check-out gera ordem de limpeza visível em Operação
- [ ] Financeiro lista comissão 20% e líquido owner para reservas confirmadas (manual)
- [ ] Admin aprova imóvel vindo do mobile proprietário

### Mobile hóspede

- [ ] Catálogo lista imóveis `published` do Firestore (não mock)
- [ ] Fluxo datas → reserva `pending_payment` → tela de confirmação
- [ ] Minhas reservas lista e detalha status

### Mobile proprietário

- [ ] Fluxo “Anunciar imóvel” separado do hóspede
- [ ] Conclui cadastro + envia 1º imóvel `pending_review`
- [ ] Não publica sem aprovação admin

### Pré-Blaze explícito na demo

- [ ] Copiar na UI: pagamento automático Mercado Pago após upgrade do plano Firebase
- [ ] Nenhuma tela promete PIX/cartão funcional antes do flag `mercadopago`

---

## 8. Decisões a registrar com o cliente (não bloquear dev)

| ID | Tema | Default proposto |
|----|------|------------------|
| — | Plano Firebase Blaze | Cliente ativa; Borderless deploya Functions |
| D03 | Aprovação manual de reserva | Não; só pagamento manual pré-MP |
| D07 | Cancelamento | Admin cancela; sem política de reembolso v1 |
| — | Owner mobile: `active:false` até Matsu aprovar conta | Sim (alinha D01) |
| — | Conta repasse v1 só PIX cadastrado | Sim até MP onboarding owners |

Registrar em [decisoes-cliente.md](../decisoes-cliente.md) quando confirmado.

---

## 9. Riscos

| Risco | Mitigação |
|-------|-----------|
| Overbooking sem Function | Query client + revisão admin; Function pós-Blaze |
| Rules complexas demais | Testes com emulator suite |
| Spark Storage quota | Comprimir imagens; limite fotos por imóvel |
| Duplicidade owner (guest + owner contas) | Mesmo e-mail = mesmo Auth; intenção no doc |

---

## 10. Referências cruzadas

| Documento | Uso |
|-----------|-----|
| [2026-12-10-painel-admin-imoveis.md](./2026-12-10-painel-admin-imoveis.md) | Baseline imóveis |
| [2026-12-08-mobile-onboarding-catalogo.md](./2026-12-08-mobile-onboarding-catalogo.md) | Guest onboarding + catálogo |
| [relatorio-2026-12-10-painel-imoveis.md](../relatorio-2026-12-10-painel-imoveis.md) | Estado deploy |
| [fluxos-estados-telas.md](../fluxos-estados-telas.md) | IDs A*, G*, O*, P* |
| [regras-negocio.md](../regras-negocio.md) | PROP, RSV, PAY |

---

## 11. Glossário rápido

| Termo | Significado nesta spec |
|-------|------------------------|
| Pré-Blaze | Firebase sem Functions de produção; fluxo pagamento manual |
| Modo manual | Admin confirma reserva; ledger `source: manual` |
| Proprietário | `owner` — cadastra imóvel |
| Hóspede | `guest` — reserva estadia |