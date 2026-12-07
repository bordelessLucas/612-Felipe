# Matsu — Contexto da API (`services/api`)

**Superfície:** Firebase Cloud Functions (Node) · Admin SDK.  
**Futuro repo:** `matsu-backend` (junto com `packages/shared` e `firebase/`).

Entrada do agente para backend. Negócio: [context.md](../../context.md) · Arquitetura: [arquitetura.md](../../docs/arquitetura.md).

---

## Responsabilidades

- Webhooks **Mercado Pago** (idempotência por `event_id`).
- Split / ledger **20%** Matsu ([D05](../../docs/decisoes-cliente.md)) — não no cliente.
- Mutações privilegiadas Firestore quando rules do cliente não bastam.
- Triggers: ex. checkout confirmado → `ServiceOrder` limpeza.

**Não inclui:** UI React, Expo, Vite.

---

## Leitura rápida

1. [`.rules`](.rules)  
2. [eventos-notificacoes-integracoes.md](../../docs/eventos-notificacoes-integracoes.md)  
3. [regras-negocio.md](../../docs/regras-negocio.md) (pagamentos, reservas)  
4. [firebase/firestore.rules](../../firebase/firestore.rules)

Comandos: `npm run build:api` (raiz) · `npm run deploy:functions`