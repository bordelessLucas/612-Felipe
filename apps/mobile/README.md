# Matsu Mobile

**Agentes:** [context.md](context.md) · [`.rules`](.rules)

Expo (SDK 58) + **Expo Router** + **NativeWind v4** (Tailwind). App para **hóspede** e **ops** ([D14](../../docs/decisoes-cliente.md)).

## Stack

| Pacote | Uso |
|--------|-----|
| `expo-router` | Rotas em `app/` |
| `nativewind` + `tailwindcss` | Estilos (`className`) |
| `@matsu/shared` | RBAC e domínio compartilhado |

## Comandos

Na **raiz** do monorepo:

```bash
npm install
npm run dev:mobile
```

Ou em `apps/mobile`:

```bash
npm run dev          # Metro + Expo Go
npm run android
npm run web
```

Primeira vez ou após mudar NativeWind/Metro: `npx expo start --clear`.

## Estrutura

```
app/
  onboarding.tsx
  (auth)/      # entrar + cadastrar
  (app)/       # placeholder logado
src/
  features/auth/
  lib/firebase/
assets/logo-matsu.png
```

Fluxo: onboarding → auth → placeholder. Spec: [docs/specs/2026-12-07-fundacao-auth.md](../../docs/specs/2026-12-07-fundacao-auth.md).

## Monorepo

`metro.config.js` observa a raiz do repo para resolver `@matsu/shared`.

**`.env`:** cópia do projeto web (mesmas chaves `VITE_FIREBASE_*` na raiz do app). Ao alterar na raiz do monorepo, copie de novo ou sincronize manualmente. O `app.config.ts` injeta os valores em `expo.extra` para o runtime (`src/lib/firebase/env.ts`).

Arquitetura: [docs/arquitetura.md](../../docs/arquitetura.md).