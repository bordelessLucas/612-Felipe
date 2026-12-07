# Matsu — Contexto do app web

**Superfície:** Vite + React + React Router · Firebase client · Hosting.  
**Monorepo:** parte de `612-Felipe` (futuro repo `matsu-web`).

Este arquivo é o **ponto de entrada do agente** ao trabalhar só em `apps/web`. Negócio global: [context.md](../../context.md).

---

## 1. O que este app cobre

| Papel | Rotas | Prioridade UI |
|-------|--------|----------------|
| `admin` / `owner` | `/painel`, `/painel/entrar`, `/painel/app` | **Desktop-first**, sóbrio |
| Público | `/` | Landing mínima (catálogo no mobile) |

Auth: `/painel/entrar` · E-mail/senha Firebase ([D20](../../docs/decisoes-cliente.md)).

**Não é escopo aqui:** guest/ops nativo (→ `apps/mobile`), webhooks MP (→ `services/api`), scaffolds vazios `/admin` `/owner` `/ops` (removidos).

---

## 2. Stack local

| Item | Onde |
|------|------|
| Env Firebase | `.env` na **raiz do monorepo** (`VITE_*`) |
| Config Firebase | `src/lib/firebase/` |
| Rotas | `src/routes/AppRouter.tsx` |
| Layouts | `src/components/layouts/` (`PanelLayout`, `GuestShell`, `OpsLayout`) |
| Domínio compartilhado | `@matsu/shared` (papéis, constantes) |
| Guards | `src/features/auth/` (`RoleGuard` — papéis ainda a ligar no Firestore) |

Comandos (raiz): `npm run dev` · `npm run build` · `npm run deploy:hosting`

---

## 3. Leitura quando estiver perdido

1. **Este arquivo** + [`.rules`](.rules)  
2. [context.md](../../context.md) — produto, MVP, fora de v1  
3. [reuniao-2026-12-07.md](../../docs/reuniao-2026-12-07.md) — pagamento, split, operação  
4. [fluxos-estados-telas.md](../../docs/fluxos-estados-telas.md) — telas web  
5. [design-system.md](../../docs/design-system.md) — UI fase 1 (CSS no web, não NativeWind)  
6. [arquitetura.md](../../docs/arquitetura.md) — limites web vs api vs mobile  
7. UI: [design-system-agentes.md](../../docs/design-system-agentes.md) (sem abrir Figma)  
8. Fundação painel/auth: [specs/2026-12-07-fundacao-auth.md](../../docs/specs/2026-12-07-fundacao-auth.md)  

Decisões: [decisoes-cliente.md](../../docs/decisoes-cliente.md) · Regras: [regras-negocio.md](../../docs/regras-negocio.md)

---

## 4. MVP web (prioridade)

1. ~~Auth painel~~ `/painel`, `/painel/entrar`, `/painel/app` + `AuthProvider` (feito)  
2. Admin dashboard turnover (checkout → limpeza → próximo check-in)  
3. Owner: imóvel mobiliado, fotos, H&S, conta repasse  
4. Guest: catálogo, reserva, checkout MP (via API)  
5. Ops: fila e checklist pós-checkout  

---

## 5. Instruções para agentes

1. UI em **PT-BR**; código em **inglês**.  
2. Lógica em `src/features/*`, não em páginas.  
3. Segredos e split **não** no bundle Vite — só chaves públicas `VITE_*`.  
4. Marca **Matsu** (não Matsuno).  
5. Novas decisões de negócio → `docs/decisoes-cliente.md` na raiz, não só neste app.