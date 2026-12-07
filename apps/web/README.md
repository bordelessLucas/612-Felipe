# Matsu Web

**Agentes:** [context.md](context.md) · [`.rules`](.rules) · Negócio: [context.md](../../context.md)

Vite + React — **painel gerencial** (`/painel`) e landing pública mínima.

| Rota | Uso |
|------|-----|
| `/` | Landing pública |
| `/painel` | Entrada do painel |
| `/painel/entrar` | Login (admin/owner) |
| `/painel/app` | Placeholder autenticado |

Hóspede e ops: `apps/mobile`. Spec auth: [docs/specs/2026-12-07-fundacao-auth.md](../../docs/specs/2026-12-07-fundacao-auth.md).

```bash
# na raiz do monorepo
npm run dev
```
