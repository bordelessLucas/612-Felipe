# Relatório de entrega — 7 de dezembro de 2026

**Projeto:** 612-Felipe · **Marca:** Matsu  
**Escopo do dia:** alinhamento de negócio (reunião), arquitetura monorepo, design system, fundação Auth (web + mobile), limpeza de scaffolds, deploy e admin master.

---

## 1. Resumo executivo

Em um dia o repositório saiu de um scaffold web genérico para uma **base de produto Matsu**: monorepo com web (painel), mobile (Expo), API (Functions) e shared; identidade visual documentada; autenticação Firebase nos dois clientes; painel e app com shells iniciais; hosting em produção e conta admin master provisionada.

| Área | Resultado |
|------|-----------|
| Negócio | Reunião 07/12 documentada (H&S, ~20%, Mercado Pago, concierge, marca Matsu) |
| Arquitetura | Pastas `apps/web`, `apps/mobile`, `services/api`, `packages/shared`, `firebase/` |
| Design | Logo tratada, DS v1 + Figma + guia para agentes |
| Web | Painel `/painel` com Auth + placeholder; landing pública mínima |
| Mobile | Expo + NativeWind + onboarding + entrar/cadastrar + placeholder |
| Ops | Admin UID master no Firestore; hosting + rules |

---

## 2. Negócio e documentação

- [docs/reuniao-2026-12-07.md](reuniao-2026-12-07.md) + transcrição em `docs/import/`
- Decisões D01–D24 e engenharia E01–E11 em [decisoes-cliente.md](decisoes-cliente.md)
- [context.md](../context.md) atualizado (produto, RBAC, MVP, links)
- Contextos por app: `apps/web/context.md`, `apps/mobile/context.md`, `services/api/context.md`
- Regras: `.rules` raiz + `.rules` por app; Cursor rules `matsu-web` / `matsu-mobile` / `matsu-api`
- Spec fundação Auth: [specs/2026-12-07-fundacao-auth.md](specs/2026-12-07-fundacao-auth.md)
- Arquitetura: [arquitetura.md](arquitetura.md) (MVP monorepo → 3 repos futuros)

**Marca:** nome oficial **Matsu** (STT “Matsuno” corrigido).

---

## 3. Arquitetura técnica

```
apps/web          Vite + React — painel gerencial
apps/mobile       Expo 58 + Router + NativeWind — guest/ops
services/api      Cloud Functions (health; base MP/webhooks)
packages/shared   @matsu/shared — roles, comissão BPS, MASTER_ADMIN_UIDS
firebase/         firestore.rules + indexes
```

- Um projeto Firebase (`felipe-8c2b2`), um banco Firestore no MVP
- Workspaces npm na raiz; scripts `dev`, `dev:mobile`, `dev:emulators`, `deploy:hosting`, `deploy:firestore`, `deploy:functions`

---

## 4. Design system e marca

| Entrega | Local |
|---------|--------|
| Logo original | `docs/logomatsu.jpg` |
| Logo HQ fundo branco / transparente | `docs/brand/` |
| Logo no web/mobile | `apps/web/public/logo-matsu.png`, `apps/mobile/assets/logo-matsu.png` |
| Spec DS completa | [design-system.md](design-system.md) |
| Guia agentes (sem Figma) | [design-system-agentes.md](design-system-agentes.md) |
| Resumo cliente | [design-system-cliente.md](design-system-cliente.md) |
| Tokens web | `apps/web/src/styles/tokens.css` |
| Tokens mobile | `apps/mobile/tailwind.config.js` |
| Figma | [Matsu — Design System v1](https://www.figma.com/design/3GqXNYU7iEWRrKlXhlqAlV) |

Paleta: ink `#1A1A1B`, sol/CTA `#D61C22`, tagline `#B85C63`, teal ops `#0D9488`.  
**Status:** proposta — sujeita a aprovação do cliente.

---

## 5. Web (painel gerencial)

### Rotas

| Rota | Função |
|------|--------|
| `/` | Landing pública mínima |
| `/painel` | Entrada institucional |
| `/painel/entrar` | Login e-mail/senha |
| `/painel/app` | Placeholder autenticado + Sair |
| `/entrar` | Redirect → `/painel/entrar` |

### Auth

- `AuthProvider` + `RequireAuth`
- Leitura de `users/{uid}.role`
- Fallback `isMasterAdminUid` para admin bootstrap
- Sem cadastro público no painel

### Limpeza

Removidos scaffolds antigos: `/admin`, `/owner`, `/ops`, `PanelLayout`, `OpsLayout`, `LoginPage` marketplace, `RoleGuard`, assets Vite, placeholders `/busca` e `/conta/reservas`.

### Deploy

- **URL:** https://felipe-8c2b2.web.app  
- **Painel:** https://felipe-8c2b2.web.app/painel  

---

## 6. Mobile (Expo)

### Stack

Expo SDK 58 · Expo Router · NativeWind v4 · Firebase JS · AsyncStorage

### Fluxo

1. Onboarding (4 slides, Pular) — flag persistida  
2. Home auth — Entrar / Criar conta  
3. Cadastro → Auth + `users/{uid}` role `guest`  
4. Área logada — placeholder + Sair  

### Env

`.env` em `apps/mobile` (mesmas chaves `VITE_FIREBASE_*`); `app.config.ts` → `expo.extra`.

Teste local: `npm run dev:mobile` (Expo Go).

---

## 7. Backend / Firebase

- `services/api`: function `health` (região `southamerica-east1`)
- `firebase/firestore.rules`: create user só como `guest`; update não altera `role`
- Emulators configurados no `firebase.json`
- **Admin master:** UID `6fokUc1NsDSvfnoU7CKGV6tHJbq2` → `users/{uid}.role = admin` ([ops-admin.md](ops-admin.md))

---

## 8. O que NÃO foi feito hoje (próximos passos)

- Dashboard turnover / imóveis / reservas reais  
- Mercado Pago (adapter + webhooks)  
- RBAC completo nas rules (properties, serviceOrders)  
- App ops (fila limpeza, checklist, câmera)  
- Recuperar senha / OAuth  
- Tema escuro / componentes Figma publicados como library  
- Separação em 3 repositórios  

---

## 9. Como validar

1. Web: abrir `/painel/entrar` com a conta do UID admin → placeholder sem aviso de acesso  
2. Mobile: Expo → onboarding → cadastrar guest → placeholder → Sair  
3. (Opcional) `npm run deploy:firestore` se rules ainda não estiverem em produção  

---

## 10. Índice rápido de arquivos novos/relevantes

```
docs/arquitetura.md
docs/design-system*.md
docs/brand/
docs/specs/2026-12-07-fundacao-auth.md
docs/ops-admin.md
docs/reuniao-2026-12-07.md
apps/web/src/pages/painel/*
apps/web/src/features/auth/AuthProvider.tsx
apps/mobile/app/(auth|app|onboarding)*
packages/shared/*
services/api/*
firebase/firestore.rules
```

---

*Relatório gerado ao final da sessão de 07/12/2026 — Borderless / Matsu.*
