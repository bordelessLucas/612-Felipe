# Matsu — Contexto do app mobile

**Superfície:** Expo SDK 58 · Expo Router · NativeWind v4.  
**Monorepo:** parte de `612-Felipe` (futuro repo `matsu-mobile`).

Ponto de entrada do agente em `apps/mobile`. Negócio global: [context.md](../../context.md).

---

## 1. O que este app cobre

| Papel | Foco | UI |
|-------|------|-----|
| `guest` | Busca, reserva, pagamento, “minhas reservas” | **Mobile-first** (app nativo alvo [D14](../../docs/decisoes-cliente.md)) |
| `ops` | Limpeza, chaves, checklist, fotos em campo | **Mobile-first**, uma mão |

**Fora do escopo deste app (use web):** dashboard `admin`, painel `owner` desktop, financeiro pesado em tabela larga.

Auth: e-mail/senha Firebase (mesmo projeto que o web). Rotas iniciais: `app/index.tsx`, `app/entrar.tsx`.

---

## 2. Stack local

| Item | Onde |
|------|------|
| Rotas | `app/` (file-based, Expo Router) |
| Estilos | **NativeWind** — `className` + `tailwind.config.js` + `global.css` |
| Env | `apps/mobile/.env` (mesmas chaves `VITE_FIREBASE_*` que o web) |
| Config env | `app.config.ts` → `expo.extra` |
| Firebase (leitura config) | `src/lib/firebase/env.ts` |
| Domínio compartilhado | `@matsu/shared` |
| Monorepo Metro | `metro.config.js` (`watchFolders` na raiz) |

Comandos (raiz): `npm run dev:mobile` · em `apps/mobile`: `npm run dev`, `npm run android`, `npm run ios`

Após mudar NativeWind/Metro: `npx expo start --clear`.

---

## 3. Leitura quando estiver perdido

1. **Este arquivo** + [`.rules`](.rules)  
2. [context.md](../../context.md)  
3. [reuniao-2026-12-07.md](../../docs/reuniao-2026-12-07.md) — concierge, checkout → limpeza  
4. [fluxos-estados-telas.md](../../docs/fluxos-estados-telas.md) — fluxos ops/guest  
5. [arquitetura.md](../../docs/arquitetura.md)  
6. Web de referência (ops responsivo): `apps/web/src/components/layouts/OpsLayout.tsx`  
7. UI: [design-system-agentes.md](../../docs/design-system-agentes.md)  
8. Fundação onboarding/auth: [specs/2026-12-07-fundacao-auth.md](../../docs/specs/2026-12-07-fundacao-auth.md)  

Design: tokens `matsu-*` no Tailwind alinhados ao DS v1 (pode mudar com aprovação do cliente).

---

## 4. MVP mobile (prioridade)

1. ~~Onboarding + Auth (entrar/cadastrar) + placeholder~~ (feito — ver spec fundação)  
2. Guest: catálogo simplificado → detalhe → reserva (API/MP)  
3. Ops: fila do dia, checklist pós-checkout, câmera para fotos  
4. Push (FCM) — quando D13 fechar canais  

---

## 5. Instruções para agentes

1. UI **PT-BR**; código **inglês**.  
2. Preferir `SafeAreaView` e áreas tocáveis grandes em fluxos `ops`.  
3. Lógica reutilizável em `src/features/*`; rotas finas em `app/`.  
4. Não duplicar enums de papel — `@matsu/shared`.  
5. Sincronizar `.env` com a raiz do monorepo quando o usuário atualizar Firebase (`Copy-Item` no README).