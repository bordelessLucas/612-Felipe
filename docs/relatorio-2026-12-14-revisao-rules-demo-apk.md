# Relatório — 14 de dezembro de 2026

**Projeto:** 612-Felipe · **Marca:** Matsu  
**Objetivo do dia:** revisar **Firestore rules**, fechar gaps para o fluxo **funcional (mesmo demonstrativo)**, publicar **Hosting**, gerar **APK EAS** para o cliente, prints de UI e git.

---

## 1. Resumo executivo

| Entrega | Status |
|---------|--------|
| Rules Firestore (reservas, limpeza, ledger, owner inativo, ints) | **Publicadas** em `felipe-8c2b2` |
| Índices compostos | **Publicados** |
| Painel web (filtros reservas, financeiro marcar pago, PIX owner, KPIs owner, operação com título) | **No Hosting** |
| Mobile (catálogo Firestore + fallback mock, datas pré-preenchidas, perfil, reserva sem permission-denied no overlap) | **No APK em build** |
| Hosting produção | https://felipe-8c2b2.web.app |
| APK preview (EAS internal, **não** Play Store) | https://expo.dev/accounts/borderlesspc12/projects/matsu-mobile/builds/fc46fdee-20c7-43db-a213-0cbea424db3e |
| Prints | [docs/cliente-prints/](cliente-prints/README.md) |

**Ainda não é checkout Mercado Pago.** Pagamento continua **manual** (admin confirma no painel) até Blaze + credenciais MP.

---

## 2. Rules — o que foi revisado e por quê

Arquivo: `firebase/firestore.rules` (deploy 14/12).

### 2.1 Coleções e papéis (fluxo demo)

| Coleção | Guest | Owner (incl. `active: false`) | Admin | Ops |
|---------|-------|-------------------------------|-------|-----|
| `users` | Cria self `guest`; lê/edita self | Cria self `owner` + `active: false`; lê/edita self sem mudar `role` | CRUD papel/ativo | Self |
| `properties` | Lê `published` (logado) | Cria `draft`/`pending_review`; lê os seus | Tudo | — |
| `reservations` | Cria `pending_payment` + `manual`; lê as próprias | Lê das suas properties | Confirma/cancela/check-in/out | — |
| `service_orders` | — | Lê das suas properties | Cria/edita | Lê assigned; pode **atualizar** a própria ordem |
| `ledger_entries` | — | Lê `ownerId` | Cria/edita (incl. `payoutMarked`) | — |

### 2.2 Correções desta sessão

1. **Owner inativo** já podia criar o 1º imóvel (sem `isPanelUser()`).
2. **`nightlyPriceCents` / `nightCount` / `totalCents`:** aceitam int (JS `Number` inteiro).
3. **Ops** pode atualizar ordem **atribuída** a ele (status), sem mudar vínculo.
4. Guest **não lista** todas as reservas do imóvel (rules) — overlap no app trata `permission-denied` e segue; admin revisa duplicata.

Compile Firebase: **OK**. Warning residual: função `isPanelUser` não usada (não bloqueia).

### 2.3 O que as rules **não** fazem (esperado pré-Blaze)

- Anti-overbooking transacional (Functions).
- Webhook MP.
- Storage de fotos (ainda URL).

---

## 3. Painel web — gaps fechados

| Antes | Agora |
|-------|--------|
| Lista de reservas sem filtro | Filtros por status (A06) |
| Link “voltar” sem estilo | `.panel-back` |
| Operação mostrava só ID | Título do imóvel + link da reserva |
| Financeiro só leitura | **Marcar pago** em linhas `owner_net` (A08 demo) |
| Owner sem PIX na ficha | Exibe `payoutAccount` do app |
| Dashboard owner com `—` | KPIs das reservas/ledger do owner |
| Confirmar reserva mock falhava sem `ownerId` | Confirma mesmo sem imóvel Firestore (sem ledger) |

**URL cliente**

