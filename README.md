# Matsu (612-Felipe)

Plataforma short stay + concierge da administradora Matsu (locação, split, operação).

**Alinhamento recente:** [docs/reuniao-2026-12-07.md](docs/reuniao-2026-12-07.md)

## Comece aqui

**[context.md](context.md)** — índice mestre (negócio). Por app: [apps/web/context.md](apps/web/context.md) · [apps/mobile/context.md](apps/mobile/context.md) · [services/api/context.md](services/api/context.md) (+ `.rules` em cada pasta).

## Documentação

| Documento | Descrição |
|-----------|-----------|
| [context.md](context.md) | Contexto mestre |
| [.rules](.rules) | Convenções do repositório |
| [docs/demanda-cliente-original.md](docs/demanda-cliente-original.md) | **Sprints 1–7 + §1–12** (texto do cliente) |
| [docs/sprints-mapeamento.md](docs/sprints-mapeamento.md) | Sprints → módulos e telas |
| [docs/entendimento-negocio-matsu.md](docs/entendimento-negocio-matsu.md) | Visão de negócio (narrativa) |
| [docs/fluxos-estados-telas.md](docs/fluxos-estados-telas.md) | Fluxos, máquinas de estado, inventário de telas |
| [docs/regras-negocio.md](docs/regras-negocio.md) | Regras, preços, permissões, defaults |
| [docs/eventos-notificacoes-integracoes.md](docs/eventos-notificacoes-integracoes.md) | Eventos de domínio, notificações, gateway |
| [docs/decisoes-cliente.md](docs/decisoes-cliente.md) | Perguntas ao cliente + engenharia |
| [docs/glossario.md](docs/glossario.md) | PT ↔ código |
| [docs/fontes-contexto.md](docs/fontes-contexto.md) | Fontes e import (ex. ChatGPT) |
| [docs/design-system.md](docs/design-system.md) | UI fase 1 |
| [docs/arquitetura.md](docs/arquitetura.md) | Monorepo MVP, backend, mobile, migração 3 repos |
| [docs/design-system-agentes.md](docs/design-system-agentes.md) | Tokens/UI para agentes (sem Figma) |
| [docs/specs/2026-12-07-fundacao-auth.md](docs/specs/2026-12-07-fundacao-auth.md) | Spec Auth + shells iniciais web/mobile |

## Estrutura

| Pasta | Papel |
|-------|--------|
| `apps/web` | Painel + marketplace (Vite) |
| `apps/mobile` | App hóspede/ops (Expo — fase 2) |
| `services/api` | Functions (Mercado Pago, webhooks) |
| `packages/shared` | Domínio compartilhado (`@matsu/shared`) |
| `firebase/` | Rules e indexes Firestore |

## Desenvolvimento

```bash
npm install          # workspaces: web, shared, api, mobile
# Preencha .env na raiz (ver abaixo)
npm run dev            # web → http://localhost:5173
npm run dev:mobile     # Expo (apps/mobile)
npm run dev:emulators  # Auth + Firestore + Functions (opcional)
npm run build
```

Rotas web: `/` landing · `/painel` → entrar → app placeholder.  
Mobile: `npm run dev:mobile` — onboarding → entrar/cadastrar → placeholder.

### Firebase

1. Preencha [`.env`](.env) na **raiz** com o SDK Web (modelo [`.env.example`](.env.example)).
2. Em [`.firebaserc`](.firebaserc), troque `SUBSTITUA_PELO_FIREBASE_PROJECT_ID` pelo mesmo `VITE_FIREBASE_PROJECT_ID`.
3. Deploy: `npm run deploy:hosting` (requer [Firebase CLI](https://firebase.google.com/docs/cli) logado).
4. Sem `.env` completo, o app mostra a tela **Firebase não configurado** (evita bundle quebrado).

## Material adicional

Anexos do cliente (PDF, specs) em `docs/import/` — somente Matsu. Ver [docs/fontes-contexto.md](docs/fontes-contexto.md).