# Matsu (612-Felipe)

Plataforma de locação por temporada e gestão operacional de imóveis.

## Comece aqui

**[context.md](context.md)** — índice mestre para devs e agentes (produto, RBAC, módulos, modelo, MVP, links).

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

## Desenvolvimento

```bash
npm install          # raiz (workspace apps/web)
# Preencha .env na raiz (ver abaixo)
npm run dev          # http://localhost:5173
npm run build
```

Rotas iniciais: `/` (marketplace), `/entrar`, `/admin`, `/owner`, `/ops`.

### Firebase

1. Preencha [`.env`](.env) na **raiz** com o SDK Web (modelo [`.env.example`](.env.example)).
2. Em [`.firebaserc`](.firebaserc), troque `SUBSTITUA_PELO_FIREBASE_PROJECT_ID` pelo mesmo `VITE_FIREBASE_PROJECT_ID`.
3. Deploy: `npm run deploy:hosting` (requer [Firebase CLI](https://firebase.google.com/docs/cli) logado).
4. Sem `.env` completo, o app mostra a tela **Firebase não configurado** (evita bundle quebrado).

## Material adicional

Anexos do cliente (PDF, specs) em `docs/import/` — somente Matsu. Ver [docs/fontes-contexto.md](docs/fontes-contexto.md).