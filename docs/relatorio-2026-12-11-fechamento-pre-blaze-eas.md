# Relatório de entrega — 11 de dezembro de 2026

**Projeto:** 612-Felipe · **Marca:** Matsu  
**Escopo do dia:** fechamento funcional **pré-Blaze** (spec), implementação web + mobile, validação rules, setup **EAS Build** (APK Android).

---

## 1. Resumo executivo

1. **Spec mestre** do que falta antes do plano Firebase Blaze e do checkout Mercado Pago ponta a ponta.
2. **Implementação** dos épicos A–D: domínio compartilhado, Firestore (rules + índices), painel web (reservas manual, operação, financeiro, ops), mobile hóspede (catálogo Firestore + reserva) e mobile proprietário (cadastro + 1º imóvel).
3. **Validação** em três partes (UI → rules → escopo); correção de rule que impedia owner inativo de criar imóvel no mobile.
4. **EAS:** projeto `@borderlesspc12/matsu-mobile`, variáveis Firebase no ambiente `preview`/`production`, build APK iniciado.

**Fora de hoje (explícito):** checkout MP automático, webhooks, Functions MP em produção, Épico E (`PaymentProvider`), Storage de fotos, filtros avançados de reservas no painel.

---

## 2. Documentação

| Artefato | Conteúdo |
|----------|----------|
| [specs/2026-12-11-fechamento-funcional-pre-blaze.md](specs/2026-12-11-fechamento-funcional-pre-blaze.md) | Spec completa: fronteira Blaze, épicos, aceite |
| [context.md](../context.md) | Link para a spec no índice |
| [fontes-contexto.md](fontes-contexto.md) | Referência à spec |

---

## 3. `packages/shared`

- Tipos e helpers: `ReservationStatus`, `PaymentMode`, `ServiceOrderStatus`, `LedgerEntryKind`.
- `calculateStayNights`, `calculateStayPricing`, `todayDateSaoPaulo`.
- Comissão via `PLATFORM_COMMISSION_BPS` (20%).

---

## 4. Firebase

### Rules (`firebase/firestore.rules`)

- Coleções: `reservations`, `service_orders`, `ledger_entries`.
- Owner mobile: self-create `users` com `role: owner`, `active: false`.
- **Fix:** create em `properties` não exige mais `isPanelUser()` (owner inativo envia 1º imóvel).
- Guest: cria reserva `pending_payment` + `paymentMode: manual`; admin altera status.

### Índices (`firebase/firestore.indexes.json`)

- Compostos para reservas, ordens de serviço e catálogo `properties`.

> **Deploy pendente no Firebase:** `npm run deploy:firestore` (rules + índices). Sem isso, reservas e catálogo no APK podem retornar `permission-denied` em produção.

---

## 5. Painel web (`apps/web`)

| Módulo | Entrega |
|--------|---------|
| **Visão geral** | KPIs reais para admin (check-outs, check-ins 7d, limpezas, ledger owner net, filas) |
| **Reservas (A06)** | Lista + detalhe; confirmar pagamento (demo), check-in/out, cancelar; ledger ao confirmar |
| **Operação (A09)** | Check-outs do dia, gerar ordem de limpeza, fila, atribuir `ops`, concluir |
| **Financeiro (A07)** | Soma comissão / líquido owner; tabela de lançamentos |
| **Usuários ops (A12)** | Cadastro Auth secundário + lista ativar/desativar |

Rotas em `AppRouter.tsx`; stubs antigos de reservas/operação/financeiro substituídos por páginas reais.

---

## 6. Mobile (`apps/mobile`)

### Hóspede

- Catálogo **Firestore** (`firestoreRepository`); fallback mock com `EXPO_PUBLIC_CATALOG_SOURCE=mock`.
- Reserva: datas AAAA-MM-DD, total calculado, `pending_payment`, telas confirmação e **Minhas reservas**.

### Proprietário

- Auth: **Anunciar meu imóvel** → `cadastrar-proprietario` (`owner`, `active: false`).
- Wizard: dados → CPF → PIX repasse → 1º imóvel `pending_review`.
- Home `(owner)`: lista imóveis + aviso de ativação pela Matsu.

### EAS Build

| Item | Valor |
|------|--------|
| Conta | `borderlesspc12` |
| Projeto | [@borderlesspc12/matsu-mobile](https://expo.dev/accounts/borderlesspc12/projects/matsu-mobile) |
| Project ID | `0db10123-7c7d-4b09-a0b3-5becebc29b98` |
| Perfil APK | `preview` (`android.buildType: apk`) |
| Env Firebase | `eas env:push` → `preview` e `production` (chaves `VITE_FIREBASE_*`, emuladores `false`) |
| Build (11/12) | https://expo.dev/accounts/borderlesspc12/projects/matsu-mobile/builds/5e5bd681-3d78-465b-bee4-59baedaaa235 |

Arquivos de config: `apps/mobile/eas.json`, `apps/mobile/app.json` (`extra.eas.projectId`).

---

## 7. Fluxo de demo (pré-MP)

1. Publicar imóvel no painel (ou proprietário envia pelo app → admin aprova + **ativa** owner).
2. Hóspede no app: catálogo → reservar → **Minhas reservas** (`Aguardando pagamento`).
3. Admin: **Reservas** → **Confirmar pagamento (demo)** → **Financeiro** com lançamentos.
4. Admin: check-out na reserva → **Operação** (limpeza).

---

## 8. Lacunas conhecidas (backlog curto)

- Filtros na lista de reservas (spec B.2).
- Repasse manual / PIX no painel web owner (B.6).
- Validação mínima de foto ao publicar (B.7).
- `ops` concluir tarefa no client (rules só admin em `service_orders`).
- Épico E: adapter Mercado Pago no `services/api`.
- Deploy Firestore em `felipe-8c2b2`.

---

## 9. Checklist pós-deploy

- [ ] `npm run deploy:firestore` (rules com fix owner + índices)
- [ ] Conferir build EAS concluído e instalar APK
- [ ] Smoke: criar conta hóspede + reserva + confirmar no painel
- [ ] Smoke: proprietário mobile → aprovar imóvel no painel

---

## 10. Referências

- Reunião cliente 07/12 — turnover e pagamento integrado (modo manual até Blaze).
- Relatório anterior: [relatorio-2026-12-10-painel-imoveis.md](relatorio-2026-12-10-painel-imoveis.md).