- Login: https://felipe-8c2b2.web.app/painel/entrar  
- Visão geral: https://felipe-8c2b2.web.app/painel/app/visao-geral  
- Imóveis: https://felipe-8c2b2.web.app/painel/app/imoveis  
- Reservas: https://felipe-8c2b2.web.app/painel/app/reservas  
- Operação: https://felipe-8c2b2.web.app/painel/app/operacao  
- Financeiro: https://felipe-8c2b2.web.app/painel/app/financeiro  

Deploy Hosting: **completo** (`apps/web/dist`).

---

## 4. Mobile — gaps fechados (vão no APK desta build)

| Antes | Agora |
|-------|--------|
| Catálogo vazio se Firestore sem `published` | Firestore primeiro; **mock** se vazio/erro (demo sempre mostra imóveis) |
| Datas vazias (AAAA-MM-DD) | Check-in amanhã, check-out +3 noites |
| Query overlap `permission-denied` | Captura e segue com a reserva |
| Sem perfil | Tela **Meu perfil** |
| Inteiros Firestore | `Math.round` em diária e totais |

Fluxos demonstráveis no APK:

1. Hóspede: criar conta → perfil → catálogo → reservar → minhas reservas (`pending_payment`).
2. Proprietário: **Anunciar meu imóvel** → wizard → 1º imóvel `pending_review`.
3. Admin no painel: aprovar imóvel / confirmar pagamento demo.

---

## 5. APK (EAS) — distribuição interna, não loja

| Campo | Valor |
|-------|--------|
| Perfil | `preview` |
| `distribution` | `internal` = **download direto**, não Google Play |
| `buildType` | `apk` |
| Projeto | `@borderlesspc12/matsu-mobile` |
| Build 14/12 | https://expo.dev/accounts/borderlesspc12/projects/matsu-mobile/builds/fc46fdee-20c7-43db-a213-0cbea424db3e |
| Env Firebase | `preview`/`production` no EAS (`VITE_FIREBASE_*`, emuladores `false`) |

Quando o build terminar, o mesmo link serve o **QR + botão APK**.

Build anterior (11/12, código velho): https://expo.dev/accounts/borderlesspc12/projects/matsu-mobile/builds/5e5bd681-3d78-465b-bee4-59baedaaa235 — **não** usar para esta demo.

---

## 6. Prints (enviar ao cliente)

Pasta: [docs/cliente-prints/](cliente-prints/README.md)

1. **Web** — login do painel  
2. **Web** — landing do painel  
3. **Viewport celular** — site público  
4. **Viewport celular** — login do painel  

As telas nativas (catálogo/reserva) aparecem **no APK**; o site público explica que reserva é no app.

---

## 7. Demo ponta a ponta (roteiro)

1. Instalar o APK do link EAS (quando `FINISHED`).
2. Hóspede: cadastrar → ver catálogo (publicado ou mock) → solicitar reserva.
3. Painel: https://felipe-8c2b2.web.app/painel/entrar → **Reservas** → **Confirmar pagamento (demo)**.
4. **Financeiro** — comissão 20% se o imóvel tiver owner; senão só status confirmado.
5. **Check-out** → **Operação** → gerar limpeza.
6. Proprietário no app: anunciar imóvel → admin **aprova** + **reativa** owner.

---

## 8. Fora deste pacote (não cobrir como “pronto”)

- Checkout Mercado Pago / Functions / Blaze  
- Upload Storage (câmera)  
- App ops em campo (P01–P08 nativo)  
- Publicação Play Store (`distribution: store` + AAB)  

Detalhamento comercial: [estimativa-pendencias-matsu.md](estimativa-pendencias-matsu.md).

---

## 9. Checklist técnico

- [x] `firebase deploy --only firestore`  
- [x] `npm run deploy:hosting`  
- [x] `eas build -p android --profile preview` disparado  
- [ ] Aguardar APK `FINISHED` e baixar  
- [x] `tsc` web + mobile  

---

## 10. Referências

- Spec pré-Blaze: [specs/2026-12-11-fechamento-funcional-pre-blaze.md](specs/2026-12-11-fechamento-funcional-pre-blaze.md)  
- Relatório 11/12: [relatorio-2026-12-11-fechamento-pre-blaze-eas.md](relatorio-2026-12-11-fechamento-pre-blaze-eas.md)  
