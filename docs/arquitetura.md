# Arquitetura — Matsu

Documento de referência para **como o código está organizado no MVP** e **para onde evolui** quando web, mobile e backend virarem repositórios separados.

**Decisão de engenharia:** [E07](decisoes-cliente.md) · **Contexto produto:** [context.md](../context.md)

---

## 1. Operação final (visão)

Três **clientes** e um **núcleo compartilhado**:

| Superfície | Repositório futuro (sugestão) | Público | Prioridade UI |
|------------|-------------------------------|---------|---------------|
| Painel web | `matsu-web` | `admin`, `owner` (+ guest web se ainda existir) | Admin **desktop-first** |
| App mobile | `matsu-mobile` | `guest` (reserva), `ops` (limpeza/chaves) | Mobile-first |
| Backend + dados | `matsu-backend` | Nenhum usuário final | API, jobs, webhooks |

```mermaid
flowchart LR
  subgraph clients [Clientes]
    W[Web]
    M[Mobile]
  end
  subgraph platform [Plataforma compartilhada]
    API[API / Functions]
    DB[(Banco único)]
  end
  W --> API
  M --> API
  W -.->|MVP: leitura/escrita direta com rules| DB
  M -.->|MVP: idem| DB
  API --> DB
  MP[Mercado Pago] -->|webhooks| API
```

**Banco:** um datastore lógico para todo o produto (reservas, ledger, fila ops). No MVP é **um projeto Firebase / Firestore**; na evolução pode permanecer Firestore ou migrar para Postgres **atrás** do backend, sem os clientes falarem com o banco diretamente.

**Regra:** pagamento (split MP), webhooks e mutações privilegiadas **só** no backend (`services/api`). Clientes não guardam tokens MP.

---

## 2. MVP (este repositório)

Tudo no monorepo **612-Felipe**, **um** `VITE_FIREBASE_PROJECT_ID`, pastas já no formato dos três repos.

```
/
  apps/
    web/                 # Vite + React — marketplace, admin, owner, ops (web)
    mobile/              # Expo — guest + ops (onboarding + auth)
  services/
    api/                 # Firebase Cloud Functions — HTTP, triggers, MP webhooks
  packages/
    shared/              # @matsu/shared — papéis, tipos, Zod (domínio sem UI)
  firebase/
    firestore.rules      # regras de segurança (fonte da verdade no MVP)
    firestore.indexes.json
  docs/
```

### O que vive em cada pasta

| Pasta | Responsabilidade | Não colocar aqui |
|-------|------------------|------------------|
| `apps/web` | Rotas, layouts por papel, UI admin/owner/guest/ops | Lógica MP, segredos, webhooks |
| `apps/mobile` | Telas nativas guest/ops, push, câmera checklist | Regras de negócio duplicadas (usar `shared`) |
| `services/api` | Mercado Pago, split, confirmação de reserva, jobs, Admin SDK | Componentes React |
| `packages/shared` | `Role`, enums de estado, schemas, `PLATFORM_COMMISSION_BPS` | Firebase client, fetch HTTP |

Dentro de cada app, manter [`.rules`](../.rules): `features/*` por domínio (`auth`, `properties`, `reservations`, `payments`, `ops`, `admin`).

### Acesso a dados no MVP

| Caminho | Uso |
|---------|-----|
| Cliente → Firestore | CRUD permitido pelas **rules** (perfil, catálogo, ops checklist) |
| Cliente → Callable/HTTP Functions | Checkout MP, webhooks, operações que exigem segredo |
| Functions → Firestore | Ledger, idempotência webhook, filas |

Na operação final, tendência é **engrossar** `services/api` e **afinar** rules (menos escrita direta do cliente).

---

## 3. Autenticação e RBAC

- **Firebase Auth** (e-mail/senha, [D20](decisoes-cliente.md)) compartilhado por web e mobile.
- Perfil e papel: documento `users/{uid}` no Firestore (e/ou custom claims via Functions no cadastro).
- Constantes de papel: `@matsu/shared` (`admin` | `owner` | `guest` | `ops`).
- Guards nas rotas web; no mobile, mesmo enum + navegação condicionada.

---

## 4. Integrações

| Sistema | Onde roda |
|---------|-----------|
| Mercado Pago checkout + split | `services/api` |
| Firebase Storage (fotos imóvel/checklist) | Cliente com rules; URL assinada se necessário via API |
| Condoconta / MyCond | Fora do v1 ([D24](decisoes-cliente.md)) |

Variáveis: [`.env.example`](../.env.example) — `VITE_*` só no cliente; `MERCADOPAGO_*` só em Functions/CI.

---

## 5. Build, deploy e ambiente local

| Comando (raiz) | Efeito |
|----------------|--------|
| `npm install` | Workspaces: web, mobile, api, shared |
| `npm run dev` | `apps/web` (Vite) |
| `npm run dev:emulators` | Auth + Firestore + Functions + UI emulator |
| `npm run build` | Build web (+ api quando integrado ao CI) |
| `npm run deploy:hosting` | Hosting → `apps/web/dist` |

Ordem recomendada para novo dev:

1. Copiar `.env.example` → `.env` (raiz).
2. `npm install`
3. `npm run dev:emulators` em um terminal, `npm run dev` em outro (com `VITE_USE_FIREBASE_EMULATORS=true`).

---

## 6. Migração para três repositórios

| Monorepo hoje | Repo futuro | Conteúdo |
|---------------|-------------|----------|
| `apps/web` | `matsu-web` | Só frontend web; depende de `@matsu/shared` publicado ou git submodule |
| `apps/mobile` | `matsu-mobile` | Expo; mesmo `shared` |
| `services/api` + `packages/shared` + `firebase/` | `matsu-backend` | Functions (ou API Node), rules, indexes, migrações |

Passos típicos:

1. Extrair `packages/shared` → pacote npm privado `@matsu/shared`.
2. Extrair `services/api` + `firebase/` → repo backend; CI deploy functions + rules.
3. Web e mobile passam a apontar para a mesma API URL / mesmo Firebase project ID via env.
4. Levar **`context.md` + `.rules`** de cada app no split (`apps/web`, `apps/mobile`); docs de negócio podem ficar no backend ou submodule.
5. Opcional: segundo banco só se houver requisito real (analytics, BI); **negócio** permanece um bounded context.

---

## 7. Princípios (alinhados ao produto)

1. **Um fluxo:** reserva + calendário + pagamento + fila ops — mesmos eventos de domínio em `shared` e handlers na API.
2. **Dinheiro no servidor:** split e ledger não são “só front”.
3. **UI em PT-BR, código em inglês** — [.rules](../.rules).
4. **Não acoplar** gateway no domínio: adapter MP em `services/api` (e interfaces tipadas em `shared` se necessário).

---

## 8. Próximos passos técnicos

1. Modelo Firestore (`users`, `properties`, `reservations`, `ledgerEntries`, `serviceOrders`) + rules por papel.
2. Auth: criar `users/{uid}` no primeiro login (Function ou client guardado por rule).
3. Endpoint MP sandbox + webhook idempotente em `services/api`.
4. ~~Scaffold Expo~~ **Feito:** Expo SDK 58 + Router + NativeWind em `apps/mobile`.
5. Firebase Auth no mobile (mesmo projeto que o web).