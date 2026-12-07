# Matsu Mobile — notas para agentes

Leia primeiro: [context.md](context.md) · [`.rules`](.rules) · [docs/design-system-agentes.md](../../docs/design-system-agentes.md) · [docs/specs/2026-12-07-fundacao-auth.md](../../docs/specs/2026-12-07-fundacao-auth.md).

## Expo

- Rotas em **`app/`** (Expo Router), não `src/app/`.
- Código compartilhado em `src/` (`features/`, `lib/`).
- SDK: ver `package.json` → `expo`. Preferir `npx expo install <pkg>`.
- Docs: https://docs.expo.dev/llms.txt

## Comandos

```bash
# raiz monorepo
npm run dev:mobile
```

Ou em `apps/mobile`: `npm run dev` · `npx tsc --noEmit` · `npx expo start --clear`
